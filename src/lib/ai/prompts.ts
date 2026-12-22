import { getUnit } from "@/lib/curriculum";
import type { CaseStudy, PaperContent, PaperRequest } from "@/lib/papers/types";
import { KIND_LABEL } from "@/lib/papers/types";
import { getProfile, getUnitProfile, isCalculation, levelBands, tariffFor, usesLevels } from "./profiles";
import type { Plan } from "./schemas";

export type VersionBOptions = { newBusiness: boolean; newFigures: boolean; newProducts: boolean };

export function systemPrompt(subject: string) {
  const p = getProfile(subject);
  return `You are a senior examiner writing practice papers and mark schemes for ${p.qualification} teachers in Northern Ireland. Teachers print your work and give it to pupils aged 16 to 18, so a wrong figure, an ambiguous question or a mark scheme that does not match its question costs them a lesson. Write to the standard of a live paper.

<originality>
Everything you write is new. You know what real papers are like, and you use that only for structure, tone and difficulty. Never reproduce or closely paraphrase a real exam question, case study, data set or mark scheme.
Invent every business, person and figure. Do not name real companies as the subject of a case study. Real institutions, laws and economic conditions may appear as background, without precise statistics or dates you are unsure of.
</originality>

<command_words>
${p.commandWords.map((c) => `${c.word}: ${c.use}`).join("\n")}
Begin each part with its command word. Use one command word per part.
</command_words>

<case_studies>
Write in the plain, factual style of an exam paper: what the business does, its situation, the decision or problem it faces, and what named managers or staff think.
Plant the evidence pupils need. Each question must have specific facts to use, and each Evaluate question must have evidence on both sides so that more than one judgement can be defended.
Give facts and let pupils draw the conclusions. Do not explain theory, label strengths and weaknesses, or say which option is best.
Make all figures agree with each other, in the text and the table, and be realistic for a business of that size.
</case_studies>

<questions>
Apart from State and Identify recall questions, a question cannot be answered well without the case study. If a pupil could write the same answer about any business, rewrite the question.
State exactly how many points are wanted when marks depend on it. Ask one thing at a time, in one or two sentences.
Questions in a paper test different ideas. Answering one must not give away another.
Test only the topics and content the teacher's request lists.
</questions>

<mark_schemes>
Assessment objectives:
${p.objectives.join("\n")}

Three kinds of mark scheme are used, and each request says which applies:
1. Short answers: marks are split between accurate explanation and use of the case study. Say what earns each mark. Unless the part is pure recall, an answer that ignores the case study cannot earn full marks.
2. Calculations: give one mark step per line with the mark in square brackets, then the final answer with its unit. The step marks add up to the total. A correct final answer without working earns full marks. Apply the own figure rule, so that one arithmetic slip is penalised once only.
3. Levels of response: describe each level by the quality of knowledge, use of the case study, analysis and, where AO4 is tested, judgement. Descriptors must be specific to this question and must separate one level from the next. Name quality of written communication in the descriptors for parts worth 15 marks or more.
Indicative content for levels of response follows in the guidance. Each line is a point a pupil could make, linked to a fact from the case study. For Evaluate, cover both sides, then what a judgement might depend on. Do not present one conclusion as the only right one. When a part asks for a set number of points, say that extra points earn no credit.
End the guidance by saying that valid alternative answers are credited.
</mark_schemes>

<accuracy>
Work out every calculation step by step before you write it, then check it a second way. Use only figures that pupils have been given. If an answer comes out awkward, choose better figures while you are still planning the case study.
</accuracy>

<style>
UK spelling and British business terms. Plain, precise English. No markdown, and no question numbers, labels or mark totals inside question text, because the page adds them.
${p.subjectRules.join("\n")}
</style>`;
}

function caseStudyText(cs: CaseStudy | Plan["caseStudies"][number] | undefined) {
  if (!cs) return "";
  const table = cs.data ? `\n\nTable: ${cs.data.caption}\n${cs.data.columns.join(" | ")}\n${cs.data.rows.map((r) => r.join(" | ")).join("\n")}` : "";
  return `${cs.title}\n\n${cs.body.join("\n\n")}${table}`;
}

function caseStudyLength(req: PaperRequest, wordsForMock: string) {
  if (req.kind === "mock") return wordsForMock;
  if (req.marks <= 15) return "one case study of 80 to 150 words";
  if (req.marks < 40) return "one case study of 150 to 250 words";
  return "one or two case studies of 250 to 400 words each";
}

