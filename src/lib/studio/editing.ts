import type { MarkPoint, Question } from "@/lib/papers/types";

export type PartDraft = {
  label: string;
  text: string;
  marks: number;
  answerLines: number;
  guidance: string[];
  levels: NonNullable<MarkPoint["levels"]>;
};

export type QuestionDraft = { parts: PartDraft[]; modelAnswer: string };

export function draftFor(q: Question): QuestionDraft {
  return {
    parts: q.parts.map(({ label, text, marks, answerLines }) => {
      const scheme = q.markScheme.find(m => m.label === label);
      return { label, text, marks, answerLines, guidance: [...(scheme?.guidance ?? [])], levels: scheme?.levels?.map(l => ({ ...l })) ?? [] };
    }),
    modelAnswer: q.modelAnswer ?? "",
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
    const awards = Array.from(guidance.join(" ").matchAll(/\[\s*(\d+)\s*(?:marks?)?\s*\]/gi), m => Number(m[1]));
    const sum = awards.reduce((a,b) => a+b, 0);
    if (awards.length && sum !== marks) return "The points add up to " + sum + " but this part is worth " + marks + ".";
  }
  if (!guidance.some(line => line.trim()) && !levels.length) return "Add marking guidance for this part.";
}

export function blankPart(index: number): PartDraft {
  return { label: "(" + String.fromCharCode(97 + index) + ")", text: "", marks: 1, answerLines: 2, guidance: [""], levels: [] };
}
