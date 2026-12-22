import { getUnit } from "@/lib/curriculum";
import { partTotal, paperTotal, type PaperContent, type PaperRequest, type Question } from "@/lib/papers/types";
import { workedAnswer } from "./arithmetic";
import { applyBands, getProfile, usesLevels } from "./profiles";
import { planIssues, questionIssues, QualityError, type Original } from "./quality";
import { partDetails, type GeneratedQuestion, type Plan } from "./schemas";

export function toQuestion(subject: string, plan: Plan, index: number, g: GeneratedQuestion): Question {
  const outline = plan.outline[index];
  const source = plan.caseStudies[outline.caseStudyIndex];
  if (!source || !outline.parts.length || outline.parts.length !== g.parts.length || outline.parts.length !== g.markScheme.length) throw new QualityError();
  const parts = outline.parts.map((p, i) => {
    const part = g.parts[i];
    if (part.label !== p.label || part.marks !== p.marks) throw new QualityError();
    const { topic, commandWord } = partDetails(outline, p);
    return { ...part, topic, commandWord };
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
      levels: usesLevels(p.marks, parts[i].commandWord) ? applyBands(getProfile(subject), p.marks, item.levels) : undefined,
      ...(item.calculation ? { calculation: item.calculation } : {}),
      ...(p.evidenceFor && p.evidenceAgainst ? { evidenceFor: p.evidenceFor, evidenceAgainst: p.evidenceAgainst } : {}),
    };
  });
  return {
    number: outline.number, topic: parts[0].topic, caseStudyIndex: outline.caseStudyIndex,
    commandWord: parts.reduce((a,b) => a.marks >= b.marks ? a : b).commandWord,
    stem: g.stem ?? undefined, parts, markScheme, modelAnswer,
  };
}

export function assemble(req: PaperRequest, plan: Plan, generated: GeneratedQuestion[]): PaperContent {
  const unit = getUnit(req.subject, req.unit);
  if (!unit || generated.length !== plan.outline.length) throw new QualityError();
  const questions = generated.map((g, i) => toQuestion(req.subject, plan, i, g));
  return {
    title: plan.title, unitLabel: `Assessment Unit ${req.unit}: ${unit.name}`,
    minutes: req.minutes, instructions: [...plan.instructions], totalMarks: questions.reduce((sum, q) => sum + partTotal(q), 0),
    caseStudies: plan.caseStudies.map(c => ({ title: c.title, body: c.body, data: c.data ?? undefined, tables: c.tables })),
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
