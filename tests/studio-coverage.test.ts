import { expect, it } from "vitest";
import { coverage, type HistoryPaper } from "@/lib/studio/coverage";
import { SUBJECTS } from "@/lib/curriculum";
import { SAMPLE_PAPER } from "@/lib/sample-paper";

const subject = SUBJECTS.find(s => s.id === "ccea-business")!;
const unit = subject.units[0];
const group = { id: "class-a", userId: "owner", subject: subject.id, level: unit.level, topicsCovered: unit.topics };
const base: HistoryPaper = {
  id: "first", title: "Test one", userId: group.userId, classId: group.id, status: "ready",
  request: { board: subject.board, level: unit.level, subject: subject.id, unit:unit.code, topics: unit.topics, kind: "class-test", marks: 40, minutes: 45, includeModelAnswers: true },
  createdAt: new Date("2026-06-03T09:00:00Z"), content: SAMPLE_PAPER,
};
const actual = (topics: (string | undefined)[]) => {
  const p = structuredClone(base);
  const q = p.content!.questions[0];
  q.parts = topics.map((topic, i) => ({ ...q.parts[0], topic, label: String(i), marks: i+1 }));
  q.topic = unit.topics.at(-1)!;
  return p;
};

it("keeps manual teaching ticks and requests out of the tested topic count", () => {
  const result = coverage(group, []);
  expect(result.tested).toBe(0);
  expect(result.suggestions).toHaveLength(3);
  const [a,b,c] = unit.topics;
  const stats = coverage(group, [actual([a,b,b])]);
  expect(stats.tested).toBe(2);
  expect(stats.suggestions[0].topic).toBe(c);
  expect(stats.rows[1]).toMatchObject({ appearances: 1, marks: 5, last: { id:"first" } });
  expect(stats.rows.at(-1)?.appearances).toBe(0);
});

it("only includes finished, matching, owned class papers and handles legacy tags conservatively", () => {
  const good = actual([undefined, "Unknown topic"]);
  const rows = [
    good, { ...good, id:"empty", content: null }, { ...good, id:"wrong", userId: "other" },
    { ...good, id:"different", classId:"class-b" }, { ...good, id:"failed", status:"failed" },
    { ...good, id:"queued", status:"queued" }, { ...good, id:"level", request: { ...base.request, level:"A2" } },
    { ...good, id:"subject", request: { ...base.request, subject:"unknown" } },
  ];
  const result = coverage(group, rows);
  expect(result.papers).toBe(1);
  expect(result.untagged).toBe(1);
  expect(result.tested).toBe(1);
  expect(result.rows.find(r => r.topic === unit.topics.at(-1))).toMatchObject({ appearances:1, marks:1 });
});

it("suggests the oldest topic first when every topic has appeared, even with unordered history", () => {
  const old = actual([unit.topics[0]]);
  const all = subject.units.filter(u => u.level === group.level).map((u,i) => {
    const row = actual(u.topics.filter(t => t !== unit.topics[0]));
    return { ...row, id: "new-" + i, createdAt: new Date("2026-09-02T12:00:00Z"), request: { ...row.request, unit: u.code } };
  });
  const result = coverage(group, [...all,old]);
  expect(result.tested).toEqual(result.rows.length);
  expect(result.suggestions[0].last?.id).toBe(old.id);
  expect(coverage(group, [old,...all]).suggestions).toEqual(result.suggestions);
});

it("can trace repeat papers to the latest one without passing full content to the view", () => {
  const a = actual([unit.topics[0]]);
  const b = { ...a, id: "second", createdAt:new Date("2026-11-02T11:00:00Z") };
  const result = coverage(group, [b,a]);
  expect(result.rows[0]).toMatchObject({ appearances:2, marks:2, last:{ id:"second" } });
  expect(JSON.stringify(result)).not.toMatch(/markScheme|modelAnswer|guidance|caseStudies/);
});
