import type { Figures } from "@/lib/figures/types";
import type { AnswerSpace } from "@/lib/papers/space";
import { plainWords } from "@/lib/papers/wording";
import { tablesFor, type CaseStudy, type DataTable, type MarkPoint, type PaperContent, type Question } from "@/lib/papers/types";

export type PartDraft = {
  label: string;
  text: string;
  marks: number;
  answerLines: number;
  guidance: string[];
  levels: NonNullable<MarkPoint["levels"]>;
  space?: AnswerSpace;
};

export type QuestionDraft = { parts: PartDraft[]; modelAnswer: string; stem?: string; tables?: DataTable[]; figures?: Partial<Figures> };
export type SourceDraft = { title: string; body: string[]; tables: DataTable[]; figures: Partial<Figures>; questions: { number: number; draft: QuestionDraft }[] };
export type FrontDraft = { title: string; instructions: string[] };

export const sourceDraftFor = (source: CaseStudy): SourceDraft => ({ title: source.title, body: source.body, tables: tablesFor(source), figures: source.figures ?? {}, questions: [] });
export const frontDraftFor = (content: PaperContent): FrontDraft => ({ title: content.title, instructions: content.instructions });

export function draftFor(q: Question): QuestionDraft {
  return {
    parts: q.parts.map(({ label, text, marks, answerLines, space }) => {
      const scheme = q.markScheme.find(m => m.label === label);
      return { label, text, marks, answerLines, guidance: [...(scheme?.guidance ?? [])], levels: scheme?.levels?.map(l => ({ ...l })) ?? [], ...(space ? { space } : {}) };
    }),
    modelAnswer: q.modelAnswer ?? "",
    stem: q.stem ?? "",
    tables: q.tables ?? [],
    figures: q.figures ?? {},
  };
}

export function markProblem({ marks, levels, guidance }: PartDraft) {
  if (!Number.isInteger(marks) || marks < 1) return "Give this part at least one mark.";
  if (levels.length) {
    if (levels.some(l => !l.descriptor.trim() || !l.marks.trim())) return "Give each level marks and a description, or remove the level.";
    const ranges = levels.map(l => {
      const bounds = l.marks.trim().match(/^(\d+)(?:\s*(?:[–—-]|to)\s*(\d+))?$/i);
      return { from: Number(bounds?.[1]), to: Number(bounds?.[2] ?? bounds?.[1]) };
    }).sort((a, b) => a.from - b.from);
    let next = ranges[0].from === 0 ? 0 : 1;
    for (const { from, to } of ranges) {
      if (from !== next || to < from || !Number.isInteger(to)) return "Check the level marks. Cover each mark once, up to " + marks + ".";
      next = to + 1;
    }
    if (next - 1 !== marks) return "The levels go up to " + (next - 1) + " but this part is worth " + marks + ".";
  } else {
    const awards = Array.from(guidance.filter(line => !/^\s*(?:alternative|or\b)/i.test(line)).join(" ").matchAll(/\[\s*(\d+)\s*(?:marks?)?\s*\]/gi), m => Number(m[1]));
    const sum = awards.reduce((a,b) => a+b, 0);
    if (awards.length && sum !== marks) return "The points add up to " + sum + " but this part is worth " + marks + ".";
  }
  if (!guidance.some(line => line.trim()) && !levels.length) return "Add marking guidance for this part.";
}

export function blankPart(index: number): PartDraft {
  return { label: "(" + String.fromCharCode(97 + index) + ")", text: "", marks: 1, answerLines: 2, guidance: [""], levels: [] };
}

export function slimDraft(draft: QuestionDraft, original: QuestionDraft): QuestionDraft {
  const { stem, tables, figures, ...rest } = draft;
  const changed = <T,>(now: T, was: T) => JSON.stringify(now) !== JSON.stringify(was);
  return {
    ...rest,
    ...(changed(stem, original.stem) ? { stem } : {}),
    ...(changed(tables, original.tables) ? { tables } : {}),
    ...(changed(figures, original.figures) ? { figures } : {}),
  };
}

export function draftProblem(draft: QuestionDraft) {
  if (draft.parts.some(p => !plainWords(p.text).trim() || !Number.isInteger(p.marks) || p.marks < 1 || p.marks > 160 ||
    !Number.isInteger(p.answerLines) || p.answerLines < 0 || p.answerLines > 60)) return "Each part needs wording, 1 to 160 marks and 0 to 60 answer lines.";
}
