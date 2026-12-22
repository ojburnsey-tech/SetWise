import { toQuestion } from "../src/lib/ai/assembly";
import type { GeneratedQuestion, Plan } from "../src/lib/ai/schemas";
import { tablesFor, type PaperRequest } from "../src/lib/papers/types";

export function reviewText(req: PaperRequest, plan: Plan, items: GeneratedQuestion[], checked: boolean) {
  const questions = items.map((item, i) => checked ? toQuestion(req.subject, plan, i, item) : item);
  const lines = [
    req.unit + " · " + req.marks + " marks · " + req.minutes + " minutes",
    "Requested topics · " + req.topics.join(", "), "",
    plan.title, ...plan.instructions, "",
  ];
  for (const cs of plan.caseStudies) {
    lines.push(cs.title, ...cs.body, "");
    for (const t of tablesFor(cs)) lines.push(t.caption, t.columns.join(" | "), ...t.rows.map(r => r.join(" | ")), "");
  }
  for (const [i, q] of questions.entries()) {
    const source = plan.caseStudies[plan.outline[i].caseStudyIndex];
    lines.push("Question " + (i+1) + " · " + (source?.title ?? "Missing source"), q.stem ?? "");
    for (const p of q.parts) lines.push(p.label + " " + p.text + " [" + p.marks + "]");
    lines.push("");
  }
  lines.push("Mark scheme", "");
  for (const [i, q] of questions.entries()) {
    lines.push("Question " + (i+1));
    for (const point of q.markScheme) {
      lines.push(point.label + " · " + point.marks, ...point.guidance);
      for (const band of point.levels ?? []) lines.push([band.level, band.marks, band.descriptor].join(" · "));
    }
    if (q.modelAnswer) lines.push("", "Model answer", q.modelAnswer);
    lines.push("");
  }
  return lines.join("\n");
}
