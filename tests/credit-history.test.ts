import { beforeAll, expect, it, vi } from "vitest";
import { SAMPLE_PAPER } from "@/lib/sample-paper";

vi.mock("server-only", () => ({}));
const { db, dbReady } = await import("@/lib/db");
const { user } = await import("@/lib/db/auth-schema");
const { creditEvent, paper } = await import("@/lib/db/app-schema");
const { refund } = await import("@/lib/credits");
const { creditHistory } = await import("@/lib/credit-history");

const [me, other] = [crypto.randomUUID(), crypto.randomUUID()];
const request = { subject: "ccea-business", board: "CCEA", level: "AS", unit: "AS 1", topics: ["Motivation"], marks: 40, minutes: 45, kind: "class-test" as const, includeModelAnswers: true };
const make = async (userId: string, title: string, status = "ready") => (await db.insert(paper).values({ userId, title, kind: "class-test", status, request, content: SAMPLE_PAPER }).returning())[0].id;

beforeAll(async () => {
  await dbReady();
  for (const id of [me, other]) await db.insert(user).values({ id, name: "Teacher", email: id + "@example.invalid" });
}, 30000);

it("says what each credit went on, what came back and what is still running", async () => {
  const [good, broken, going, binned] = [await make(me, "Good"), await make(me, "Broken", "failed"), await make(me, "Going", "generating"), await make(me, "Binned", "deleted")];
  const theirs = await make(other, "Private title");
  const at = (minute: number) => new Date(Date.UTC(2026, 11, 1, 10, minute));
  await db.insert(creditEvent).values([
    { id: "a", userId: me, paperId: good, amount: 2, reason: "paper:class-test", createdAt: at(1) },
    { id: "b", userId: me, paperId: broken, amount: 3, reason: "paper:booklet", createdAt: at(2) },
    { id: "c", userId: me, paperId: going, amount: 2, reason: "version-b", createdAt: at(3) },
    { id: "d", userId: me, paperId: binned, amount: 1, reason: "remake", createdAt: at(4) },
    { id: "e", userId: me, paperId: good, amount: 0, reason: "reported-remake", createdAt: at(5) },
    { id: "f", userId: me, paperId: "long-gone", amount: 1, reason: "remake", organizationId: "school", createdAt: at(6) },
    { id: "g", userId: me, paperId: theirs, amount: 1, reason: "remake", createdAt: at(7) },
    { id: "h", userId: other, paperId: theirs, amount: 1, reason: "remake", createdAt: at(8) },
  ]);
  await refund({ userId: me, chargeId: "b", amount: 3, reason: "refund:failed" });
  const { lines, next } = await creditHistory(me);
  expect(next).toBeNull();
  expect(lines.map((line) => [line.id, line.action, line.outcome, line.credits])).toEqual([
    ["g", "Remade a question", "used", 1], ["f", "Remade a question", "used", 1], ["e", "Remade a question you reported", "free", 0], ["d", "Remade a question", "used", 1],
    ["c", "Made another version", "working", 2], ["b", "Made a revision booklet", "returned", 3], ["a", "Made a class test", "used", 2],
  ]);
  expect(lines[0].paper).toEqual({ title: "A paper you’ve deleted", href: null });
  expect(lines[1]).toMatchObject({ school: true, paper: { href: null } });
  expect(lines[3].paper).toMatchObject({ title: "Binned", href: "/library/deleted" });
  expect(lines[5].why).toMatch(/couldn’t be finished/);
  expect(JSON.stringify(lines)).not.toContain("Private title");
});

it("goes back through hundreds of lines without missing or repeating one", async () => {
  await db.insert(creditEvent).values(Array.from({ length: 173 }, (_, i) => ({ id: `n${i}`, userId: other, amount: 1, reason: "remake", createdAt: new Date(Date.UTC(2026, 10, 1, 0, Math.floor(i / 7))) })));
  const seen: string[] = [];
  let before: string | undefined;
  do {
    const page = await creditHistory(other, before);
    seen.push(...page.lines.map((line) => line.id));
    before = page.next ?? undefined;
  } while (before);
  expect(seen).toHaveLength(174);
  expect(new Set(seen).size).toBe(174);
  expect((await creditHistory(other, "nonsense~x")).lines).toHaveLength(40);
});
