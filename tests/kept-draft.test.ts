import { beforeEach, expect, it, vi } from "vitest";
import { SAMPLE_PAPER } from "@/lib/sample-paper";
import { questionKey } from "@/lib/papers/types";
import { keepDraft, readDraft } from "@/lib/studio/kept-draft";
import { draftFor, frontDraftFor, sourceDraftFor } from "@/lib/studio/editing";
import { begin, changedPlace, rebase, todoFor, type Entry } from "@/lib/studio/pending";

const question = SAMPLE_PAPER.questions[0];
const started = () => begin(SAMPLE_PAPER, { kind: "question", number: 1, key: questionKey(question), value: draftFor(question) }) as Extract<Entry, { kind: "question" }>;
const worded = (text: string) => {
  const entry = started();
  return { ...entry, value: { ...entry.value, parts: entry.value.parts.map((part, i) => (i ? part : { ...part, text })) } };
};

beforeEach(() => {
  const held = new Map<string, string>();
  vi.stubGlobal("sessionStorage", { getItem: (k: string) => held.get(k) ?? null, setItem: (k: string, v: string) => held.set(k, v), removeItem: (k: string) => held.delete(k) });
});

it("gives back unsaved changes for the same paper only, until they are saved", () => {
  const entries = { "question-1": worded("Half-finished wording") };
  keepDraft("a", entries);
  expect(readDraft("a")).toEqual(entries);
  expect(readDraft("b")).toBeNull();
  keepDraft("a", {});
  expect(readDraft("a")).toBeNull();
});

it("carries on when storage is damaged, from an older release or blocked", () => {
  sessionStorage.setItem("setwise:draft:a", "{broken");
  expect(readDraft("a")).toBeNull();
  sessionStorage.setItem("setwise:draft:a", JSON.stringify({ version: "1", number: 2, draft: { parts: [], modelAnswer: "" } }));
  expect(readDraft("a")).toBeNull();
  vi.stubGlobal("sessionStorage", { getItem() { throw new Error("Blocked"); }, setItem() { throw new Error("Blocked"); } });
  expect(readDraft("a")).toBeNull();
  expect(() => keepDraft("a", { "question-1": started() })).not.toThrow();
});

it("sends only real changes, and names the field so one burst of typing is one step", () => {
  expect(todoFor(SAMPLE_PAPER, started())).toBeNull();
  const first = todoFor(SAMPLE_PAPER, worded("Explain one thing."));
  const second = todoFor(SAMPLE_PAPER, worded("Explain one thing more."));
  expect(first).toMatchObject({ edit: { kind: "edit", number: 1 }, label: "the change to question 1" });
  expect(first && "field" in first && first.field).toBe(second && "field" in second && second.field);
  const marks = started();
  marks.value.parts[0].marks = 9;
  const third = todoFor(SAMPLE_PAPER, marks);
  expect(third && "field" in third && third.field).not.toBe(first && "field" in first && first.field);
  const spare = started();
  spare.value.parts[0].guidance = [...spare.value.parts[0].guidance, ""];
  expect(todoFor(SAMPLE_PAPER, spare)).toBeNull();
  expect(todoFor(SAMPLE_PAPER, worded("  "))).toHaveProperty("problem");
  const sent = worded("Explain one thing.");
  expect(todoFor(SAMPLE_PAPER, { ...sent, acked: JSON.stringify(sent.value) })).toBeNull();
});

it("covers the title and each source, and refuses an empty name", () => {
  const front = begin(SAMPLE_PAPER, { kind: "front", value: frontDraftFor(SAMPLE_PAPER) }) as Extract<Entry, { kind: "front" }>;
  expect(todoFor(SAMPLE_PAPER, front)).toBeNull();
  expect(todoFor(SAMPLE_PAPER, { ...front, value: { ...front.value, title: "Another" } })).toMatchObject({ edit: { kind: "front", title: "Another" } });
  expect(todoFor(SAMPLE_PAPER, { ...front, value: { ...front.value, title: " " } })).toHaveProperty("problem");
  const source = begin(SAMPLE_PAPER, { kind: "source", index: 0, value: sourceDraftFor(SAMPLE_PAPER.caseStudies[0]) }) as Extract<Entry, { kind: "source" }>;
  expect(todoFor(SAMPLE_PAPER, source)).toBeNull();
  const changed = todoFor(SAMPLE_PAPER, { ...source, value: { ...source.value, body: ["New first line", ...source.value.body.slice(1)] } });
  expect(changed).toMatchObject({ edit: { kind: "source", index: 0, questions: [] } });
  expect(changed && "edit" in changed && changed.edit.kind === "source" && changed.edit.source).not.toHaveProperty("tables");
});

it("carries a change across to a paper that moved on elsewhere, and only asks when both changed the same thing", () => {
  const two = structuredClone(SAMPLE_PAPER);
  two.questions[0].id = "first";
  two.questions.push({ ...structuredClone(two.questions[0]), id: "second", number: 2 });
  const entry = begin(two, { kind: "question", number: 1, key: "first", value: draftFor(two.questions[0]) }) as Extract<Entry, { kind: "question" }>;
  const mine = { ...entry, value: { ...entry.value, modelAnswer: "Mine" } };
  const swapped = structuredClone(two);
  swapped.questions.reverse();
  swapped.questions.forEach((q, i) => { q.number = i + 1; });
  const moved = rebase({ "question-1": mine }, swapped);
  expect(moved.clash).toBeNull();
  expect(todoFor(swapped, moved.entries["question-2"])).toMatchObject({ edit: { number: 2 } });

  const theirs = structuredClone(two);
  theirs.questions[0].modelAnswer = "Theirs";
  expect(rebase({ "question-1": mine }, theirs).clash).toEqual({ place: "question-1", gone: false });
  theirs.questions[0].modelAnswer = "Mine";
  expect(rebase({ "question-1": mine }, theirs)).toEqual({ entries: {}, clash: null });
  const removed = { ...two, questions: [{ ...two.questions[1], number: 1 }] };
  expect(rebase({ "question-1": mine }, removed).clash).toEqual({ place: "question-1", gone: true });
});

it("finds what an undo changed so the page can show it", () => {
  const after = structuredClone(SAMPLE_PAPER);
  after.questions[0].modelAnswer = "Different";
  expect(changedPlace(SAMPLE_PAPER, after)).toBe("question-1");
  const titled = { ...SAMPLE_PAPER, title: "Another" };
  expect(changedPlace(SAMPLE_PAPER, titled)).toBe("paper-front");
  expect(changedPlace(SAMPLE_PAPER, structuredClone(SAMPLE_PAPER))).toBeNull();
});
