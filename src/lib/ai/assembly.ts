import { keepFigures } from "@/lib/figures/types";
import { getUnit, unitLabel } from "@/lib/curriculum";
import { definition } from "@/lib/curriculum/catalogue";
import { partTotal, paperTotal, type PaperContent, type PaperRequest, type Question } from "@/lib/papers/types";
import { workedAnswer } from "./arithmetic";
import { bandsFor, usesBands } from "./general/marking";
import { applyBands, getProfile, levelBands, usesLevels } from "./profiles";
import { planIssues, questionIssues, QualityError, type Original } from "./quality";
import { partDetails, type GeneratedQuestion, type Plan } from "./schemas";

function levelsFor(subject: string, marks: number, command: string, levels: GeneratedQuestion["markScheme"][number]["levels"]) {
  const general = definition(subject);
  if (general) return usesBands(general, marks, command) ? applyBands(bandsFor(general, marks), levels) : undefined;
  return usesLevels(marks, command) ? applyBands(levelBands(getProfile(subject), marks), levels) : undefined;
}

export function toQuestion(subject: string, plan: Plan, index: number, g: GeneratedQuestion): Question {
  const outline = plan.outline[index];
  const source = plan.caseStudies[outline.caseStudyIndex];
  if ((!source && !definition(subject)) || !outline.parts.length || outline.parts.length !== g.parts.length || outline.parts.length !== g.markScheme.length) throw new QualityError();
  const parts = outline.parts.map((p, i) => {
    const part = g.parts[i];
    if (part.label !== p.label || part.marks !== p.marks) throw new QualityError();
    const { topic, commandWord } = partDetails(outline, p);
    const drawn = /^(Draw|Sketch)$/.test(commandWord ?? "") && part.answerLines >= 4;
    return { ...part, topic, commandWord, ...(drawn ? { space: { kind: "box" as const } } : {}) };
  });
  let modelAnswer = g.modelAnswer ?? undefined;
  const markScheme = outline.parts.map((p, i) => {
    const item = g.markScheme[i];
    if (item.label !== p.label || item.marks !== p.marks) throw new QualityError();
    const guidance = [...item.guidance];
    if (item.calculation) {
      const working = workedAnswer(source, item.calculation);
      const award = guidance.at(-1)?.match(/\[\d+\]$/)?.[0];
      if (!award) throw new QualityError();
      guidance[guidance.length - 1] = working + " " + award;
      if (modelAnswer) {
        const from = modelAnswer.indexOf(p.label);
        const next = outline.parts[i+1];
        const to = next ? modelAnswer.indexOf(next.label) : modelAnswer.length;
        if (from < 0 || to <= from) throw new QualityError();
        modelAnswer = modelAnswer.slice(0, from) + p.label + " " + working + (next ? "\n" + modelAnswer.slice(to) : "");
      }
    }
    return {
      label: p.label, marks: p.marks, guidance,
      levels: levelsFor(subject, p.marks, parts[i].commandWord, item.levels),
      ...(item.listings?.length ? { listings: item.listings } : {}),
      ...(item.calculation ? { calculation: item.calculation } : {}),
      ...(p.evidenceFor && p.evidenceAgainst ? { evidenceFor: p.evidenceFor, evidenceAgainst: p.evidenceAgainst } : {}),
    };
  });
  return {
    number: outline.number, topic: parts[0].topic, caseStudyIndex: source ? outline.caseStudyIndex : -1,
    commandWord: parts.reduce((a,b) => a.marks >= b.marks ? a : b).commandWord,
    stem: g.stem ?? undefined,
    ...(g.tables?.length ? { tables: g.tables } : {}),
    ...keepFigures(g),
    ...(g.listings?.length ? { listings: g.listings } : {}),
    parts, markScheme, modelAnswer,
  };
}

function frontPage(plan: Plan) {
  const alone = new Set(plan.outline.filter((q) => q.parts.length === 1).map((q) => String(q.number)));
  return plan.instructions.map((line) => line.replace(/(\b(?:Questions?|and|or|,) ?)(\d+) ?\(a\)/gi, (found, before: string, number: string) => (alone.has(number) ? before + number : found)));
}

export function draftPaper(req: PaperRequest, plan: Plan, questions: Question[]): PaperContent {
  const unit = getUnit(req.subject, req.unit);
  if (!unit) throw new QualityError();
  return {
    title: plan.title, unitLabel: unitLabel(unit), minutes: req.minutes, totalMarks: req.marks, instructions: frontPage(plan),
    caseStudies: plan.caseStudies.map(c => ({ title: c.title, body: c.body, data: c.data ?? undefined, tables: c.tables, ...keepFigures(c) })),
    questions: questions.map(q => ({ ...q, markScheme: [], modelAnswer: undefined })),
  };
}

export function assemble(req: PaperRequest, plan: Plan, generated: GeneratedQuestion[]): PaperContent {
  const unit = getUnit(req.subject, req.unit);
  if (!unit || generated.length !== plan.outline.length) throw new QualityError();
  const questions = generated.map((g, i) => toQuestion(req.subject, plan, i, g));
  return {
    title: plan.title, unitLabel: unitLabel(unit),
    minutes: req.minutes, instructions: frontPage(plan), totalMarks: questions.reduce((sum, q) => sum + partTotal(q), 0),
    caseStudies: plan.caseStudies.map(c => ({ title: c.title, body: c.body, data: c.data ?? undefined, tables: c.tables, ...keepFigures(c) })),
    questions,
  };
}

export function publicationIssues(req: PaperRequest, plan: Plan, generated: GeneratedQuestion[], paper: PaperContent, original?: Original) {
  const failures = planIssues(req, plan, original);
  const avoid = original?.content.questions.flatMap(q => q.parts.map(p => p.originalText ?? p.text)) ?? [];
  for (const [i, item] of generated.entries()) {
    failures.push(...questionIssues(req, plan, i, item, avoid).map(issue => "Q" + (i + 1) + " " + issue));
    avoid.push(...item.parts.map(p => p.text));
  }
  if (paper.totalMarks !== req.marks || paperTotal(paper) !== paper.totalMarks ||
    paper.questions.some(q => partTotal(q) !== q.markScheme.reduce((total, entry) => total + entry.marks, 0))) failures.push("Recheck final totals");
  if (failures.length) return failures;
  if (JSON.stringify(assemble(req, plan, generated)) !== JSON.stringify(paper)) failures.push("The final paper does not match its checked sources and marking");
  return failures;
}
