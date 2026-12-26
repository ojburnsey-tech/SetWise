import { eq, like } from "drizzle-orm";
import { afterEach, beforeAll, beforeEach, expect, it, vi } from "vitest";
import * as z from "zod/v4";

const f = vi.hoisted(() => ({ send: vi.fn(), call: vi.fn(), sweep: vi.fn(), refunds: vi.fn(), pending: vi.fn(), admin: vi.fn() }));
vi.mock("server-only", () => ({}));
vi.mock("next/server", async (original) => ({ ...await original<typeof import("next/server")>(), connection: async () => {} }));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
vi.mock("next/navigation", () => ({ redirect: (url: string) => { throw new Error(url); } }));
vi.mock("@/lib/email/send", () => ({ sendEmail: f.send, emailConfigured: () => true }));
vi.mock("@/lib/session", () => ({ requireAdmin: f.admin }));
vi.mock("@/lib/papers/stalled", () => ({ sweepStalled: f.sweep }));
vi.mock("@/lib/stripe", () => ({ stripeConfigured: () => true }));
vi.mock("@/lib/contracts", async (original) => ({ ...await original<typeof import("@/lib/contracts")>(), settleRefunds: f.refunds, sendReminders: async () => 0, deliverPending: f.pending }));
vi.mock("@anthropic-ai/sdk", () => ({ default: class { messages = { create: f.call }; } }));

const { db, dbReady } = await import("@/lib/db");
const { operation, paper } = await import("@/lib/db/app-schema");
const { user } = await import("@/lib/db/auth-schema");
const { alertAdmins } = await import("@/lib/ops/alerts");
const { writerPaused, setWriter } = await import("@/lib/ops/writer-switch");
const { watchFailures } = await import("@/lib/ops/failures");
const { health, pendingMigrations } = await import("@/lib/ops/health");
const { recordRun } = await import("@/lib/ops/jobs");
const { launchChecks } = await import("@/lib/ops/launch-checks");
const { salesOpen } = await import("@/lib/ops/sales");
const { writerUsage } = await import("@/lib/ai/budget");
const { structured } = await import("@/lib/ai/claude");
const { switchWriter, testAlert } = await import("@/app/actions/operations");
const { removeExpired } = await import("@/lib/retention");
const daily = await import("@/app/api/cron/daily/route");
const stalled = await import("@/app/api/cron/stalled/route");

const DAY = 86400000;
const subjects = () => f.send.mock.calls.map(([mail]) => mail.subject);
const cron = (secret = "a-long-cron-secret") => new Request("http://localhost/api/cron", { headers: { authorization: `Bearer ${secret}` } });

