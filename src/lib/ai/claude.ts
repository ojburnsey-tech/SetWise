import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import type * as z from "zod/v4";
import { SYSTEM } from "./prompts";

export function isDemoMode() {
  const key = process.env.ANTHROPIC_API_KEY ?? "";
  return !key || key.includes("dummy") || key.includes("replace-me");
}

export function model() {
  return process.env.ANTHROPIC_MODEL || "claude-sonnet-5-5";
}

let client: Anthropic | null = null;

function anthropic() {
  if (!client) client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY, maxRetries: 3, timeout: 240_000 });
  return client;
}

const USD_IN_PER_M = 2;
const USD_OUT_PER_M = 10;
const PENCE_PER_USD = 79;

export type Usage = { pence: number };

export async function structured<T extends z.ZodType>(schema: T, prompt: string, maxTokens: number, usage: Usage): Promise<z.infer<T>> {
  const res = await anthropic().messages.parse({
    model: model(),
    max_tokens: maxTokens,
    system: [{ type: "text", text: SYSTEM, cache_control: { type: "ephemeral" } }],
    messages: [{ role: "user", content: prompt }],
    output_config: { format: zodOutputFormat(schema) },
  });
  const u = res.usage;
  const input = (u.input_tokens ?? 0) + (u.cache_creation_input_tokens ?? 0) * 1.25 + (u.cache_read_input_tokens ?? 0) * 0.1;
  usage.pence += ((input * USD_IN_PER_M + (u.output_tokens ?? 0) * USD_OUT_PER_M) / 1_000_000) * PENCE_PER_USD;
  if (!res.parsed_output) throw new Error("Claude did not return the expected format");
  return res.parsed_output as z.infer<T>;
}
