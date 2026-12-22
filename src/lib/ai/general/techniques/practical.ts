import type { Technique, Tip } from "./types";

const WHO = "Check who the question is about. A true point about someone else earns nothing.";
const POINT_REASON: Tip = { marks: "2", commands: "Explain, Describe, Suggest, Give, Outline", note: "Give 1 mark for a basic point and 1 for the reason or detail that completes it. Good, healthy, safe or easy with no reason earns nothing." };

export const AGRICULTURE: Technique = {
  balance: { GCSE: "AO1 30%, AO2 43%, AO3 27%" },
  tips: [
    { marks: "9", scheme: "levels", note: "List at least nine creditworthy points under each bullet or aspect named. Level 3 needs about seven correct points with every aspect covered to the number asked for, Level 2 about four, Level 1 a few general ones. Print this in the guidance." },
    { marks: "2-5", commands: "Explain, Describe, Discuss, Compare", note: "Give each point 1 mark and its effect on the crop, animal, soil or farm business 1 mark." },
    { marks: "1-5", commands: "Calculate, Complete", note: "Give marks for the figures chosen, the method, and the answer with its unit. Carry errors forward." },
  ],
};

export const CONSTRUCTION: Technique = {
  balance: { GCSE: "AO1 30%, AO2 50%, AO3 20%" },
  marking: ["Trade terms are needed. Builder, metal or joined houses earns nothing where bricklayer, steel frame or terraced is meant."],
  tips: [
    { marks: "10", commands: "Evaluate, Discuss, Analyse, Compare, Explain", scheme: "levels", note: "Four of the 10 marks are for written communication, so show it in each level. The top level needs developed advantages and disadvantages and a judgement on when the method is best. If a list of terms is given, tie the levels to how many are evaluated: two for Level 1, three for Level 2, four for Level 3." },
    { marks: "8", commands: "Complete, Calculate, Draw, Label, Describe, Explain", note: "Split the marks by job, such as 1 for each size, quantity or cost, with follow-through. For four named items give each 1 for the point and 1 for its development." },
    { marks: "4, 6", commands: "Describe, Explain, Evaluate, Outline", note: "Give 2 marks for each developed point: what is done or used, then what it achieves." },
    { units: "Unit 2", marks: "7, 12", scheme: "points", note: "Give one mark for each correct entry, drawn part or label. Follow a pupil's own figure through every later column so one slip costs one mark." },
    { marks: "3", commands: "Describe, Explain, Calculate", note: "Give a separate mark for each fact, or for the formula, the substitution and the answer with its unit." },
  ],
};

export const ENGINEERING: Technique = {
  balance: { GCSE: "AO1 30%, AO2 40%, AO3 30%" },
  marking: ["Name exact properties, such as tensile strength, malleability or electrical insulation. Strong, light or cheap alone earns nothing. A right answer next to a wrong one earns nothing where one is asked for."],
  tips: [
    { marks: "10", scheme: "levels", note: "Name each side of the question in the guidance, such as workforce and efficiency. The top level covers every side with drawbacks as well as benefits, links them to the product, and ends in a judgement." },
    { marks: "4", commands: "Draw, Sketch, Label", note: "For a sketch of a process give marks for the correct main parts, labels, notes on what happens at each stage, and a view that would work. Labels alone earn no more than 2." },
    { marks: "2-4", commands: "Calculate", note: "Give marks for the formula, the substitution in matching units, and the answer with its unit." },
    { marks: "2-4", commands: "Explain, Describe, Justify, Discuss", note: "Give each point 1 mark and its reason, tied to the product, 1 mark." },
  ],
};

export const MOTOR_VEHICLE: Technique = {
  balance: { "Unit 1": "AO1 80%, AO2 20%" },
  tips: [
    { marks: "10", scheme: "levels", note: "Name two headings in the question. The top level covers both in detail with reasons. Print this limit in the guidance: one heading only stays in Level 1." },
    { marks: "1", note: "Use exact Highway Code or technical terms. Two answers that mean the same count once." },
    { marks: "2-4", commands: "Explain, Describe, Give, State, List, Suggest, Discuss", note: "Give one mark for each different point. If the command is Explain, a mark needs the reason as well as the fact." },
    { marks: "2-4", commands: "Calculate, Complete", note: "Show each stage with its own mark, then the answer with its unit. Carry errors forward." },
  ],
};

