import type { Technique, Tip } from "./types";

const NO_STORY = "Telling the story without answering the question stays in the lowest two levels.";

/** Limits set by what an answer leaves out. The scheme must print them so two markers apply them alike. */
function limits(marks: string, caps: string, extra: Omit<Tip, "note" | "marks"> = {}): Tip {
  return { ...extra, marks, note: `Print these limits as guidance lines: ${caps}.` };
}

export const HISTORY: Technique = {
  marking: [NO_STORY, "Credit exact names, dates and events when they support a point. Never require one judgement."],
  tips: [
    { units: "AS 1", marks: "20", scheme: "levels", note: "Judge usefulness in steps: what the source says for this enquiry, its strengths from its origin, purpose and tone, then its limits, with knowledge of the time throughout. Content alone stays in Level 1. Limits explained with context open Level 4." },
    { units: "AS 1", marks: "30", scheme: "levels", note: "The answer tests the argument in the interpretation, not the historian. The top level uses the interpretation, other views and exact knowledge to support and challenge it, then judges how convincing it is." },
    { units: "AS 1", marks: "10", scheme: "levels", note: "Reward explained reasons or effects with exact detail. The top level links them. A list of facts stays in the lowest two levels." },
    { units: "AS 2", marks: "8", scheme: "levels", note: "Reward two or more explained points with exact detail. Description alone stays in Level 2." },
    { units: "AS 2", marks: "22", scheme: "levels", note: "The top level argues throughout, weighs the factor in the question against others, and reaches a judgement that follows. State in the guidance that an answer on the named factor alone cannot reach it." },
    { units: "A2 1", marks: "40", scheme: "levels", note: "Expect an argument by theme across the whole period, comparing change and continuity between its parts. State in the guidance that an answer on part of the period cannot reach the top level." },
    { units: "A2 2", marks: "15", scheme: "levels", note: "Compare what the sources say and why they agree or differ, using origin, purpose and context. Taking each source separately stays in the lower levels." },
    { units: "A2 2", marks: "20", scheme: "levels", note: "Use the sources and own knowledge to support and to challenge the view. State in the guidance that using only evidence that agrees stops at Level 3." },
    { units: "A2 2", marks: "25", scheme: "levels", note: "The top level weighs differing interpretations with exact evidence and reaches a judgement. Naming historians earns nothing by itself." },
  ],
};

export const GCSE_HISTORY: Technique = {
  balance: { GCSE: "AO1 35%, AO2 35%, AO3 15%, AO4 15%" },
  marking: [NO_STORY],
  tips: [
    { units: "Unit 1", marks: "6", commands: "Describe, Give, Identify", scheme: "levels", note: "If two ways are asked for, the top level gives both, each explained with exact detail. One way alone cannot reach it." },
    { units: "Unit 1", marks: "6", commands: "Explain, How, Why, Analyse", scheme: "levels", note: "If the part asks how something changed, the top level compares before and after with exact detail. One side alone stays in Level 2." },
    { units: "Unit 1", marks: "9", scheme: "levels", note: "The top level explains several causes or effects with exact detail and links them. Description stays in Level 1." },
    { units: "Unit 1", marks: "16", scheme: "levels", note: "Name the factor in the question and expect others. The top level weighs them and reaches a judgement. An answer on the named factor alone cannot reach it." },
    { units: "Unit 2", marks: "4", commands: "Study, Using, Explain, What, How, Give", scheme: "levels", note: "If the part rests on a source, credit only what can be drawn from it. If it asks how two views differ, the top level gives two differences with evidence from both." },
    { units: "Unit 1", marks: "5", scheme: "levels", note: "On usefulness the top level uses content together with origin, date or purpose. Content alone stays in Level 1 or 2." },
    { units: "Unit 1", marks: "8", scheme: "levels", note: "On how convincing a view is, the top level tests it against knowledge and other evidence, then judges. Agreeing with it by repeating it stays in Level 1." },
    { units: "Unit 2", marks: "8", scheme: "levels", note: "The top level uses the source, its origin and purpose, and knowledge of the time to judge. Content alone stays in Level 1." },
    { units: "Unit 2", marks: "22", scheme: "levels", note: "Give short bullet guidelines in the question. The top level covers the whole period named, adds knowledge beyond the guidelines, and reaches a judgement. Using only the guidelines stops at Level 3." },
  ],
};