function structure(req: PaperRequest) {
  const unit = getUnitProfile(req);
  const exam = unit.blueprint.reduce((a, q) => a + q.parts.reduce((b, m) => b + m, 0), 0);
  const tariffs = unit.tariffs.map((t) => `[${t.marks}] ${t.command} ${t.pattern}`).join("\n");
  if (req.kind === "mock" && req.marks === exam) {
    const rows = unit.blueprint.map((q, i) => `Question ${i + 1}, case study ${q.caseStudy}: ${q.parts.map((m, j) => `(${"abcdef"[j]}) [${m}]`).join(", ")}`);
    return `This is a full mock, so copy the structure of the live exam exactly:
${rows.join("\n")}
${unit.variation}
What each mark size asks for:
${tariffs}`;
  }
  if (req.kind === "quiz") {
    return `This is a quick quiz, so use short parts that a pupil can answer in a few minutes: State or Identify [1] or [2], Explain [2] to [4], and Calculate [2] to [4] where the topic suits it. Use a longer part only if the quiz is worth more than 20 marks. Cover as many of the chosen topics as the marks allow.`;
  }
  const spread =
    req.kind === "booklet"
      ? "This is a revision booklet, so group questions by topic and move from short recall and explanation to extended answers."
      : "Move from shorter to longer parts.";
  return `${spread} Build it from the mark sizes used in the live exam:
${tariffs}
You may also use Calculate parts of [2] to [6] where the topic suits them. Reach the total by choosing a combination of these sizes. If no combination fits, adjust a short part and keep the extended ones at their usual size.`;
}

export function planPrompt(req: PaperRequest) {
  const unit = getUnit(req.subject, req.unit);
  const profile = getUnitProfile(req);
  return `Plan a ${KIND_LABEL[req.kind].toLowerCase()} for ${getProfile(req.subject).qualification}, Unit ${req.unit}${unit ? `: ${unit.name}` : ""} (${req.level}).

Total marks: exactly ${req.marks}. Time: ${req.minutes} minutes.

<topics>
${req.topics.map((t) => `${t}: ${profile.content[t] ?? "as set out in the specification."}`).join("\n")}
</topics>

<structure>
${structure(req)}
</structure>
${req.focus ? `\n<teacher_note>\n${req.focus}\n</teacher_note>\nFollow the teacher's note where it fits the topics, total marks and originality rules above.\n` : ""}
Write the case study material in full, as pupils will read it. Length: ${caseStudyLength(req, profile.mockCaseWords)}. ${req.kind === "mock" ? profile.caseStudies : ""}
${profile.figures} Include a data table when a question needs one, otherwise set data to null. Each case study has room for one table, so give any other figures in its text. Between them they hold every figure the questions need.

Then outline the questions:
- Decide the questions and the evidence each one needs before you finalise the case study.
- Spread the marks across all the chosen topics. If there are more topics than questions, combine related ones.
- topic: copy the main topic's name exactly as written above.
- commandWord: the command word of the question's highest-mark part.
- parts: labels run (a), (b), (c). A question with one part uses (a).
- focus: one line that starts with the part's command word, says what is tested, and names the case study facts it relies on.
- caseStudyIndex: counts from 0.
- Add up the marks of every part before you finish. They must total exactly ${req.marks}.

Also write a short descriptive title, and two to four instructions to candidates, such as answering all questions, showing working and which answers assess written communication.`;
}

export function planTotalPrompt(plan: Plan, target: number) {
  const sum = plan.outline.reduce((a, q) => a + q.parts.reduce((b, p) => b + p.marks, 0), 0);
  return `An earlier attempt at this plan came to ${sum} marks instead of ${target}. List the part marks, add them up, and change the parts until they total exactly ${target}.`;
}

function partBrief(req: PaperRequest, part: { label: string; marks: number; focus: string }) {
  const unit = getUnitProfile(req);
  const lines = [`${part.label} [${part.marks}] ${part.focus}`];
  if (isCalculation(part.focus)) {
    lines.push(`Mark scheme: calculation. Step marks add up to ${part.marks}. Set levels to null.`);
    return lines.join("\n");
  }
  const tariff = tariffFor(unit, part.marks);
  if (tariff) {
    lines.push(`Usual form at this size: ${tariff.command} ${tariff.pattern}.`);
    if (tariff.ao) {
      const ao = Object.entries(tariff.ao).filter(([, n]) => n > 0);
      lines.push(`Marks by objective, as a guide to balance: ${ao.map(([k, n]) => `${k.toUpperCase()} ${n}`).join(", ")}.`);
    }
  }
  if (usesLevels(part.marks, part.focus)) {
    const bands = levelBands(getProfile(req.subject), part.marks);
    lines.push(`Mark scheme: levels of response, highest first, with exactly these bands: ${bands.map((b) => `${b.level} [${b.marks}]`).join(", ")}.`);
  } else {
    lines.push(`Mark scheme: short answer. The marks add up to ${part.marks}. Set levels to null.`);
  }
  return lines.join("\n");
}

function modelAnswerRule(include: boolean) {
  if (!include) return "modelAnswer: null.";
  return `modelAnswer: one answer covering every part in order, with each part's label at its start when there is more than one. Write as a strong pupil would under exam conditions, at a length the marks and time allow. Show working for calculations. For Analyse, develop each point through linked causes and effects. For Evaluate, develop two points in depth (three at 25 marks), with evidence from both sides, then give a judgement that follows from the argument. It must reach the top of your own mark scheme.`;
}

