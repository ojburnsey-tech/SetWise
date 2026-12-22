import type { Technique } from "./types";

export const GCSE_BUSINESS: Technique = {
  balance: { "Unit 1": "AO1 37.5%, AO2 27.5%, AO3 35%", "Unit 2": "AO1 37.5%, AO2 37.5%, AO3 25%" },
  marking: [
    "Most short answers give one mark for a point and one for developing it. Two undeveloped points do not earn the development mark.",
    "Once a figure is wrong, credit later steps that use it correctly.",
  ],
  tips: [
    { marks: "4", commands: "Explain, Describe, Suggest, Compare", note: "If two points are asked for, give each 1 for the point and 1 for its development. If one advantage and one disadvantage are asked for, one side alone earns no more than 2." },
    { marks: "5", commands: "Evaluate, Discuss, Assess", note: "Build the 5 marks as: one side identified, that side developed, the other side identified, the other side developed, then a judgement that follows from them." },
    { marks: "7", commands: "Evaluate, Discuss, Assess", scheme: "levels", note: "The top level needs both sides in detail and a supported judgement. State in the guidance that a one-sided answer with a judgement stays in Level 2." },
    { marks: "6, 8", commands: "Analyse", scheme: "levels", note: "Ask for effects, reasons or factors, not a decision. The top level follows each point through to its result for this business. Do not make a conclusion a requirement." },
    { marks: "6, 8", commands: "Evaluate, Discuss, Assess, Recommend, Justify", scheme: "levels", note: "The top level needs both sides tied to this business and a judgement with a reason. One side alone cannot reach it." },
    { marks: "2-6", commands: "Calculate, Complete", note: "Give marks for the right figures chosen, the method, and the answer with its unit. The answer alone earns full marks if correct." },
    { units: "Unit 2", marks: "2-6", about: /\bratio|profit|financial|cash|break-even|account/i, commands: "Explain, Describe, Analyse, Assess, Compare", note: "A comment on figures needs the change with its size, what it means, a likely reason and what follows. Quoting the table alone earns no more than 1." },
    { marks: "1-4", commands: "Explain, Describe, Give, State, Name, Identify, Suggest", note: "If the question rules something out, such as other than cost, list it in the guidance as earning no marks." },
  ],
};

export const BUSINESS_COMMUNICATION: Technique = {
  balance: { GCSE: "AO1 25%, AO2 50%, AO3 25%" },
  marking: ["Tie marks to the business in the question. A point that fits any business earns the first mark only."],
  tips: [
    { marks: "3", commands: "Define, Explain, Describe, What", note: "Give 2 marks for a full meaning and 1 for an example that fits. If the part names a stakeholder, credit what they want, how the change affects them, and what they may do." },
    { marks: "3, 4", commands: "Analyse, Explain", note: "Credit the method or feature, what it does, and what follows for this business. Each further mark needs a further link." },
    { marks: "8", commands: "Evaluate, Discuss, Assess, Analyse, Recommend", scheme: "levels", note: "Ask for an exact number of points and mark only that number. State in the guidance that a one-sided answer cannot reach Level 3, and that Level 3 needs a judgement if the command is Evaluate." },
    { marks: "2", commands: "Explain, Describe, Give", note: "Give one mark for the point and one for the reason or result." },
  ],
};

export const PROFESSIONAL_SERVICES: Technique = {
  balance: { AS: "AO1 33%, AO2 33%, AO3 33%", A2: "AO1 22%, AO2 39%, AO3 39%" },
  marking: ["The client in the case must matter in every developed point. General theory with no client stays in the lowest level."],
  tips: [
    { marks: "8", commands: "Describe, Explain", note: "Two features or methods share the marks at 4 each: 1 to identify and up to 3 to develop and apply. One alone earns no more than 4." },
    { marks: "12", commands: "Discuss, Analyse, Evaluate, Explain", scheme: "levels", note: "If two methods are named, both must be covered to pass Level 2. The top level shows how each would work for this client and what follows." },
    { marks: "16, 20", commands: "Evaluate, Discuss, Assess, Recommend, Analyse", scheme: "levels", note: "The top level weighs benefits against limits for this client and ends in a justified recommendation. If the question lists aspects, such as social, moral and ethical, name each in the guidance and state that leaving one out rules out the top level." },
    { units: "AS 3", marks: "2, 3", commands: "Calculate, Complete", note: "Print the formula. Credit the figures placed correctly and the answer to the stated accuracy. Carry a pupil's own figure forward." },
    { units: "AS 3", marks: "9, 12", scheme: "levels", note: "Expect the change in each ratio or figure, what it means, a likely cause from the case, and an effect on the client's decision. Restating figures stays in Level 1." },
    { marks: "10", commands: "Discuss, Explain, Analyse, Evaluate", note: "Give two developed points of up to 5 each: the idea, how it works, use of the case, its effect, and a limit." },
  ],
};

export const ECONOMICS: Technique = {
  balance: { AS: "AO1 30%, AO2 30%, AO3 20%, AO4 20%", A2: "AO1 22%, AO2 22%, AO3 28%, AO4 28%" },
  marking: ["Credit a correct, labelled and used diagram as part of the explanation. A diagram with no reference to it in the writing earns little."],
  tips: [
    { marks: "4", commands: "Explain, Distinguish, Describe", note: "Give 2 marks for the theory and 2 for applying it to the source or an example. A difference needs both terms." },
    { marks: "2-5", commands: "Using, With, Calculate, Describe, Identify", note: "On data, give part of the marks for the comparison or trend and part for using the figures: a change, a percentage or a ratio worked out. Copying figures without comparing them earns no more than half." },
    { marks: "2", commands: "Define, Explain, What", note: "Give 1 for a partial meaning and 2 for a complete one." },
    { marks: "6, 9", commands: "Explain, Analyse, Examine", scheme: "levels", note: "The level depends on the chain of cause and effect: each step must follow from the last. No judgement is needed." },
    { marks: "12, 15, 20, 30", commands: "Evaluate, Examine, Discuss", scheme: "levels", note: "The top level weighs the size, likelihood and timing of effects, who gains and loses, and what the result depends on, all through the answer. State in the guidance the highest level open to an answer that covers only one half of a two-part question, or that has no evaluation." },
    { marks: "3-9", about: /demand|supply|elastic|market|externalit|equilib/i, commands: "Explain, Analyse, Using, With", note: "In the guidance describe the diagram expected: axes, curves, the shift, and the old and new equilibrium. Give marks for its use in the explanation." },
  ],
};

export const GCSE_ECONOMICS: Technique = {
  balance: { "Paper 1": "AO1 32%, AO2 33%, AO3 35%", "Paper 2": "AO1 28%, AO2 38%, AO3 35%" },
  tips: [
    { marks: "2", commands: "Define, Explain, What", note: "Give 1 for a partial meaning and 2 for a complete one." },
    { marks: "3, 4", commands: "Describe, Using, Compare", note: "On data, give half of the marks for the trend or comparison and half for accurate figures with units." },
    { marks: "4", commands: "Explain", note: "Give each point 1 for the idea and 1 for its development. If a diagram is asked for, credit the axes, the shift and the new equilibrium." },
    { marks: "6-10", commands: "Explain, Analyse", scheme: "levels", note: "The top level needs each point followed through step by step to an effect on the people named. A list stays in Level 1." },
    { marks: "8-15", commands: "Evaluate, Discuss, Assess", scheme: "levels", note: "The top level needs both sides, use of the source, and a supported judgement. State in the guidance that one side alone cannot reach it." },
  ],
};
