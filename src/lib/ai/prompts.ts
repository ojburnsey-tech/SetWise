import { getUnit } from "@/lib/curriculum";
import type { PaperRequest } from "@/lib/papers/types";
import { KIND_LABEL } from "@/lib/papers/types";
import type { Plan } from "./schemas";

export const SYSTEM = `You are a senior examiner who writes assessment material for CCEA GCE Business Studies teachers in Northern Ireland.

You write ORIGINAL questions in the style of CCEA papers. Follow every rule:

1. Never copy, closely paraphrase or recreate a real CCEA past paper question, case study, business or data set. Invent fictional businesses, people and figures. Do not use real company names.
2. Match CCEA conventions: unseen case studies set in Northern Ireland or the wider UK, numbered questions with lettered parts, marks in square brackets, and CCEA command words (State, Identify, Describe, Explain, Calculate, Analyse, Discuss, Evaluate).
3. Marks must fit the command word. State or Identify: 1 to 2 marks. Explain or Describe: 3 to 6 marks. Calculate: 3 to 6 marks with all data given in the case study. Analyse: 6 to 9 marks. Discuss or Evaluate: 10 to 20 marks.
4. Extended answers (8 marks or more) use a levels-based mark scheme that credits knowledge (AO1), application to the case (AO2), analysis (AO3) and evaluation with a justified judgement (AO4). Give three or four levels with mark bands and clear descriptors, then indicative content.
5. Shorter answers use a points-based mark scheme listing creditworthy points and how marks are awarded.
6. Every calculation must be correct. Show the working and the final answer in the mark scheme, including units such as £ or %.
7. Use UK spelling and British business terms. Keep wording precise and unambiguous for a 16 to 18 year old.
8. Only test the topics the teacher chose. Stay within the specification unit given.`;

export function planPrompt(req: PaperRequest) {
  const unit = getUnit(req.subject, req.unit);
  return `Plan a ${KIND_LABEL[req.kind].toLowerCase()} for CCEA GCE Business Studies, Unit ${req.unit}${unit ? `: ${unit.name}` : ""} (${req.level}).

Total marks: exactly ${req.marks}. Time: ${req.minutes} minutes.
Topics to test, and only these: ${req.topics.join("; ")}.
${unit ? `The real exam for this unit: ${unit.format}` : ""}
${req.focus ? `Teacher's note: ${req.focus}` : ""}

Write the case study material now, in full, as the pupils will read it. ${req.marks >= 40 ? "Use one or two case studies of 250 to 400 words each." : "Use one short case study of 150 to 250 words."} Include a small data table when a question needs figures to calculate from.

Then give an outline of the questions. The marks of all parts across all questions must add up to exactly ${req.marks}. Number questions from 1. Each part has a label such as (a), (b), (c). Give each part a one-line focus describing what it tests. Set caseStudyIndex to the zero-based index of the case study each question uses.

Also give the paper a short descriptive title and two to four instructions to candidates in CCEA style.`;
}

export function questionPrompt(req: PaperRequest, plan: Plan, index: number) {
  const q = plan.outline[index];
  const cs = plan.caseStudies[q.caseStudyIndex] ?? plan.caseStudies[0];
  return `Here is the case study the pupils have:

TITLE: ${cs?.title ?? ""}
${(cs?.body ?? []).join("\n\n")}
${cs?.data ? `\nDATA: ${cs.data.caption}\n${cs.data.columns.join(" | ")}\n${cs.data.rows.map((r) => r.join(" | ")).join("\n")}` : ""}

Write question ${q.number} in full. Topic: ${q.topic}. Main command word: ${q.commandWord}.
Parts, with the exact marks to use:
${q.parts.map((p) => `${p.label} [${p.marks}] — ${p.focus}`).join("\n")}

Rules for this question:
- Use exactly these part labels and marks.
- Refer to the business in the case study by name so answers must apply to it.
- answerLines: about two lines per mark, at least 2.
- Write a mark scheme entry for every part, with the same label and marks.
- ${req.includeModelAnswers ? "Write a model answer that would earn full marks, as a strong pupil would write it." : "Set modelAnswer to null."}
- stem: a short lead-in sentence if the parts share one, otherwise null.`;
}

export function remakePrompt(way: string, current: string) {
  const ways: Record<string, string> = {
    same: "Keep the same topic, command word and marks, but write new wording.",
    easier: "Make it easier: fewer steps and a clearer prompt, same marks.",
    harder: "Make it harder: add an evaluation step or a more demanding command word, same marks.",
    different: "Ask about a different aspect of the same case study and topic, same marks.",
  };
  return `${ways[way] ?? ways.same}\n\nThe current version, which you must replace:\n${current}`;
}

export function versionBPrompt(opts: { newBusiness: boolean; newFigures: boolean; newProducts: boolean }) {
  const changes = [
    opts.newBusiness ? "invent a different fictional business in a different industry" : "keep the same business",
    opts.newFigures ? "change every figure in the data" : "keep the same figures",
    opts.newProducts ? "ask about different products or decisions" : "keep the same products",
  ];
  return `This is a Version B of an existing paper for pupils who missed it or are resitting. Keep the same topics, question types, command words and marks in the same order, but ${changes.join(", ")}. No question may be answerable by copying an answer to Version A.`;
}