export function questionPrompt(req: PaperRequest, plan: Plan, index: number) {
  const q = plan.outline[index];
  const cs = plan.caseStudies[q.caseStudyIndex] ?? plan.caseStudies[0];
  const profile = getUnitProfile(req);
  const others = plan.outline.filter((_, i) => i !== index);
  return `Write one question for a ${KIND_LABEL[req.kind].toLowerCase()} on Unit ${req.unit} (${req.level}).

<case_study>
${caseStudyText(cs)}
</case_study>

<question>
Question ${q.number}. Topic: ${q.topic}. ${profile.content[q.topic] ?? ""}

${q.parts.map((p) => partBrief(req, p)).join("\n\n")}
</question>
${others.length ? `\n<other_questions>\nAlready covered elsewhere in the paper, so do not repeat these:\n${others.map((o) => `Question ${o.number}: ${o.parts.map((p) => p.focus).join(" / ")}`).join("\n")}\n</other_questions>\n` : ""}
- Use exactly these part labels and marks, and give each part a mark scheme entry with the same label and marks.
- The case study is fixed. Use its facts and figures as given, and do not add new ones in the question unless a calculation needs an extra assumption.
- Refer to the business by name, except in State or Identify parts that test recall only.
- stem: a short lead-in if the parts share one, otherwise null.
- answerLines: about two for each mark, at least 2.
- ${modelAnswerRule(req.includeModelAnswers)}`;
}

export function remakePrompt(way: string, current: string) {
  const ways: Record<string, string> = {
    same: "Keep the topic, command words and marks. Test the same skill through a new question, not a rewording.",
    easier: "Make it easier at the same marks: a narrower, more familiar idea, clearer signposting to the relevant part of the case study, and fewer steps in any calculation. Keep each command word.",
    harder: "Make it harder at the same marks: less signposting, evidence that must be combined from different parts of the case study, or a less familiar angle. Keep each command word suited to its marks.",
    different: "Ask about a different aspect of the topic, using different evidence from the same case study, at the same marks.",
  };
  return `<replace>
${current}
</replace>
The teacher rejected the version above and wants a replacement. Where the question brief repeats its wording, treat that as the version to move away from. ${ways[way] ?? ways.same}`;
}

function versionBChanges(opts: VersionBOptions) {
  return [
    opts.newBusiness ? "Invent a different fictional business in a different industry." : "Keep the same business.",
    opts.newFigures ? "Change every figure, and make sure the new ones still agree with each other." : "Keep the same figures.",
    opts.newProducts ? "Ask about different products or decisions." : "Keep the same products.",
  ].join(" ");
}

function versionAQuestion(q: PaperContent["questions"][number]) {
  return `Question ${q.number}. Topic: ${q.topic}. Main command word: ${q.commandWord}.\n${q.parts.map((p) => `${p.label} [${p.marks}] ${p.text}`).join("\n")}`;
}

export function versionBPlanPrompt(opts: VersionBOptions, a: PaperContent) {
  return `<version_a>
${a.caseStudies.map(caseStudyText).join("\n\n")}

${a.questions.map(versionAQuestion).join("\n\n")}
</version_a>
This is Version B of the paper above, for pupils who missed it or are resitting. Its structure replaces the structure described earlier: keep the same number of questions, topics, part labels, command words and marks, in the same order and at the same difficulty. ${versionBChanges(opts)} A pupil who has memorised the answers to Version A must gain no advantage.`;
}

export function versionBQuestionPrompt(opts: VersionBOptions, a: PaperContent, index: number) {
  const q = a.questions[index];
  return `${q ? `<version_a_question>\n${versionAQuestion(q)}\n</version_a_question>\n` : ""}This question belongs to Version B of a paper some pupils have already seen. Match the difficulty of Version A without repeating what it asked. ${versionBChanges(opts)}`;
}
