import { unitDefinition } from "@/lib/curriculum/catalogue";
import type { PaperRequest } from "@/lib/papers/types";
import { generalDemoPlan } from "../general/demo";
import { drawnFigures } from "@/lib/figures/issues";
import type { GeneratedQuestion, Plan } from "../schemas";
import { sampleFor, type Sample } from ".";

const MOST_QUESTIONS = 16;
const QUIZ_PART = 4;
const WHOLE_PAPER = /\bminutes?\b|\bmarks\b|\bquestions? \d|\ball (?:the |four )?questions\b|\bboth questions\b|\banswer the question\b/i;

function marksOf(parts: { marks: number }[]) {
  return parts.reduce((sum, p) => sum + p.marks, 0);
}

type Pick = { from: number; parts: number };

function standsAlone(sample: Sample, { from, parts }: Pick) {
  const { stem, tables, figures, listings, parts: asked, markScheme } = sample.questions[from];
  if (parts === asked.length) return true;
  if (tables?.length || listings?.length || drawnFigures(figures)) return false;
  const kept = JSON.stringify([stem, asked.slice(0, parts).map((p) => p.text), markScheme.slice(0, parts).map((m) => m.guidance)]);
  return !asked.slice(parts).some((p) => kept.includes(p.label));
}

function choose(sample: Sample, req: PaperRequest) {
  const most = req.kind === "quiz" ? QUIZ_PART : Infinity;
  const best = new Map<number, { picks: Pick[]; whole: number }>([[0, { picks: [], whole: 0 }]]);
  for (const [from, q] of sample.plan.outline.entries()) {
    const stop = q.parts.findIndex((p) => p.marks > most || !req.topics.includes(p.topic ?? ""));
    const usable = stop < 0 ? q.parts.length : stop;
    const options = Array.from({ length: usable }, (_, i) => ({ from, parts: usable - i })).filter((pick) => standsAlone(sample, pick));
    const known = [...best];
    for (const pick of options) {
      for (const [total, { picks, whole }] of known) {
        const next = total + marksOf(q.parts.slice(0, pick.parts));
        const longer = { picks: [...picks, pick], whole: whole + (pick.parts === q.parts.length ? 1 : 0) };
        const rival = best.get(next);
        if (next <= req.marks && (!rival || longer.whole > rival.whole || (longer.whole === rival.whole && longer.picks.length > rival.picks.length))) best.set(next, longer);
      }
    }
  }
  return best.get(Math.max(...best.keys()))?.picks ?? [];
}

function renamer(sample: Sample, kept: number[]) {
  const letters = new Map(kept.map((from, to) => ["ABCDEFGH"[from], "ABCDEFGH"[to]]));
  return <T>(value: T): T => JSON.parse(JSON.stringify(value).replace(/\bSource ([A-H])\b/g, (found, letter: string) => (letters.has(letter) ? `Source ${letters.get(letter)}` : found)));
}

function sourcesFor(sample: Sample, picked: Pick[]) {
  const words = picked.map(({ from, parts }) => JSON.stringify([sample.questions[from].stem, sample.questions[from].parts.slice(0, parts)])).join(" ");
  return sample.plan.caseStudies.flatMap((source, i) => {
    const letter = /^Source [A-H]\b/.exec(source.title)?.[0];
    const used = picked.some(({ from }) => sample.plan.outline[from].caseStudyIndex === i);
    return used || (letter && new RegExp(`\\b${letter}\\b`).test(words)) ? [i] : [];
  });
}

export function testedPlan(req: PaperRequest): Plan | null {
  const sample = sampleFor(req.subject, req.unit);
  const unit = unitDefinition(req.subject, req.unit);
  if (!sample || !unit) return null;
  const fullMock = req.kind === "mock" && unit.mock && req.marks === unit.marks;
  const picked = choose(sample, req);
  const whole = picked.length === sample.questions.length && picked.every(({ from, parts }) => parts === sample.questions[from].parts.length) && req.marks === sample.marks && req.kind === sample.kind;
  if (!picked.length || (fullMock && !whole)) return null;
  if (whole && req.minutes === sample.minutes) return structuredClone(sample.plan);
  const kept = sourcesFor(sample, picked);
  const rename = renamer(sample, kept);
  const outline = picked.map(({ from, parts }, i) => {
    const q = rename(sample.plan.outline[from]);
    return { ...q, parts: q.parts.slice(0, parts), number: i + 1, caseStudyIndex: kept.indexOf(q.caseStudyIndex) };
  });
  const left = req.marks - outline.reduce((sum, q) => sum + marksOf(q.parts), 0);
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
  const found = sample.plan.outline.findIndex((q) => q.parts.length >= wanted.length && wanted.every((p, i) => p.focus === rename(q.parts[i].focus) && p.marks === q.parts[i].marks));
  if (found < 0) return null;
  if (!standsAlone(sample, { from: found, parts: wanted.length })) return null;
  const question = rename(sample.questions[found]);
  const parts = question.parts.slice(0, wanted.length);
  if (parts.some((p) => avoid.includes(p.text))) return null;
  const rest = question.parts[wanted.length];
  const answer = question.modelAnswer ?? "";
  const modelAnswer = rest ? answer.slice(0, answer.indexOf(rest.label)).trim() : answer;
  return { ...question, parts, markScheme: question.markScheme.slice(0, wanted.length), modelAnswer: req.includeModelAnswers ? modelAnswer : null };
}