export const GEOGRAPHY: Technique = {
  balance: { "AS 1": "AO1 40%, AO2 40%, AO3 20%", "AS 2": "AO1 40%, AO2 40%, AO3 20%", "A2 3": "AO2 40%, AO3 60%" },
  marking: ["Credit exact place detail: names, figures and dates. An answer that would fit anywhere is generic."],
  tips: [
    { units: "AS 1, AS 2", marks: "15", scheme: "levels", note: "The top level needs exact, located case study detail and a direct answer to the command. State in the guidance that a generic answer cannot reach Level 3, and that Evaluate or Discuss with no evaluation stays in the lower levels." },
    { units: "A2 1, A2 2", marks: "18", scheme: "levels", note: "The top level argues with located detail throughout and reaches a judgement. State in the guidance that leaving out any element named in the question stops at Level 2." },
    { units: "A2 1, A2 2", marks: "8, 9", scheme: "levels", note: "Name each element of the question in the guidance and state that leaving one out stops at Level 2. Reward process terms used in the right order." },
    { units: "A2 3", marks: "18", scheme: "levels", note: "The role must shape the decision. The top level gives a clear choice, evidence from several parts of the resources, and answers to the main objections. With no counterargument it cannot be reached." },
    { units: "A2 3", marks: "6-10", scheme: "levels", note: "Every point draws on the resources. Copying them without selecting or explaining stays in Level 1." },
    { units: "AS 1, AS 2, AS 3", marks: "6-8", scheme: "levels", note: "If the part says to use a resource, state in the guidance that an answer with no figures from it cannot reach the top level. Explanation needs the process, not only the pattern." },
    { units: "AS 3", marks: "2-5", commands: "Calculate, Complete", note: "Give marks for each stage of the working and one for what the result means. For a rank correlation give the ranks, the differences, the sum and the substitution separately." },
    { units: "AS 1, AS 2, AS 3", marks: "3, 4", commands: "Describe, Explain, Outline, Distinguish", note: "Credit a statement, what follows from it, and further detail. On data credit the overall pattern, figures, and an exception." },
  ],
};

export const GCSE_GEOGRAPHY: Technique = {
  balance: { "Unit 1": "AO1 40%, AO2 40%, AO3 20%", "Unit 2": "AO1 40%, AO2 40%, AO3 20%", "Unit 3": "AO1 15%, AO2 40%, AO3 45%" },
  marking: ["Case study answers need a named place and facts or figures that belong to it."],
  tips: [
    { units: "Unit 1, Unit 2", marks: "5-7", commands: "Describe, Explain, Evaluate, Discuss, Assess, With, Analyse", scheme: "levels", note: "If a place is asked for, state in the guidance that no named place, or the wrong kind, stops at Level 1. State that one method, one effect or one side stops at Level 2 when more is asked for. If the question says sustainable, that must be judged. Evaluate needs a clear judgement for full marks." },
    { units: "Unit 1, Unit 2", marks: "4", commands: "Describe, Explain, Suggest", scheme: "levels", note: "Place answers by depth: a basic statement, a limited explanation, then a full explanation that covers everything asked. If a place is named in the question, leaving it out stops at Level 1." },
    { marks: "3", commands: "Describe, Explain, Suggest", note: "Credit a statement, its consequence and a further detail or figure, one mark each." },
    { marks: "2, 3", commands: "Compare, Describe, Using, Identify", note: "On data credit the overall trend, a figure with its unit, and an exception. A list of figures with no trend earns no more than 1." },
    { units: "Unit 3", marks: "5, 6, 8", scheme: "levels", note: "The answer is about the pupil's own fieldwork, so credit figures and methods that fit any suitable study. The top level links results to the aim and judges how far they can be trusted. For a graph credit the right type, labels, scale and accuracy." },
  ],
};

export const POLITICS: Technique = {
  balance: { AS: "AO1 53%, AO2 28%, AO3 19%", "A2 1": "AO1 46%, AO2 35%, AO3 19%", "A2 2": "AO1 39%, AO2 38%, AO3 23%" },
  marking: ["Evidence means a real, accurate example. If a question says to use the source, an answer without it is limited, and so is one that uses nothing else when own knowledge is asked for."],
  tips: [
    limits("6", "no reference to the source, 4 at most", { units: "AS 1" }),
    limits("15", "no reference to a source the question names, 9 at most; no supporting evidence, 12 at most", { units: "AS 1" }),
    limits("25", "no supporting evidence, 15 at most; one side only, 20 at most", { units: "AS 1" }),
    limits("10", "no example, 8 at most", { units: "AS 2" }),
    limits("15", "no supporting evidence, or only one point, 9 at most", { units: "AS 2" }),
    limits("26", "no supporting evidence, 16 at most; one side only, 21 at most", { units: "AS 2" }),
    limits("5", "no example, 4 at most", { units: "A2 1" }),
    limits("10", "no reference to a source the question names, 6 at most; no example, 8 at most. If differences are asked for, one difference only, 5 at most", { units: "A2 1" }),
    limits("15", "no supporting evidence, or only one of the two ways asked for, 9 at most", { units: "A2 1" }),
    limits("30", "no supporting evidence, or no use of a source the question names, 18 at most; one side only, 24 at most", { units: "A2 1" }),
    limits("10", "only one feature, 5 at most; no use of the source or no example, 8 at most", { units: "A2 2" }),
    limits("20", "no use of the source, no supporting evidence, or no second reason, 12 at most", { units: "A2 2" }),
    limits("35", "no supporting evidence, 21 at most; one side only, 28 at most", { units: "A2 2" }),
  ],
};

