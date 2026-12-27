import { unitDefinition } from "@/lib/curriculum/catalogue";
import type { PaperRequest } from "@/lib/papers/types";
import { demoPlan } from "../demo";
import { generalDemoPlan } from "../general/demo";
import { drawnFigures } from "@/lib/figures/issues";
import type { GeneratedQuestion, Plan } from "../schemas";
import type { Original } from "../quality";
import type { VersionBOptions } from "../prompts";
import { getProfile } from "../profiles";
import { samplesFor, type Sample } from ".";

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

type Attempt = { plan: Plan; whole: boolean; left: number };

export function testedPlan(req: PaperRequest, complete = false): Plan | null {
  const attempts = samplesFor(req.subject, req.unit).flatMap((sample) => attempt(sample, req, complete) ?? []);
  return attempts.sort((a, b) => Number(b.whole) - Number(a.whole) || a.left - b.left).at(0)?.plan ?? null;
}

function attempt(sample: Sample, req: PaperRequest, complete: boolean): Attempt | null {
  const unit = unitDefinition(req.subject, req.unit);
  const fullMock = req.kind === "mock" && unit?.mock && req.marks === unit.marks;
  const picked = choose(sample, req);
  const whole = picked.length === sample.questions.length && picked.every(({ from, parts }) => parts === sample.questions[from].parts.length) && req.marks === sample.marks && req.kind === sample.kind;
  if (!picked.length || (fullMock && !whole)) return null;
  if (whole && req.minutes === sample.minutes) return { plan: structuredClone(sample.plan), whole, left: 0 };
  const kept = sourcesFor(sample, picked);
  const rename = renamer(sample, kept);
  const outline = picked.map(({ from, parts }, i) => {
    const q = rename(sample.plan.outline[from]);
    return { ...q, parts: q.parts.slice(0, parts), number: i + 1, caseStudyIndex: kept.indexOf(q.caseStudyIndex) };
  });
  const left = req.marks - outline.reduce((sum, q) => sum + marksOf(q.parts), 0);
  if (left && (!unit || complete)) return null;
  const plain = unit ? generalDemoPlan({ ...req, outline: undefined, ...(left ? { marks: left } : {}) }) : demoPlan(req);
  if (left) {
    outline.push(...plain.outline.map((q, i) => ({ ...q, number: outline.length + i + 1, caseStudyIndex: -1 })));
    if (outline.length > MOST_QUESTIONS) return null;
  }
  const kinds = sample.plan.instructions.filter((line) => !WHOLE_PAPER.test(line) && (kept.length || !/\bsources?\b/i.test(line)));
  const plan = {
    title: plain.title,
    instructions: ["Answer all questions.", ...rename(kinds)],
    caseStudies: kept.map((i) => rename(sample.plan.caseStudies[i])),
    outline,
  };
  return { plan, whole, left };
}

function named(paper: Sample, title: string): Sample {
  return JSON.parse(JSON.stringify(paper).replaceAll(paper.plan.caseStudies[0].title, title));
}

function editions(paper: Sample, remade?: GeneratedQuestion[]): Sample[] {
  return remade ? [paper, { ...paper, questions: remade }] : [paper];
}

function firmNames(sample: Sample) {
  const used = [sample, sample.versionB].map((paper) => paper?.plan.caseStudies[0].title);
  return { first: used[0]!, spare: getProfile(sample.subject).names.find((name) => !used.includes(name))! };
}

function papersOf(sample: Sample): Sample[] {
  const second = sample.versionB && { ...sample, ...sample.versionB };
  const first = editions(sample, sample.remade);
  if (!second) return first;
  const others = editions(second, second.remade);
  if (!sample.remade) return [...first, ...others];
  const { first: name, spare } = firmNames(sample);
  return [...first, ...others, ...first.map((p) => named(p, spare)), ...others.map((p) => named(p, name))];
}

function cut(sample: Sample, pick: Pick, kept: number[], withAnswer: boolean): GeneratedQuestion {
  const question = renamer(sample, kept)(sample.questions[pick.from]);
  const rest = question.parts[pick.parts];
  const answer = question.modelAnswer ?? "";
  const modelAnswer = rest ? answer.slice(0, answer.indexOf(rest.label)).trim() : answer;
  return { ...question, parts: question.parts.slice(0, pick.parts), markScheme: question.markScheme.slice(0, pick.parts), modelAnswer: withAnswer ? modelAnswer : null };
}

function sourcesOf(sample: Sample, sources: { body: string[] }[]) {
  return sources.map((source) => sample.plan.caseStudies.findIndex((s) => s.body.join() === source.body.join()));
}

function missesSources(kept: number[]) {
  return kept.length > 0 && kept.every((i) => i < 0);
}

