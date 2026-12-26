import { eq } from "drizzle-orm";
import { afterEach, beforeAll, expect, it, vi } from "vitest";
import { db, dbReady } from "@/lib/db";
import { contract, operation, paper, paperVersion } from "@/lib/db/app-schema";
import { session, user } from "@/lib/db/auth-schema";
import type { PaperRequest } from "@/lib/papers/types";
import { SAMPLE_PAPER } from "@/lib/sample-paper";
import { activitySummary } from "@/lib/measurement/activity";
import { countPaperDownload } from "@/lib/measurement/download";

vi.mock("server-only", () => ({}));
const after = vi.hoisted(() => vi.fn<(job: () => Promise<void>) => void>());
vi.mock("next/server", () => ({ after }));

const id = () => crypto.randomUUID();
const [longstanding, returning, recent, today, pending] = Array.from({ length: 5 }, id);
const date = (day: number, at = "00:00:00") => new Date("2032-04-" + String(day).padStart(2, "0") + "T" + at + ".000Z");
const now = date(20, "12:00:00");
const request: PaperRequest = { board: "CCEA", subject: "ccea-business", level: "AS", unit: "AS 1", topics: ["Motivation"], kind: "class-test", minutes: 45, marks: 40, includeModelAnswers: true };

async function addPaper(userId: string, createdAt: Date, ready: Date[], status = "ready", copy?: "shared" | "variant") {
  const paperId = id();
  await db.insert(paper).values({
    userId, id: paperId, title: "Private paper", kind: "class-test", request, status, content: ready.length ? SAMPLE_PAPER : null,
    originShareId: copy === "shared" ? id() : null, parentId: copy === "variant" ? id() : null, createdAt,
  });
  for (const [index, stamp] of ready.entries()) {
    await db.insert(paperVersion).values({ paperId, label: "Private version", content: SAMPLE_PAPER, byUser: index > 0, createdAt: stamp });
  }
}

async function signIn(userId: string, createdAt: Date, updatedAt = createdAt) {
  await db.insert(session).values({ id: id(), token: id(), userId, createdAt, updatedAt, expiresAt: date(30), ipAddress: "192.0.2.10" });
}

async function plan(referenceId: string, startedAt: Date, school = false, pricePence = 100) {
  await db.insert(contract).values({
    id: id(), referenceType: school ? "organization" : "user", referenceId, plan: school ? "school" : "pro",
    buyerId: returning, email: "billing@example.invalid", termsVersion: "test", agreedAt: startedAt, startedAt, pricePence, seats: school ? 12 : 1,
  });
}

beforeAll(async () => {
  await dbReady();
  for (const [person, createdAt] of [[longstanding, date(2)], [returning, date(6)], [recent, date(13)], [today, date(20)], [pending, date(20, "12:00:01")]] as const) {
    await db.insert(user).values({ id: person, email: person + "@example.invalid", name: "Test Teacher", createdAt });
  }
  await addPaper(longstanding, date(2), [date(2), date(18)]);
  await addPaper(longstanding, date(20), [date(20)]);
  await addPaper(returning, date(6), [], "failed");
  await addPaper(returning, date(7), [date(7)], "ready", "shared");
  await addPaper(returning, date(8), [date(8)], "ready", "variant");
  await addPaper(returning, date(12, "23:59:59"), [date(13), date(15), date(18)]);
  await addPaper(recent, date(13), [], "writing");
  await addPaper(recent, date(19, "23:59:59"), [date(20)]);
  await addPaper(today, date(20), [date(20)], "failed");
  await signIn(returning, date(6, "09:00:00"), date(20));
  await signIn(returning, date(20));
  await signIn(today, date(20, "11:59:59"));
  await plan(longstanding, date(3));
  await plan(longstanding, date(14));
  await plan(returning, date(12, "23:59:59"));
  await plan(returning, date(19));
  await plan(returning, date(20), true);
  await plan(recent, date(13), false, 0);
  await plan(today, date(20, "13:01:00"));
}, 30000);

afterEach(() => {
  after.mockReset();
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
});

function download(method = "GET", headers = {}, status = 200, attachment = true, when = now) {
  const request = new Request("https://example.invalid/api/papers/private-id/file?format=pdf", { method, headers });
  const response = new Response("bytes", { status, headers: attachment ? { "content-disposition": "attachment; filename=private.pdf" } : {} });
  expect(countPaperDownload(request, response, when)).toBe(response);
}

it("reports only aggregate counts in disjoint UTC windows, using first completion and first paid contract", async () => {
  vi.stubEnv("SETWISE_COUNT_DOWNLOADS", "");
  const summary = await activitySummary(now);
  expect(summary).toEqual({
    signUps: { previous: 1, last: 1, today: 1 },
    firstPapers: { previous: 0, last: 1, today: 1 },
    returns: { previous: 1, last: 3, today: 2 },
    upgrades: { previous: 1, last: 0, today: 1 },
    downloads: null,
  });
  expect(JSON.stringify(summary)).not.toMatch(/example|private|192\.0\.2|Test Teacher/i);
});

it("does no work by default, on errors, HEAD, prefetch or a non-attachment", () => {
  vi.stubEnv("SETWISE_COUNT_DOWNLOADS", "");
  download();
  vi.stubEnv("SETWISE_COUNT_DOWNLOADS", "on");
  download("HEAD");
  download("GET", { purpose: "prefetch" });
  download("GET", { "sec-purpose": "prefetch;prerender" });
  download("GET", { "next-router-prefetch": "1" });
  for (const code of [401, 403, 404, 409, 500]) download("GET", {}, code);
  download("GET", {}, 200, false);
  expect(after).not.toHaveBeenCalled();
});

it("adds concurrent successful responses to one anonymous row per day, even across a midnight boundary", async () => {
  vi.stubEnv("SETWISE_COUNT_DOWNLOADS", "on");
  await db.insert(operation).values({ key: "other:" + id(), state: "paper-download", units: 90, createdAt: now });
  for (const stamp of [date(5), date(6), date(19, "23:59:59"), date(20), ...Array.from({ length: 11 }, () => now)]) {
    download("GET", { "user-agent": "Private browser", "x-forwarded-for": "192.0.2.10" }, 200, true, stamp);
  }
  expect(after).toHaveBeenCalledTimes(15);
  expect((await activitySummary(now)).downloads).toEqual({ previous: 0, last: 0, today: 0 });
  await Promise.all(after.mock.calls.map(([write]) => write()));
  expect((await activitySummary(now)).downloads).toEqual({ previous: 1, last: 1, today: 12 });
  const rows = await db.select().from(operation).where(eq(operation.key, "activity:paper-download:2032-04-20"));
  expect(rows).toEqual([{ key: "activity:paper-download:2032-04-20", units: 12, state: "paper-download", createdAt: date(20), userId: null, externalId: null, expiresAt: null }]);
});

it("never breaks file delivery when the count cannot be scheduled or saved", async () => {
  vi.stubEnv("SETWISE_COUNT_DOWNLOADS", "on");
  after.mockImplementationOnce(() => { throw new Error("No request context"); });
  download();
  download();
  vi.spyOn(db, "insert").mockImplementationOnce(() => { throw new Error("Offline"); });
  await expect(after.mock.calls[1][0]()).resolves.toBeUndefined();
});