export const TECHNOLOGY: Technique = {
  balance: { "AS 1": "AO1 about 73%, AO2 about 27%", "A2 1": "AO1 about 73%, AO2 about 27%" },
  marking: ["Name exact materials, properties and processes. Strong, cheap or plastic alone earns nothing."],
  tips: [
    { units: "AS 1 Paper 1", marks: "8", note: "If two aspects are named, such as ergonomics and safety, look for four different features of each: named, how it works, how it helps this user. The same feature cannot count twice. Print this in the guidance." },
    { units: "A2 1", marks: "9", scheme: "levels", note: "Name three parts in the question and give each a third of the level: what it is, how it works, a real example, and the benefit. Print in the guidance that leaving a part out rules out the top level." },
    { units: "A2 1", marks: "10", commands: "Draw, Sketch, With, Describe, Complete, Outline", note: "Turn the specification into a list and give marks against each requirement. An emergency stop must be tested inside every loop. For a mechanism or pneumatic circuit credit each stage, including the reset." },
    { marks: "4-6", commands: "Draw, Sketch, With, Outline, Suggest", note: "Give design marks against each stated requirement: sizes that fit, the fixing drawn, a named material and process with a reason, and movement shown. Artistic quality earns little." },
    { marks: "2-5", commands: "Calculate", note: "Give marks for the formula, the substitution in base units, and the answer with its unit." },
    { marks: "2-4", commands: "Explain, Outline, Describe, Compare", note: "Each developed reason earns 2, tied to the product named. A comparison needs both sides. If an example is asked for, it has its own mark." },
  ],
};

export const GCSE_TECHNOLOGY: Technique = {
  balance: { GCSE: "AO1 30%, AO2 40%, AO3 30%" },
  marking: ["Plastic, wood or metal alone is too vague. Expect a named material, such as acrylic, pine or mild steel."],
  tips: [
    { marks: "20", scheme: "points", note: "Give the marks against the bullets in the question: 4 for annotated sketches, 4 for doing the job, 4 for how it is made with reasons, and 2 for each other need, such as looks, material and key sizes. Print the split in the guidance." },
    { units: "Unit 1", marks: "10", commands: "Describe, Explain, Discuss, Evaluate, Outline, Compare", scheme: "levels", note: "For a process, the top level needs every stage in order, correct terms, and safety where it matters. For a discussion it needs both sides with examples. Print what must be covered." },
    { units: "Unit 2", marks: "8-10", commands: "Draw, Complete, Describe, Sketch", scheme: "points", note: "Give one mark for each correct symbol, connection, decision or loop. Every decision box needs a yes and a no. Credit delays and the return to the start." },
    { marks: "2-5", commands: "Calculate", note: "Give marks for the formula, the substitution in base units, the answer and its unit. The correct method earns marks after a slip." },
    { marks: "2, 3", commands: "Explain, Describe, Suggest, Justify", note: "Credit what it does, then the effect, tied to the product named." },
  ],
};

export const SPORTS_SCIENCE: Technique = {
  balance: { "AS 2": "AO1 25%, AO2 44%, AO3 31%", "A2 2": "AO1 21%, AO2 37%, AO3 42%" },
  marking: ["An example must name the sport and the action. In sport or an athlete is too vague."],
  tips: [
    { units: "AS 2", marks: "3", commands: "Identify, Describe, Explain, Outline", note: "A brief answer earns 1 and a full one 3: name it, say what it is, then give an example. If several are asked for, mark each separately." },
    { marks: "4, 6", commands: "Explain, Describe, Analyse, Outline", note: "Credit a chain: the change or point, its effect on the body or person, then the effect on performance or taking part. Stopping at the body change loses the last marks." },
    { marks: "8, 10", commands: "Discuss, Evaluate, Explain, Analyse, Assess, Describe", scheme: "levels", note: "Reward developed points with examples, on both sides for Discuss and Evaluate. A list with no development stays in Level 1." },
    { units: "A2 2", marks: "12, 16", scheme: "levels", note: "The top level needs fully developed examples, wide use of specialist terms and a judgement. Print in the guidance that a one-sided answer cannot reach it." },
    { units: "A2 2", marks: "4", about: /movement|joint|muscle|biomech|anatom/i, note: "Give one mark each for the type of joint, the bones, the movement with its direction, and the agonist. The agonist causes the movement, so the muscle that stretches is wrong." },
    { marks: "2", commands: "Define, Describe, Explain", note: "Give 1 for the meaning and 1 for what it does or an example." },
  ],
};