export const GCSE_POLITICS: Technique = {
  balance: { GCSE: "AO1 32%, AO2 33%, AO3 35%" },
  tips: [
    limits("5, 6, 8", "if the question names a source, no use of it stops at Level 2", { commands: "Explain, Using, Analyse, Describe, Discuss, Assess, Evaluate" }),
    { marks: "10", scheme: "levels", note: "Pupils may argue one side here. The top level gives several developed reasons with examples and answers the other view." },
    { marks: "16", scheme: "levels", note: "The top level argues both sides with examples and reaches a supported judgement. Print this limit in the guidance: one side only, 8 at most." },
    { marks: "2, 4", commands: "Explain, Describe, Give", note: "Give one mark for each point and one for developing it with a reason or example." },
  ],
};

export const RELIGIOUS_STUDIES: Technique = {
  marking: ["Knowledge and evaluation are marked in separate parts. Do not credit evaluation in a part that tests only AO1, or description in a part that tests only AO2."],
  tips: [
    { units: "AS", marks: "25", commands: "Explain, Outline, Give, Examine", scheme: "levels", note: "Mark only knowledge and understanding (AO1). The top level is wide, accurate and backed by textual or historical evidence. No judgement is needed." },
    { units: "AS", marks: "25", commands: "Comment, Discuss, Evaluate, Assess, Critically, With, Analyse", scheme: "levels", note: "Mark only analysis and evaluation (AO2). If other aspects of human experience are asked for, print this limit in the guidance: leaving them out, 10 at most. The top level weighs differing views and judges." },
    { units: "A2", marks: "20", commands: "Explain, Outline, Give, Examine, With", note: "This part is synoptic and marks only AO1. If the question asks for links with another area of study, print this limit in the guidance: leaving it out, 12 at most." },
    { units: "A2", marks: "30", scheme: "levels", note: "Mark only AO2. If other aspects of human experience are asked for, print this limit in the guidance: leaving them out, 12 at most. The top level sustains an argument, uses scholars' views accurately, and reaches a judgement." },
  ],
};

export const GCSE_RELIGIOUS_STUDIES: Technique = {
  balance: { GCSE: "AO1 50%, AO2 50%" },
  tips: [
    { marks: "5", commands: "Explain, Describe, Outline, Discuss", scheme: "levels", note: "Mark only knowledge (AO1). Level 1 is one simple point. Level 2 is two points, or one developed. Level 3 is two or three developed points in good order, with teaching or scripture where it fits." },
    { marks: "10", scheme: "levels", note: "Mark only evaluation (AO2) of a quoted opinion written for this paper. Rise from one simple reason to a well-argued answer that considers another view. Print these limits in the guidance: one side only, 6 at most; no reference to religion, the top level is closed." },
    { marks: "1", note: "Accept a word or short phrase. Accept other correct wording." },
  ],
};

export const LIFE_AND_WORK: Technique = {
  balance: { GCSE: "AO1 33%, AO2 40%, AO3 27%" },
  marking: ["Check who the question is about. An effect on the employer earns nothing when the employee is named. Physical, emotional, social and economic effects are different answers."],
  tips: [
    { marks: "2, 4", commands: "Describe, Explain, Suggest, Discuss", note: "Give a basic statement 1 mark and an accurate, developed answer 2. For [4], two points share the marks, so two bare points earn 2." },
    { marks: "6", commands: "Analyse, Using", scheme: "levels", note: "The top level analyses at least two points from the source and adds something it does not say. One point stops at Level 1. Copying is not analysis." },
    { marks: "6", commands: "Discuss, Explain, Assess, Describe", scheme: "levels", note: "The top level discusses at least two points in full: the point, a reason, an example and a result. One point stops at Level 1." },
    { marks: "10", scheme: "levels", note: "The top level covers at least two points in detail, with limits as well as benefits, and a conclusion that makes a choice. Print this limit in the guidance: no conclusion, 4 at most." },
  ],
};
