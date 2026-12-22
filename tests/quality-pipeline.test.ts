import { eq } from "drizzle-orm";
import { beforeAll, beforeEach, expect, it, vi } from "vitest";
import { control } from "../scripts/faults";

const calls = vi.hoisted(() => {
  process.env.PGLITE_DIR = "memory://";
  delete process.env.DATABASE_URL;
  process.env.ANTHROPIC_API_KEY = "stub";
  return { create: vi.fn(), email: vi.fn(), sleep: vi.fn(), teacher: crypto.randomUUID() };
});
vi.mock("server-only", () => ({}));
vi.mock("@anthropic-ai/sdk", () => ({ default: class { messages = { create: calls.create }; } }));
vi.mock("@/lib/email/send", () => ({ sendEmail: calls.email }));
vi.mock("@/lib/ai/demo", async actual => ({ ...await actual<typeof import("@/lib/ai/demo")>(), sleep: calls.sleep }));

const { db, dbReady } = await import("@/lib/db");
const { user } = await import("@/lib/db/auth-schema");
const { paper, paperVersion, creditEvent } = await import("@/lib/db/app-schema");
const { runGeneration } = await import("@/lib/ai/generate");

beforeAll(async () => {
  await dbReady();
  await db.insert(user).values({ id: calls.teacher, name: "Test", email: "test@example.invalid" });
}, 30000);

function response(value: unknown) {
  return { stop_reason: "end_turn", content: [{ type: "text", text: JSON.stringify(value) }], usage: { input_tokens: 100, output_tokens: 200 } };
}

beforeEach(() => { vi.resetAllMocks(); });

async function run(opts: { broken?: boolean; late?: boolean; malformed?: boolean; repeated?: boolean } = {}) {
  const { req, plan, questions } = control();
  const [p] = await db.insert(paper).values({ userId: calls.teacher, title: "Practice", kind: req.kind, request: req, status: "queued" }).returning();
  await db.insert(creditEvent).values({ userId: calls.teacher, paperId: p.id, amount: 2, reason: "paper:" + req.kind });
  const wirePlan = { ...plan, outline: plan.outline.map(q => ({ ...q, parts: q.parts.map(part => ({ evidenceFor: null, evidenceAgainst: null, ...part })) })) };
  const broken = structuredClone(questions[0]);
  broken.markScheme[0].calculation!.answer = 602;
  let tries = 0;
  calls.create.mockImplementation(async (payload, request) => {
    expect(request.timeout).toBeLessThanOrEqual(80000);
    const match = payload.messages[0].content.match(/Write question (\d+)/);
    if (!match) return response(wirePlan);
    const index = Number(match[1]) - 1;
    if (index === 0) {
      tries++;
      if (opts.late) vi.setSystemTime(Date.now() + 271000);
      if (opts.malformed && tries === 1) return response({ parts: [] });
      if (opts.broken && (tries === 1 || opts.repeated)) return response(broken);
    }
    return response(questions[index]);
  });
  await runGeneration(p.id);
  const [row] = await db.select().from(paper).where(eq(paper.id, p.id));
  const entries = await db.select().from(creditEvent).where(eq(creditEvent.paperId, p.id));
  const versions = await db.select().from(paperVersion).where(eq(paperVersion.paperId, p.id));
  return { row, versions, entries, tries };
}

it("saves only the corrected working and one version after one repair", async () => {
  const { row, entries, versions, tries } = await run({ broken: true });
  expect(tries).toBe(2);
  expect(calls.create).toHaveBeenCalledTimes(5);
  expect(row.status).toBe("ready");
  expect(entries.map(e => e.amount)).toEqual([2]);
  expect(versions).toHaveLength(1);
  expect(JSON.stringify(row.content)).toContain("1500 − 900 = £600");
  expect(JSON.stringify(row.content)).not.toContain("602");
});

it("can spend its one repair on a malformed completed response", async () => {
  const { row, tries } = await run({ malformed: true });
  expect(row.status).toBe("ready");
  expect(tries).toBe(2);
});

it("never publishes a twice-invalid question and returns one debit", async () => {
  const { row, entries, versions, tries } = await run({ broken: true, repeated: true });
  expect(tries).toBe(2);
  expect(row.status).toBe("failed");
  expect(row.content).toBeNull();
  expect(versions).toHaveLength(0);
  expect(entries.map(e => e.amount).sort()).toEqual([-2, 2]);
  expect(calls.email).not.toHaveBeenCalled();
});

it("rejects a late completed response even when the provider ignores its abort signal", async () => {
  vi.useFakeTimers({ toFake: ["Date"] });
  try {
    const { row, entries, versions } = await run({ late: true });
    expect(row.status).toBe("failed");
    expect(row.error).toMatch(/too long/);
    expect(versions).toHaveLength(0);
    expect(entries.map(e => e.amount).sort()).toEqual([-2, 2]);
  } finally {
    vi.useRealTimers();
  }
});

it("records late usage but refuses the last response at the deadline", async () => {
  const { structured } = await import("@/lib/ai/claude");
  const { questionSchema } = await import("@/lib/ai/schemas");
  vi.useFakeTimers({ toFake: ["Date"] });
  const usage = { pence: 0, deadline: Date.now() + 6000 };
  try {
    calls.create.mockImplementation(async () => {
      vi.setSystemTime(usage.deadline);
      return response(control().questions[0]);
    });
    await expect(structured(questionSchema, "System", "Question", 16000, usage)).rejects.toMatchObject({ kind: "timeout" });
    expect(usage.pence).toBeGreaterThan(0);
  } finally {
    vi.useRealTimers();
  }
});