export const HEALTH_SOCIAL_CARE: Technique = {
  balance: { AS: "AO1 35%, AO2 37.5%, AO3 27.5%", A2: "AO1 25%, AO2 40%, AO3 35%" },
  marking: ["Points must fit the person, age and setting. General care advice stays in the lowest level.", WHO],
  tips: [
    { marks: "3", commands: "Describe, Explain, Discuss, Assess, Outline", note: "Give 1 for a basic answer, 2 for an adequate one, and 3 for one point in full detail or several in less detail. For a policy credit what it says, what staff do, and how the person benefits." },
    { marks: "2", commands: "Explain, Define, Describe", note: "Give 1 for the point and 1 for how or why. A definition needs its full meaning for 2." },
    { marks: "9, 12", scheme: "levels", note: "Name in the guidance each aspect the question asks for, such as physical and psychological. Print that covering only one stops in Level 2. The top level follows each point to its effect on the person." },
    { units: "A2", marks: "15, 18", scheme: "levels", note: "State the exact number of points wanted on each side, and tie the levels to it: at least two on each to reach the top of Level 2, all of them for Level 3, and all of them in detail with a judgement for the top level." },
    { units: "A2 6", marks: "9-18", about: /perspective|behaviour|cognitive|psycho|humanis|biolog|treat|social learning/i, scheme: "levels", note: "If the question asks about understanding and treating a problem, both halves share the marks. Leaving one out rules out the upper levels. Evaluate the evidence, what it leaves out and who it suits." },
    { units: "AS 7", marks: "2, 3", about: /cause|disease|disorder|system|heart|lung|kidney|diabet/i, note: "Keep the physiological cause, contributing factors, symptoms and effects apart. A lifestyle factor earns nothing where the physiological cause is asked for." },
  ],
};

export const GCSE_HEALTH_SOCIAL_CARE: Technique = {
  balance: { GCSE: "AO1 36%, AO2 40%, AO3 24%" },
  marking: ["Physical, intellectual, emotional and social effects are different answers. A social point under an emotional heading earns nothing.", WHO],
  tips: [
    { marks: "3", commands: "Describe, Explain, Assess, Discuss, Suggest", note: "Give 1 for a basic answer, 2 for an adequate one, and 3 for one point in full detail or several in less detail. Assess also needs how much it matters." },
    { marks: "9, 12", scheme: "levels", note: "Name in the guidance each aspect the question asks for. Tie the levels to coverage: most of the aspects for Level 2, all of them analysed for Level 3. A list stays in Level 1." },
    { about: /self-concept|self concept|esteem/i, marks: "2-12", note: "Follow the chain from the factor, to how people see themselves, to how they feel. If positive effects are asked for, negative ones earn nothing." },
    { about: /life stage|development|growth/i, marks: "1-3", note: "Use these ages: infancy 0 to 3, childhood 4 to 10, adolescence 11 to 18, early adulthood 19 to 39, middle adulthood 40 to 64, later adulthood 65 and over." },
    POINT_REASON,
  ],
};

export const CHILD_DEVELOPMENT: Technique = {
  balance: { GCSE: "AO1 30%, AO2 45%, AO3 25%" },
  marking: ["Social is about getting on with others and emotional is about feelings. Keep antenatal and postnatal apart.", WHO],
  tips: [
    { marks: "9", scheme: "levels", note: "Name each item or side in the guidance. Print this limit: one item or one side only, 4 at most. The top level develops a wide range of points with reasons and correct terms." },
    { marks: "4, 6", commands: "Discuss, Explain, Describe, Suggest", scheme: "points", note: "Give 2 marks for each point: the point, then its development for this child or parent." },
    { marks: "6", commands: "Assess, Evaluate", scheme: "levels", note: "The top level needs both sides and a judgement. One side alone cannot reach it." },
    { units: "Unit 2", marks: "14", scheme: "levels", note: "Split the question into named headings that share the marks. The top level covers each with reasons that fit the child's age." },
    POINT_REASON,
  ],
};

