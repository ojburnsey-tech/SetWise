import { questionKey, type PaperContent } from "@/lib/papers/types";
import { plainWords, tidyWords } from "@/lib/papers/wording";
import { draftFor, draftProblem, frontDraftFor, slimDraft, sourceDraftFor, type FrontDraft, type QuestionDraft, type SourceDraft } from "./editing";
import type { PaperEdit } from "./revise";

export type Side = { kind: "front" } | { kind: "source"; index: number };
export type Draft =
  | { kind: "question"; number: number; key: string; value: QuestionDraft }
  | { kind: "front"; value: FrontDraft }
  | { kind: "source"; index: number; value: SourceDraft };
export type Entry = Draft & { base: string; acked?: string; refused?: { value: string; text: string } };
export type Entries = Record<string, Entry>;
export type Todo = { edit: PaperEdit; field: string; label: string } | { problem: string };

export const placeOf = (draft: Draft) => (draft.kind === "question" ? `question-${draft.number}` : draft.kind === "source" ? `source-${draft.index}` : "paper-front");

const neatQuestion = ({ parts, modelAnswer, stem = "", tables = [], figures = {} }: QuestionDraft) => ({
  parts: parts.map((part) => ({ ...part, text: tidyWords(part.text), guidance: part.guidance.filter((line) => line.trim()) })),
  modelAnswer: modelAnswer.trim() ? modelAnswer : "",
  stem: plainWords(stem).trim() ? tidyWords(stem) : "",
  tables,
  figures,
});

function neat(draft: Draft): unknown {
  if (draft.kind === "question") return neatQuestion(draft.value);
  if (draft.kind === "front") return { title: draft.value.title.trim(), instructions: draft.value.instructions.map((line) => line.trim()).filter(Boolean) };
  const { title, body, tables, figures, questions } = draft.value;
  return { title: title.trim(), body: body.filter((text) => plainWords(text).trim()).map(tidyWords), tables, figures, questions: questions.map(({ number, draft }) => [number, neatQuestion(draft)]) };
}

export const printOf = (draft: Draft) => JSON.stringify(neat(draft));

export function savedDraft(content: PaperContent, draft: Draft): Draft | null {
  if (draft.kind === "front") return { kind: "front", value: frontDraftFor(content) };
  if (draft.kind === "question") {
    const question = content.questions.find((q) => questionKey(q) === draft.key);
    return question ? { kind: "question", number: question.number, key: draft.key, value: draftFor(question) } : null;
  }
  const source = content.caseStudies[draft.index];
  if (!source) return null;
  const asked = draft.value.questions.map(({ number }) => content.questions.find((q) => q.number === number));
  if (asked.some((q) => !q)) return null;
  return { kind: "source", index: draft.index, value: { ...sourceDraftFor(source), questions: asked.map((q) => ({ number: q!.number, draft: draftFor(q!) })) } };
}

const differs = (a: unknown, b: unknown) => JSON.stringify(a) !== JSON.stringify(b);

function touched(was: Record<string, unknown>, now: Record<string, unknown>): string {
  return Object.keys(now).filter((key) => differs(was[key], now[key])).map((key) => {
    const [a, b] = [was[key], now[key]];
    if (key !== "parts" && key !== "body" && key !== "instructions") return key;
    const [old, next] = [a as unknown[], b as unknown[]];
    if (old.length !== next.length) return `${key}:count`;
    return next.flatMap((item, i) => (!differs(old[i], item) ? [] : typeof item === "string" ? [`${key}${i}`] : [`${key}${i}.${touched(old[i] as Record<string, unknown>, item as Record<string, unknown>)}`])).join("+");
  }).join("+");
}

export function todoFor(content: PaperContent, entry: Entry): Todo | null {
  if (entry.acked !== undefined && entry.acked === JSON.stringify(entry.value)) return null;
  const was = savedDraft(content, entry);
  if (!was) return { problem: entry.kind === "source" ? "This source isn’t on the paper any more." : "This question isn’t on the paper any more." };
  if (printOf(was) === printOf(entry)) return null;
  const field = `${placeOf(entry)}:${touched(was.value as unknown as Record<string, unknown>, entry.value as unknown as Record<string, unknown>)}`;
  if (entry.kind === "question" && was.kind === "question") {
    const problem = draftProblem(entry.value);
    return problem ? { problem } : { edit: { kind: "edit", number: was.number, draft: slimDraft(entry.value, was.value) }, field, label: `the change to question ${was.number}` };
  }
  if (entry.kind === "front") {
    if (!entry.value.title.trim()) return { problem: "Give the paper a title." };
    return { edit: { kind: "front", ...entry.value }, field, label: "the change to the title and instructions" };
  }
  if (entry.kind !== "source" || was.kind !== "source") return null;
  const { title, body, tables, figures, questions } = entry.value;
  if (!title.trim()) return { problem: "Give this source a title." };
  const changed = questions.flatMap(({ number, draft }, i) => {
    const old = was.value.questions[i].draft;
    return differs(neatQuestion(draft), neatQuestion(old)) ? [{ number, draft: slimDraft(draft, old) }] : [];
  });
  return {
    edit: { kind: "source", index: entry.index, questions: changed, source: { title, body, ...(differs(tables, was.value.tables) ? { tables } : {}), ...(differs(figures, was.value.figures) ? { figures } : {}) } },
    field,
    label: "the change to the source",
  };
}

export function begin(content: PaperContent, draft: Draft): Entry {
  const was = savedDraft(content, draft);
  return { ...draft, base: was ? printOf(was) : "" };
}

export function rebase(entries: Entries, content: PaperContent): { entries: Entries; clash: { place: string; gone: boolean } | null } {
  const next: Entries = {};
  let clash: { place: string; gone: boolean } | null = null;
  for (const entry of Object.values(entries)) {
    const was = savedDraft(content, entry);
    if (was && printOf(was) === printOf(entry)) continue;
    const moved = was?.kind === "question" && entry.kind === "question" ? { ...entry, number: was.number } : entry;
    next[placeOf(moved)] = moved;
    if (!was || printOf(was) !== entry.base) clash ??= { place: placeOf(moved), gone: !was };
  }
  return { entries: next, clash };
}

export function changedPlace(before: PaperContent, after: PaperContent): string | null {
  const old = new Map(before.questions.map((q) => [questionKey(q), JSON.stringify({ ...q, number: 0, id: "" })]));
  const question = after.questions.find((q) => old.get(questionKey(q)) !== JSON.stringify({ ...q, number: 0, id: "" }));
  if (question) return `question-${question.number}`;
  const source = after.caseStudies.findIndex((item, i) => differs(before.caseStudies[i], item));
  if (source >= 0) return `source-${source}`;
  if (differs(frontDraftFor(before), frontDraftFor(after))) return "paper-front";
  const moved = after.questions.find((q, i) => before.questions[i] && questionKey(before.questions[i]) !== questionKey(q));
  return moved ? `question-${moved.number}` : null;
}