export function testedQuestion(req: PaperRequest, plan: Plan, index: number, avoid: string[]): GeneratedQuestion | null {
  const wanted = plan.outline[index].parts;
  for (const sample of samplesFor(req.subject, req.unit).flatMap(papersOf)) {
    const kept = sourcesOf(sample, plan.caseStudies);
    const rename = renamer(sample, kept);
    const from = sample.plan.outline.findIndex((q) => q.parts.length >= wanted.length && wanted.every((p, i) => p.focus === rename(q.parts[i].focus) && p.marks === q.parts[i].marks));
    const pick = { from, parts: wanted.length };
    if (from < 0 || missesSources(kept) || !standsAlone(sample, pick)) continue;
    const question = cut(sample, pick, kept, req.includeModelAnswers);
    if (!question.parts.some((p) => avoid.includes(p.text))) return question;
  }
  return null;
}

function findQuestion(sample: Sample, texts: string[], kept: number[]) {
  const rename = renamer(sample, kept);
  return sample.questions.findIndex((q) => q.parts.length >= texts.length && texts.every((text, i) => text === rename(q.parts[i].text)));
}

function secondPaper(sample: Sample, options: VersionBOptions): Sample | null {
  const { newBusiness, newFigures, newProducts } = options;
  const second = sample.versionB && { ...sample, ...sample.versionB };
  if (!sample.remade) return second && newBusiness && newFigures && !newProducts ? second : null;
  const { first, spare } = firmNames(sample);
  if (newFigures) return second && !newBusiness ? named(second, first) : second ?? null;
  return newBusiness ? named(sample, spare) : sample;
}

function first<T>(samples: Sample[], find: (sample: Sample) => T | null): T | null {
  for (const sample of samples) {
    const found = find(sample);
    if (found) return found;
  }
  return null;
}

export function testedVersionB(req: PaperRequest, original: Original): Plan | null {
  return first(samplesFor(req.subject, req.unit), (sample) => versionBOf(sample, original));
}

function versionBOf(sample: Sample, { content, options }: Original): Plan | null {
  const second = secondPaper(sample, options);
  if (!second) return null;
  const kept = sourcesOf(sample, content.caseStudies);
  if (kept.includes(-1)) return null;
  const rename = renamer(second, kept);
  const known = editions(sample, sample.remade);
  const outline: Plan["outline"] = [];
  for (const [i, { number, parts }] of content.questions.entries()) {
    const texts = parts.map((p) => p.originalText ?? p.text);
    const inPlace = sample.remade && sample.questions[i]?.parts.map((p) => p.marks).join() === parts.map((p) => p.marks).join() ? i : -1;
    const from = known.map((paper) => findQuestion(paper, texts, kept)).find((n) => n >= 0) ?? inPlace;
    if (from < 0 || !standsAlone(second, { from, parts: parts.length })) return null;
    const q = rename(second.plan.outline[from]);
    outline.push({ ...q, number, parts: q.parts.slice(0, parts.length), caseStudyIndex: kept.indexOf(q.caseStudyIndex) });
  }
  const whole = content.title === sample.plan.title && outline.length === sample.questions.length;
  return {
    title: (whole ? second.plan.title : content.title) + " · Version B",
    instructions: whole ? second.plan.instructions : [...content.instructions],
    caseStudies: kept.map((i) => rename(second.plan.caseStudies[i])),
    outline,
  };
}

export function onlyVersion(req: PaperRequest, sources: { body: string[] }[]) {
  return samplesFor(req.subject, req.unit).some((sample) => !sample.remade && sources.length > 0 && !sourcesOf(sample, sources).includes(-1));
}

export function testedReplacement(req: PaperRequest, plan: Plan, index: number, avoid: string[]): GeneratedQuestion | null {
  return first(samplesFor(req.subject, req.unit), (stored) => replacementFrom(stored, req, plan, index, avoid));
}

function replacementFrom(stored: Sample, req: PaperRequest, plan: Plan, index: number, avoid: string[]): GeneratedQuestion | null {
  const texts = plan.outline[index].parts.map((p) => p.focus);
  const papers = papersOf(stored);
  for (const sample of papers) {
    const kept = sourcesOf(sample, plan.caseStudies);
    const from = missesSources(kept) ? -1 : findQuestion(sample, texts, kept);
    if (from < 0) continue;
    for (const other of papers) {
      const sameCase = sourcesOf(other, sample.plan.caseStudies).every((n, i) => n === i);
      const sourced = other.plan.outline[from].caseStudyIndex >= 0 || /\bSource [A-H]\b/.test(JSON.stringify(other.questions[from]));
      const pick = { from, parts: texts.length };
      if (other === sample || (sourced && !sameCase) || !standsAlone(other, pick)) continue;
      const question = cut(other, pick, kept, req.includeModelAnswers);
      if (!question.parts.some((p) => avoid.includes(p.text))) return question;
    }
  }
  return null;
}
