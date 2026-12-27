import { definition } from "@/lib/curriculum/catalogue";
import { caseStudyFor, type PaperRequest } from "@/lib/papers/types";
import { checkedDemo, demoPlan } from "./demo";
import { generalDemoPlan, generalDemoQuestion } from "./general/demo";
import { planIssues, QualityError, questionIssues, type Original } from "./quality";
import { onlyVersion, testedPlan, testedQuestion, testedReplacement, testedVersionB } from "./samples/pick";
import type { Plan } from "./schemas";
import { WriterError } from "./writer-error";

function parallelPlan(original: Original): Plan {
  const { content, options } = original;
  return {
    title: content.title + " · Version B",
    instructions: [...content.instructions],
    caseStudies: content.caseStudies.map((cs, i) => options.newBusiness ? {
      title: "Example " + (i + 1) + " · " + (cs.title.startsWith("Example ") ? "Alternative source" : "Second source"),
      body: ["Demo material for a different context. Check the source before classroom use."],
      tables: [],
    } : cs),
    outline: content.questions.map(q => ({
      number: q.number, caseStudyIndex: caseStudyFor(content, q),
      parts: q.parts.map(p => ({
        label: p.label, marks: p.marks, topic: p.topic ?? q.topic, commandWord: p.commandWord ?? q.commandWord,
        focus: "New example for " + q.number + p.label + " on " + (p.topic ?? q.topic),
      })),
    })),
  };
}

export function samplePlan(req: PaperRequest, original?: Original) {
  const tested = original ? testedVersionB(req, original) : testedPlan(req);
  if (tested && !planIssues(req, tested, original).length) return tested;
  if (original && !definition(req.subject) && onlyVersion(req, original.content.caseStudies)) throw new WriterError("sample");
  const plan = definition(req.subject)
    ? original ? parallelPlan(original) : generalDemoPlan(req)
    : demoPlan(req, original ? 7 : 0, original);
  if (planIssues(req, plan, original).length) throw new QualityError();
  return plan;
}

export function sampleQuestion(req: PaperRequest, plan: Plan, index: number, avoid: string[], way = "") {
  const hints: Record<string, string> = {
    easier: " Begin with one familiar example.",
    harder: " Choose a less familiar example and connect two ideas.",
    different: " Consider another example.",
    same: " Use a fresh example.",
  };
  const fresh = way === "same" || way === "different" || (way && !definition(req.subject));
  const tested = fresh ? testedReplacement(req, plan, index, avoid) : way ? null : testedQuestion(req, plan, index, avoid);
  if (tested && !questionIssues(req, plan, index, tested, avoid).length) return tested;
  if (way && !definition(req.subject) && onlyVersion(req, plan.caseStudies)) throw new WriterError("sample");
  if (!definition(req.subject)) return checkedDemo(req, plan, index, avoid, way);
  const draft = generalDemoQuestion(req, plan, index, avoid);
  const hint = hints[way] ?? "";
  if (hint) draft.parts = draft.parts.map(p => ({ ...p, text: p.text + hint }));
  if (questionIssues(req, plan, index, draft, avoid).length) throw new QualityError();
  return draft;
}