export const NUTRITION: Technique = {
  balance: { "AS 1": "AO1 35%, AO2 50%, AO3 15%", "AS 2": "AO1 30%, AO2 50%, AO3 20%", A2: "AO1 20%, AO2 50%, AO3 30%" },
  marking: ["Expect exact terms: saturated fatty acids, not bad fat. Credit is linked to or raises the risk of, unless a cause is certain."],
  tips: [
    { units: "AS 1", marks: "10, 12", scheme: "levels", note: "Expect about five developed points: the nutrient or factor, what it does in the body, a figure or guideline, the link to this group, and a food or action. Advice that suits anyone stays in the lowest two bands." },
    { units: "AS 2", marks: "15", scheme: "levels", note: "Expect about six developed points that follow diet or lifestyle through to the disease. If factors are listed, print in the guidance that missing one rules out the top band. Dietary advice and lifestyle advice are different answers." },
    { units: "A2 1", marks: "10, 15, 20", scheme: "levels", note: "Expect a named example, how it works, its effect, and a limit or counterpoint in each main point. If aspects are listed, each shares the marks. Evaluate and Discuss need a judgement. Knowledge alone stops at the second band." },
    { units: "AS", marks: "4-6", scheme: "levels", note: "The top level needs detail, not more bullet points. Differentiate needs matched pairs. A deficiency needs the disease, its symptoms and who is at risk." },
    { units: "AS", marks: "2, 3", commands: "Define, Explain, Describe, Outline", note: "Give one mark for each exact scientific point." },
  ],
};

export const FOOD: Technique = {
  balance: { GCSE: "AO1 25%, AO2 50%, AO3 25%" },
  marking: ["The person in the question must be in the answer. It is healthy earns nothing with no reason. A food earns nothing where a nutrient is asked for.", WHO],
  tips: [
    { marks: "9, 12", scheme: "levels", note: "Name in the guidance everything the question asks for, such as three factors or dietary and lifestyle advice. Print that leaving one out, or giving a list, rules out the top level." },
    { marks: "6", commands: "Discuss, Explain, Describe, Suggest", scheme: "levels", note: "The top level needs three developed points: the nutrient or feature, its job, the link to this person, and a food." },
    { marks: "4, 6", commands: "Assess, Evaluate", note: "Both sides are needed. One side alone earns no more than half." },
    { marks: "3", commands: "Explain, Describe", note: "Give marks for the meaning, an example, and why it matters." },
    POINT_REASON,
  ],
};

export const HOSPITALITY: Technique = {
  balance: { GCSE: "AO1 35%, AO2 45%, AO3 20%" },
  marking: [WHO, "Two answers that mean the same count once."],
  tips: [
    { marks: "9", scheme: "levels", note: "Ask for an evaluation. The top level needs several developed advantages and disadvantages and a conclusion with a reason. Print this limit in the guidance: one side only, 6 at most." },
    { marks: "3", commands: "Explain, Describe, Discuss, Suggest", note: "Credit the point, how it works in this outlet, and the result for the person named." },
    POINT_REASON,
  ],
};

export const LEISURE_TRAVEL: Technique = {
  balance: { GCSE: "AO1 35%, AO2 40%, AO3 25%" },
  marking: ["Economic, environmental and social impacts are different answers. More money or more people with no detail earns the first mark at most.", WHO],
  tips: [
    { marks: "3", commands: "Describe, Explain, Suggest, Discuss, Evaluate, Compare", note: "Build one point in three steps: basic, some detail, then its effect or a real example. A difference needs both sides." },
    { marks: "6, 9", scheme: "levels", note: "Ask for two reasons at [6] or three at [9], each worth up to 3: basic, some detail, then its effect or a real example. Tie the levels to how many reach the third step." },
    { marks: "8", scheme: "levels", note: "If a framework is named, such as the four Ps, the top level names and describes every part, applied to this business. Leaving a part out rules it out." },
  ],
};

export const PHYSICAL_EDUCATION: Technique = {
  balance: { "Component 1": "AO1 48%, AO2 28%, AO3 24%", "Component 2": "AO1 32%, AO2 32%, AO3 36%" },
  marking: ["An example must fit the sport and action named. One that fits any sport earns nothing."],
  tips: [
    { marks: "6, 9, 12", scheme: "levels", note: "Name each heading or factor in the guidance. The top level covers all of them in detail with reasons and correct terms. Print that leaving one out rules it out, and that a list stays in Level 1." },
    { marks: "2", commands: "Explain, Describe", note: "Give 1 for some understanding and 2 for clear understanding: what it does, then what that means for the performer." },
    { units: "Component 2", marks: "3", commands: "Justify, Explain, State, Identify", note: "Give 1 for the choice and up to 2 for the reason: the exact action, the body part and the result." },
    { units: "Component 2", marks: "2-6", about: /overload|programme|\bsession|circuit|interval|training plan/i, scheme: "points", note: "Each change to a plan must be small, safe and consistent. Repetitions cannot exceed the repetition maximum, and distance, pace and time must agree. State how many changes are wanted and mark each." },
    { marks: "2-9", about: /\bdata\b|\bresults?\b/i, note: "On data credit the overall change, figures with the size of the change, and what it means. A lower sprint time is an improvement." },
  ],
};
