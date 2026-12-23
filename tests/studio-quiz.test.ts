import { NOT_OFFICIAL } from "@/lib/papers/types";
import { expect, it, vi } from "vitest";
import { strFromU8, unzipSync } from "fflate";
import { starterFor } from "@/lib/starters";
import { initialClock, clockReading, toggleClock } from "@/lib/starters/clock";
import { starterPdf, starterWord } from "@/lib/export/starter";

vi.mock("server-only", () => ({}));
const session = vi.hoisted(() => vi.fn());
vi.mock("@/lib/session", () => ({ getSession: session }));
const { GET } = await import("@/app/api/starter/route");
const { starterRevision } = await import("@/lib/starters/revision");

const sample = starterFor("ccea-business:A2")!;
const order = [5,3,4,2,1];
const unzipped = (bytes: Uint8Array) => strFromU8(unzipSync(bytes)["word/document.xml"]);

it("measures elapsed time rather than counting ticks and pauses only when asked", () => {
  const fresh = initialClock();
  expect(clockReading(fresh, 987)).toBe(600);
  const started = toggleClock(fresh, 100);
  expect(clockReading(started, 100)).toBe(600);
  expect(clockReading(started, 304100)).toBe(296);
  const paused = toggleClock(started, 304100);
  expect(clockReading(paused, 600000)).toBe(296);
  const resumed = toggleClock(paused, 700000);
  expect(clockReading(resumed, 995999)).toBe(1);
  expect(clockReading(resumed, 996000)).toBe(0);
  expect(clockReading(resumed, 9999999)).toBe(0);
});

it("keeps the key and spare off the handout and numbers both sheets in the same order", async () => {
  const questions = unzipped(await starterWord(sample, order, "questions"));
  const answers = unzipped(await starterWord(sample, order, "answers"));
  expect(questions).toContain("10 minutes");
  expect(questions).toContain(NOT_OFFICIAL);
  expect(answers).toContain(NOT_OFFICIAL);
  expect(questions).not.toContain("Suggested answers");
  expect(answers).toContain("Suggested answers");
  expect(questions).not.toContain("landscape");
  expect(answers).toContain("landscape");
  expect(questions).not.toContain(sample.items[0][0]);
  expect(answers).not.toContain(sample.items[0][1]);
  let previous = -1;
  let response = -1;
  for (const n of order) {
    const [q,a] = sample.items[n];
    expect(questions.indexOf(q)).toBeGreaterThan(previous);
    expect(questions).not.toContain(a);
    expect(answers.indexOf(a)).toBeGreaterThan(response);
    previous = questions.indexOf(q);
    response = answers.indexOf(a);
  }
  expect(questions).not.toContain(sample.teacher);
  expect(answers).not.toContain(sample.teacher);
});

it.each(["questions","answers"] as const)("prints a single A4 page of %s including accented text and symbols", async what => {
  for (const key of ["ccea-gcse-gaeilge:GCSE","ccea-life-and-health-sciences:A2","ccea-further-mathematics:AS"]) {
    const set = starterFor(key)!;
    const pdf = await starterPdf(set, order, what);
    expect(pdf.subarray(0,4).toString()).toBe("%PDF");
    expect(pdf.toString("latin1").match(/\/Type \/Page\b/g)).toHaveLength(1);
    const word = unzipped(await starterWord(set, order, what));
    expect(word).toContain(set.title);
    expect(word).toContain(set.items[order[0]][what === "answers" ? 1 : 0]);
  }
},30000);

it("denies missing access and rejects invalid, mixed or stale requests", async () => {
  const get = (overrides: Record<string,string> = {}) => GET(new Request("http://localhost/api/starter?" + new URLSearchParams({
    course: sample.key, order: order.join(""), v: starterRevision(sample), what: "questions", format: "docx", ...overrides,
  })));
  session.mockResolvedValue(null);
  expect((await get()).status).toBe(401);
  session.mockResolvedValue({ user: { id: "teacher" } });
  for (const what of ["both", "markscheme", ""]) expect((await get({ what })).status).toBe(400);
  expect((await get({ order: "00012" })).status).toBe(400);
  expect((await get({ course: "constructor" })).status).toBe(404);
  expect((await get({ v: "old" })).status).toBe(409);
  expect((await get({ format:"exe" })).status).toBe(400);
  const response = await get();
  expect(response.status).toBe(200);
  expect(response.headers.get("cache-control")).toContain("no-store");
  expect(unzipped(new Uint8Array(await response.arrayBuffer()))).not.toContain(sample.items[order[0]][1]);
});