beforeAll(dbReady, 20000);
beforeEach(async () => {
  await db.delete(operation);
  await db.delete(user);
  for (const mock of Object.values(f)) mock.mockReset();
  f.send.mockResolvedValue(undefined);
  f.sweep.mockResolvedValue(0);
  f.refunds.mockResolvedValue({ settled: 0, waiting: 0 });
  f.pending.mockResolvedValue({ sent: 0, waiting: 0 });
  vi.stubEnv("ADMIN_EMAILS", "One@example.invalid, two@example.invalid");
  vi.stubEnv("CRON_SECRET", "a-long-cron-secret");
  vi.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => { vi.unstubAllEnvs(); vi.restoreAllMocks(); });

it("emails every admin once a day for each problem, even when it happens many times at once", async () => {
  const alert = { title: "A <problem>", lines: ["Details & more"] };
  await Promise.all(Array.from({ length: 8 }, () => alertAdmins("same", alert)));
  expect(f.send.mock.calls.map(([mail]) => mail.to).sort()).toEqual(["one@example.invalid", "two@example.invalid"]);
  expect(f.send.mock.calls[0][0].html).toContain("A &lt;problem&gt;");
  await alertAdmins("same", alert, new Date(Date.now() + DAY));
  await alertAdmins("other", alert);
  expect(f.send).toHaveBeenCalledTimes(6);
});

it("tries an alert again after delivery fails, and never throws", async () => {
  f.send.mockRejectedValue(new Error("down"));
  expect(await alertAdmins("mail", { title: "Problem", lines: [] })).toBe(false);
  f.send.mockResolvedValue(undefined);
  expect(await alertAdmins("mail", { title: "Problem", lines: [] })).toBe(true);
});

it("warns at 80% of the daily limit and again when it stops writing", async () => {
  vi.stubEnv("AI_DAILY_LIMIT_PENCE", "10");
  const usage = writerUsage("none");
  await usage.reserve!(7);
  expect(f.send).not.toHaveBeenCalled();
  await usage.reserve!(2);
  expect(new Set(subjects())).toEqual(new Set(["SetAndMark has used 80% of today's AI limit"]));
  await expect(usage.reserve!(2)).rejects.toMatchObject({ kind: "limit" });
  await expect(usage.reserve!(2)).rejects.toMatchObject({ kind: "limit" });
  expect(subjects().filter((s) => s === "SetAndMark has reached today's AI limit")).toHaveLength(2);
});

it("stops provider calls at once when an admin pauses writing, and starts again", async () => {
  await expect(switchWriter(false)).rejects.toThrow("/admin/status");
  expect(await writerPaused()).toBe(true);
  vi.stubEnv("ANTHROPIC_API_KEY", "stub");
  await expect(structured(z.object({ a: z.string() }), "s", "p", 100, writerUsage("none"))).rejects.toMatchObject({ kind: "limit" });
  expect(f.call).not.toHaveBeenCalled();
  await expect(switchWriter(true)).rejects.toThrow("/admin/status");
  expect(await writerPaused()).toBe(false);
  vi.stubEnv("AI_DISABLED", "1");
  expect(await writerPaused()).toBe(true);
});

it("lets only admins use the switch and the test alert", async () => {
  f.admin.mockRejectedValue(new Error("/dashboard"));
  await expect(switchWriter(false)).rejects.toThrow("/dashboard");
  await expect(testAlert()).rejects.toThrow("/dashboard");
  expect(await writerPaused()).toBe(false);
  expect(f.send).not.toHaveBeenCalled();
});

it("reports the result of a test alert", async () => {
  await expect(testAlert()).rejects.toThrow("test=sent");
  f.send.mockRejectedValue(new Error("down"));
  await expect(testAlert()).rejects.toThrow("test=failed");
});

it("alerts when the Claude account is refused, but not for an ordinary outage", async () => {
  vi.stubEnv("ANTHROPIC_API_KEY", "stub");
  const ask = () => structured(z.object({ a: z.string() }), "s", "p", 100, { pence: 0 });
  f.call.mockRejectedValue(Object.assign(new Error("overloaded"), { status: 500 }));
  await expect(ask()).rejects.toMatchObject({ kind: "unavailable" });
  f.call.mockRejectedValue(Object.assign(new Error("bad schema"), { status: 400 }));
  await expect(ask()).rejects.toMatchObject({ kind: "unavailable" });
  expect(f.send).not.toHaveBeenCalled();
  f.call.mockRejectedValue(Object.assign(new Error("Your credit balance is too low"), { status: 400 }));
  await expect(ask()).rejects.toMatchObject({ kind: "unavailable" });
  expect(subjects()[0]).toBe("SetAndMark can't use its Claude account");
});

it("alerts after three papers fail within an hour", async () => {
  await db.insert(user).values({ id: "t", name: "T", email: "t@example.invalid" });
  const add = (updatedAt: Date) => db.insert(paper).values({
    userId: "t", title: "Test", kind: "quiz", status: "failed", updatedAt,
    request: { subject: "ccea-business", unit: "AS 1", board: "CCEA", topics: ["Motivation"], kind: "quiz", level: "AS", minutes: 10, marks: 10, includeModelAnswers: false },
  });
  await add(new Date(Date.now() - 2 * 3600000));
  await add(new Date());
  await add(new Date());
  await watchFailures();
  expect(f.send).not.toHaveBeenCalled();
  await add(new Date());
  await watchFailures();
  expect(subjects()[0]).toBe("Several papers have failed");
});

it("records job runs and reports a missed or failed job", async () => {
  expect((await stalled.GET(cron("wrong"))).status).toBe(401);
  expect((await stalled.GET(cron())).status).toBe(200);
  expect((await daily.GET(cron())).status).toBe(200);
  expect(f.send).not.toHaveBeenCalled();
  await recordRun("stalled", new Date(Date.now() - 2 * DAY));
  f.refunds.mockResolvedValue({ settled: 0, waiting: 1 });
  f.pending.mockResolvedValue({ sent: 0, waiting: 2 });
  expect((await daily.GET(cron())).status).toBe(500);
  expect(new Set(subjects())).toEqual(new Set(["A 14-day refund is still owed", "A plan email hasn't been sent", "The rescue of stopped papers hasn't run"]));
  f.refunds.mockRejectedValue(new Error("down"));
  expect((await daily.GET(cron())).status).toBe(500);
  f.sweep.mockRejectedValue(new Error("down"));
  expect((await stalled.GET(cron())).status).toBe(500);
  expect(subjects()).toEqual(expect.arrayContaining(["The daily job failed", "The rescue of stopped papers failed"]));
});

it("reports health without detail, and notices missing jobs", async () => {
  expect(await pendingMigrations()).toBe(0);
  expect(await health()).toEqual({ ok: true, database: "ok", migrations: "ok", jobs: "ok" });
  await db.insert(user).values({ id: "old", name: "Old", email: "old@example.invalid", createdAt: new Date(Date.now() - 3 * DAY) });
  expect(await health()).toMatchObject({ ok: false, jobs: "problem" });
  await recordRun("stalled");
  await recordRun("daily");
  expect(await health()).toMatchObject({ ok: true });
});

it("clears old alert records and keeps the switch", async () => {
  await alertAdmins("old", { title: "Old", lines: [] }, new Date(Date.now() - 8 * DAY));
  await alertAdmins("new", { title: "New", lines: [] });
  await setWriter(false);
  await removeExpired();
  expect(await db.select().from(operation).where(like(operation.key, "alert:%"))).toHaveLength(1);
  expect(await db.select().from(operation).where(eq(operation.key, "writer-switch"))).toHaveLength(1);
});

const LIVE = {
  BETTER_AUTH_URL: "https://setandmark.example", NEXT_PUBLIC_APP_URL: "https://setandmark.example/", BETTER_AUTH_SECRET: "x".repeat(40), DATABASE_URL: "postgres://x",
  ANTHROPIC_API_KEY: "sk-ant-live", RESEND_API_KEY: "re", EMAIL_FROM: "SetAndMark <hello@mail.setandmark.example>", ADMIN_EMAILS: "a@b.c", CRON_SECRET: "x".repeat(32),
  LEGAL_NAME: "a", LEGAL_ADDRESS: "a", LEGAL_PHONE: "a", LEGAL_ICO_NUMBER: "a", LEGAL_DATABASE_HOST: "a", LEGAL_DATABASE_REGION: "a", NEXT_PUBLIC_SUPPORT_EMAIL: "a@b.c",
  STRIPE_SECRET_KEY: "sk_live_x", STRIPE_WEBHOOK_SECRET: "w", STRIPE_PRICE_PRO: "p", STRIPE_PRICE_SCHOOL_SEAT: "s",
};

it("lists what is left to set up without showing a secret", () => {
  const todo = (change: Record<string, string>) => launchChecks({ ...LIVE, ...change }).filter((c) => c.state === "todo").map((c) => c.label);
  expect(todo({})).toEqual([]);
  expect(todo({ BETTER_AUTH_SECRET: "change-me-to-a-long-random-string" })).toEqual(["Sign-in secret"]);
  expect(todo({ NEXT_PUBLIC_APP_URL: "http://localhost:3000" })).toEqual(["Site address"]);
  expect(todo({ ANTHROPIC_API_KEY: "sk-ant-dummy-replace-me" })).toEqual(["Paper writer"]);
  expect(todo({ ANTHROPIC_MODEL: "claude-opus-5-6" })).toEqual(["Paper writer"]);
  expect(todo({ EMAIL_FROM: "SetAndMark <hello@example.com>" })).toEqual(["Email"]);
  expect(todo({ CRON_SECRET: "short" })).toEqual(["Scheduled jobs"]);
  expect(todo({ STRIPE_WEBHOOK_SECRET: "" })).toEqual(["Payments"]);
  expect(todo({ STRIPE_SECRET_KEY: "sk_test_x" })).toEqual(["Payments"]);
  expect(todo({ LEGAL_ICO_NUMBER: " " })).toEqual(["Legal details"]);
  expect(todo({ GOOGLE_CLIENT_ID: "only-half" })).toEqual(["Google sign-in and Classroom"]);
  expect(todo({ TEACHER_NETWORK: "on" })).toEqual(["Sharing between schools"]);
  expect(launchChecks({}).filter((c) => c.state === "todo").length).toBeGreaterThan(7);
  const text = JSON.stringify(launchChecks({ ...LIVE, BETTER_AUTH_SECRET: "private-value-private-value-private", CRON_SECRET: "private-value-private" }));
  expect(text).not.toMatch(/private-value|sk-ant|sk_live|postgres:/);
});

it("keeps plans closed until Stripe can tell SetAndMark about a payment", () => {
  for (const name of ["LEGAL_NAME", "LEGAL_ADDRESS", "LEGAL_PHONE", "LEGAL_ICO_NUMBER", "LEGAL_DATABASE_HOST", "LEGAL_DATABASE_REGION", "NEXT_PUBLIC_SUPPORT_EMAIL"]) vi.stubEnv(name, "set");
  vi.stubEnv("STRIPE_WEBHOOK_SECRET", "");
  expect(salesOpen()).toBe(false);
  vi.stubEnv("STRIPE_WEBHOOK_SECRET", "set");
  expect(salesOpen()).toBe(true);
});
