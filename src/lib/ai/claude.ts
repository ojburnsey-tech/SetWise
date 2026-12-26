import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import type * as z from "zod/v4";

import { WriterError } from "./writer-error";
export { WriterError };

export function isDemoMode() {
  const key = process.env.ANTHROPIC_API_KEY ?? "";
  return !key || key.includes("dummy") || key.includes("replace-me");
}

const DEFAULT_MODEL = "claude-sonnet-5-6";
const PRICED_MODELS = [DEFAULT_MODEL, "claude-sonnet-5-5"];

export function model() {
  return process.env.ANTHROPIC_MODEL || DEFAULT_MODEL;
}

let client: Anthropic | null = null;

function anthropic() {
  if (!client) client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY, maxRetries: 0, timeout: 80_000 });
  return client;
}

export type Usage = {
  pence: number;
  deadline?: number;
  retries?: number;
  reserve?: (maximum: number) => Promise<(actual: number) => Promise<void>>;
};

function failure(e: unknown) {
  if (e instanceof WriterError) return e;
  const err = e as { name?: string; status?: number };
  if (err?.status === 429) return new WriterError("rate");
  if (err?.status === 408 || /Timeout|Abort/.test(err?.name ?? "")) return new WriterError("timeout");
  return new WriterError("unavailable");
}

function accountProblem(e: unknown) {
  const err = e as { status?: number; message?: string };
  return [401, 402, 403, 404].includes(err?.status ?? 0) || (err?.status === 400 && /credit balance|billing|usage limit/i.test(err.message ?? ""));
}

export async function structured<T extends z.ZodType>(schema: T, system: string, prompt: string, maxTokens: number, usage: Usage): Promise<z.infer<T>> {
  const format = zodOutputFormat(schema);
  const deadline = usage.deadline ?? Date.now() + 270_000;
  const inputPrice = Number(process.env.AI_INPUT_USD_PER_MILLION || 2);
  const outputPrice = Number(process.env.AI_OUTPUT_USD_PER_MILLION || 10);
  if (!(inputPrice > 0 && outputPrice > 0) || !Number.isFinite(inputPrice + outputPrice)) throw new WriterError("limit");
  if (!PRICED_MODELS.includes(model()) && (!process.env.AI_INPUT_USD_PER_MILLION || !process.env.AI_OUTPUT_USD_PER_MILLION)) throw new WriterError("limit");
  const cost = (input: number, output: number) => (input * inputPrice + output * outputPrice) * 79 / 1_000_000;
  const upper = cost((Buffer.byteLength(system + prompt + JSON.stringify(format)) + 4096) * 1.25, maxTokens);
  for (;;) {
    if (process.env.AI_DISABLED === "1") throw new WriterError("limit");
    if (deadline - Date.now() < 2000) throw new WriterError("timeout");
    const settle = await usage.reserve?.(upper);
    const timeout = Math.min(80_000,deadline - Date.now());
    if (timeout < 2000 || process.env.AI_DISABLED === "1") {
      await settle?.(0);
      throw new WriterError(timeout < 2000 ? "timeout" : "limit");
    }
    const res = await anthropic().messages.create({
      model: model(),
      max_tokens: maxTokens,
      system: [{ type: "text", text: system, cache_control: { type: "ephemeral" } }],
      messages: [{ role: "user", content: prompt }],
      output_config: { format, effort: "medium" },
    },{timeout,signal:AbortSignal.timeout(timeout)}).catch(async (cause: unknown) => {
      const err = failure(cause);
      const http = cause as {status?:number;headers?:Headers};
      if (accountProblem(cause)) await (await import("@/lib/ops/alerts")).alertAdmins("writer-account", { title: "SetAndMark can't use its Claude account", lines: [`Claude refused a request with code ${http.status}. Papers will keep failing until it's fixed, and credits are returned each time.`, "Check the credit balance, the monthly spend limit, the API key and the model name in the Claude Console."] });
      if (err.kind === "rate" || (http?.status && http.status < 500)) await settle?.(0);
      const delay = Math.max(1,Number(http?.headers?.get?.("retry-after") ?? 1)) * 1000;
      if ((usage.retries ?? 0) > 0 && (err.kind === "rate" || http?.status === 503 || http?.status === 529) && delay <= 5000 && Date.now()+delay+10000 < deadline) {
        usage.retries = (usage.retries ?? 0) - 1;
        await new Promise(resolve => setTimeout(resolve,delay));
        return null;
      }
      throw err;
    });
    if (!res) continue;
    const u = res.usage;
    const input = (u.input_tokens ?? 0) + (u.cache_creation_input_tokens ?? 0) * 1.25 + (u.cache_read_input_tokens ?? 0) * 0.05;
    const bill = cost(input,u.output_tokens ?? 0);
    usage.pence += bill;
    await settle?.(bill);
    if (Date.now() >= deadline) throw new WriterError("timeout");
    if (res.stop_reason === "refusal") throw new WriterError("refusal");
    if (res.stop_reason === "max_tokens" || res.stop_reason === "model_context_window_exceeded") throw new WriterError("truncated");
    if (res.stop_reason !== "end_turn") throw new WriterError("schema");
    try {
      const raw = res.content.filter(b => b.type === "text").map(b => b.text).join("");
      return schema.parse(JSON.parse(raw));
    } catch {
      throw new WriterError("schema", true);
    }
  }
}
