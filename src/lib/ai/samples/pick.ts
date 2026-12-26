import { unitDefinition } from "@/lib/curriculum/catalogue";
import type { PaperRequest } from "@/lib/papers/types";
import { generalDemoPlan } from "../general/demo";
import type { GeneratedQuestion, Plan } from "../schemas";
import { sampleFor, type Sample } from ".";

const MOST_QUESTIONS = 16;
const WHOLE_PAPER = /\bminutes?\b|\bmarks\b|\bquestions? \d|\ball (?:the |four )?questions\b|\bboth questions\b|\banswer the question\b/i;

function marksOf(q: Plan["outline"][number]) {
  return q.parts.reduce((sum, p) => sum + p.marks, 0);
}

function choose(sample: Sample, req: PaperRequest) {
  const usable = sample.plan.outline.flatMap((q, i) => {
    const wanted = q.parts.every((p) => req.topics.includes(p.topic ?? ""));
    return wanted && (req.kind !== "quiz" || q.parts.every((p) => p.marks <= 4)) ? [i] : [];
  });
  const best = new Map<number, number[]>([[0, []]]);
  for (const i of usable) {
    for (const [total, picked] of [...best]) {
      const next = total + marksOf(sample.plan.outline[i]);
      const longer = [...picked, i];
      const known = best.get(next);
      if (next <= req.marks && (!known || longer.length > known.length)) best.set(next, longer);
    }
  }
  return best.get(Math.max(...best.keys())) ?? [];
}

function renamer(sample: Sample, kept: number[]) {
  const letters = new Map(kept.map((from, to) => ["ABCDEFGH"[from], "ABCDEFGH"[to]]));
  return <T>(value: T): T => JSON.parse(JSON.stringify(value).replace(/\bSource ([A-H])\b/g, (found, letter: string) => (letters.has(letter) ? `Source ${letters.get(letter)}` : found)));
}

function sourcesFor(sample: Sample, picked: number[]) {
  const words = picked.map((i) => JSON.stringify([sample.questions[i].stem, sample.questions[i].parts])).join(" ");
  return sample.plan.caseStudies.flatMap((source, i) => {
    const letter = /^Source [A-H]\b/.exec(source.title)?.[0];
    const used = picked.some((n) => sample.plan.outline[n].caseStudyIndex === i);
    return used || (letter && new RegExp(`\\b${letter}\\b`).test(words)) ? [i] : [];
  });
}

export function testedPlan(req: PaperRequest): Plan | null {
  const sample = sampleFor(req.subject, req.unit);
  const unit = unitDefinition(req.subject, req.unit);
  if (!sample || !unit) return null;
  const fullMock = req.kind === "mock" && unit.mock && req.marks === unit.marks;
  const picked = choose(sample, req);
  const whole = picked.length === sample.questions.length && req.marks === sample.marks && req.kind === sample.kind;
  if (!picked.length || (fullMock && !whole)) return null;
  if (whole && req.minutes === sample.minutes) return structuredClone(sample.plan);
  const kept = sourcesFor(sample, picked);
  const rename = renamer(sample, kept);
  const outline = picked.map((from, i) => {
    const q = rename(sample.plan.outline[from]);
    return { ...q, number: i + 1, caseStudyIndex: kept.indexOf(q.caseStudyIndex) };
  });
  const left = req.marks - outline.reduce((sum, q) => sum + marksOf(q), 0);
  const plain = generalDemoPlan(left ? { ...req, marks: left } : req);
  if (left) {
    outline.push(...plain.outline.map((q, i) => ({ ...q, number: outline.length + i + 1, caseStudyIndex: -1 })));
    if (outline.length > MOST_QUESTIONS) return null;
  }
  const kinds = sample.plan.instructions.filter((line) => !WHOLE_PAPER.test(line) && (kept.length || !/\bsources?\b/i.test(line)));
  return {
    title: plain.title,
    instructions: ["Answer all questions.", ...rename(kinds)],
    caseStudies: kept.map((i) => rename(sample.plan.caseStudies[i])),
    outline,
  };
}

export function testedQuestion(req: PaperRequest, plan: Plan, index: number, avoid: string[]): GeneratedQuestion | null {
  const sample = sampleFor(req.subject, req.unit);
  if (!sample) return null;
  const kept = plan.caseStudies.map((source) => sample.plan.caseStudies.findIndex((s) => s.body.join() === source.body.join()));
  const rename = renamer(sample, kept);
  const wanted = plan.outline[index].parts;
  const found = sample.plan.outline.findIndex((q) => q.parts.length === wanted.length && rename(q).parts.every((p, i) => p.focus === wanted[i].focus && p.marks === wanted[i].marks));
  if (found < 0) return null;
  const question = rename(sample.questions[found]);
  if (question.parts.some((p) => avoid.includes(p.text))) return null;
  return { ...question, modelAnswer: req.includeModelAnswers ? question.modelAnswer : null };
}
