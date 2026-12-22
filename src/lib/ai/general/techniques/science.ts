import type { Technique, Tip } from "./types";

const LISTING = "If a pupil gives more answers than asked for, a wrong one cancels a right one.";
const CARRY = "Carry an error forward so a slip costs marks once. A correct answer with its unit earns full marks without working, unless the question says show.";
const VAGUE = "Do not credit vague wording such as amount for volume or mass, human error, or fair test with nothing named.";

/** Extended science answers are placed in a level by counting correct points, then fixed within it by the writing. */
function counted(marks: string, bands: string, extra: Omit<Tip, "note" | "marks" | "commands"> = {}): Tip {
  return { ...extra, scheme: "levels", marks, commands: "Describe, Explain, Discuss, Compare, Evaluate, Suggest, Account, Outline, Plan, How, Why", note: `Number the creditworthy points in the guidance, with at least two more than the top level needs. Decide the level by how many are correct: ${bands}. Clear order, linked sentences and correct terms decide the mark within the level. Say so in each descriptor.` };
}

const DESCRIBE: Tip = { marks: "2-4", commands: "Describe, Compare, Explain", note: "Describe says what is seen or done. Explain gives the science behind it. A comparison needs both sides in one point. Give one mark for each distinct point and do not mix the commands." };
const PRACTICAL: Tip = { about: /practical|investigat|experiment|apparatus|\bvariable|prescribed/i, marks: "2-6", note: "Credit what is measured and with what, what is changed, what is kept the same and how, and repeats with a mean. An improvement must name the weakness it fixes. A graph earns marks for labelled axes with units, a sensible scale, accurate points and the right line." };
const CHEMICAL_TEST: Tip = { about: /\btests?\b|testing|\bions?\b|qualitative/i, marks: "2-4", note: "A chemical test earns marks for the reagent and how it is used, then the result with the starting and final colour. An observation is what is seen. The name of a product is not an observation." };
const MOLES: Tip = { about: /\bmoles?\b|titrat|calculation|concentration|formula|\byield|quantitative|atom economy/i, commands: "Calculate, Determine, Deduce, Show", marks: "2-6", scheme: "points", note: "Give a mark for each step: the moles of the known substance, the ratio from the equation, the moles wanted, and the conversion to the quantity asked for. State the accuracy." };
const PHYSICS_SUM: Tip = { commands: "Calculate, Determine, Show", marks: "2-6", scheme: "points", note: "Credit the equation, the substitution in base units, and the answer with its unit. Numbers put into a physically wrong equation earn nothing. A power of ten slip loses one mark." };
const GENETICS: Tip = { about: /genetic|inherit|allele|cross|punnett/i, marks: "2-6", note: "In a cross credit the parents' genotypes, the gametes, the offspring genotypes, and the phenotypes with their ratio. Define the allele symbols in the question." };

const GCSE_MARKING = [LISTING, CARRY, VAGUE];

export const BIOLOGY: Technique = {
  balance: { AS: "AO1 35 to 40%, AO2 40 to 45%, AO3 21 to 27%", A2: "AO1 29 to 33%, AO2 42 to 46%, AO3 25 to 29%" },
  marking: [LISTING, CARRY, "Where a term is essential to the mark, put it in the guidance line."],
  tips: [
    counted("6", "5 or more for Level 3, 3 or 4 for Level 2, 1 or 2 for Level 1"),
    counted("9", "7 or more for Level 3, 4 to 6 for Level 2, 1 to 3 for Level 1"),
    counted("12", "9 or more for Level 3, 5 to 8 for Level 2, 1 to 4 for Level 1"),
    counted("15, 18", "about three quarters of the listed points for Level 3, about half for Level 2, and fewer for Level 1. Cover every topic named in the question before Level 3 is open"),
    { ...GENETICS, marks: "2-6" },
    { about: /hardy|population gen|gene pool|selection/i, marks: "2-6", commands: "Calculate, Determine, Explain", note: "For Hardy-Weinberg start from q², since only the homozygous recessive is known from its phenotype. Give marks for q, for p, and for the frequency or number asked for." },
    { about: /statistic|t-test|\bt test|chi-?\s?squared|significan/i, marks: "2-6", note: "A statistical test earns marks for the null hypothesis, the value, degrees of freedom, the probability range, the decision about the null hypothesis, and what that means for the organisms. Supply the table values." },
    PRACTICAL,
    DESCRIBE,
  ],
};

export const CHEMISTRY: Technique = {
  balance: { "AS 1": "AO1 44%, AO2 44%, AO3 12%", "AS 2": "AO1 38%, AO2 50%, AO3 12%", "AS 3": "AO1 12%, AO2 25%, AO3 63%", "A2 1": "AO1 33%, AO2 46%, AO3 21%", "A2 2": "AO1 38%, AO2 46%, AO3 17%", "A2 3": "AO1 17%, AO2 25%, AO3 58%" },
  marking: [LISTING, CARRY, "Half equations and equations earn marks for the correct species and for balancing. State symbols count only if asked for."],
  tips: [
    counted("6", "7 or more for Level 3, 5 or 6 for Level 2, 3 or 4 for Level 1", { units: "AS" }),
    counted("6", "5 or more for Level 3, 3 or 4 for Level 2, 2 for Level 1", { units: "A2" }),
    MOLES,
    CHEMICAL_TEST,
    { about: /mechanism|organic|halogenoalkane|alkene|nucleophil|electrophil/i, marks: "2-5", note: "A mechanism earns marks for each curly arrow with the right start and end, each dipole or charge, and the intermediate. Describe these in words in the guidance." },
    { about: /bonding|structure|periodic|ionisation|intermolecular/i, marks: "2-4", commands: "Explain, Compare, Describe", note: "Name the particles, the force between them and its strength, then link that to the property. Do not credit breaking covalent bonds when a simple molecular substance melts." },
    PRACTICAL,
    DESCRIBE,
  ],
};

export const PHYSICS: Technique = {
  balance: { "AS 1": "AO1 42.5%, AO2 42.5%, AO3 15%", "AS 2": "AO1 42.5%, AO2 42.5%, AO3 15%", "AS 3B": "AO1 20%, AO2 30%, AO3 50%", "A2 1": "AO1 33%, AO2 50%, AO3 17%", "A2 2": "AO1 33%, AO2 50%, AO3 17%", "A2 3B": "AO1 12%, AO2 24%, AO3 64%" },
  marking: [CARRY, "Numbers put into a physically wrong equation earn nothing. A power of ten slip loses one mark. Penalise significant figures only in practical papers."],
  tips: [
    counted("6", "5 or more for Level 3, 3 or 4 for Level 2, 1 or 2 for Level 1"),
    counted("8", "about 7 or more for Level 4, 5 or 6 for Level 3, 3 or 4 for Level 2, 1 or 2 for Level 1"),
    { commands: "Show", marks: "2-7", note: "Print the target value in the question. Require every step and an answer to one more significant figure than the target, since the target alone proves nothing." },
    { units: "AS 3B, A2 3B", marks: "2-8", note: "For data, credit columns headed with a quantity and unit, consistent decimal places, a graph with a sensible scale, the gradient from a large triangle, and what the gradient or intercept stands for. For uncertainty, show how percentages combine." },
    { commands: "Define, State", marks: "1, 2", note: "A definition must be complete. If a formula is given in place of words, its symbols must be defined." },
    PHYSICS_SUM,
    DESCRIBE,
  ],
};

export const LIFE_HEALTH: Technique = {
  balance: { AS: "AO1 45%, AO2 32%, AO3 23%", A2: "AO1 45%, AO2 32%, AO3 23%" },
  marking: [LISTING, CARRY, VAGUE],
  tips: [
    counted("6", "5 or more for Level 3, 3 or 4 for Level 2, 1 or 2 for Level 1", { units: "AS 2, AS 5, A2 4, A2 5" }),
    counted("6", "7 or more for Level 3, 4 to 6 for Level 2, 1 to 3 for Level 1", { units: "AS 3, A2 2, A2 3" }),
    counted("8", "7 or more for Level 4, 5 or 6 for Level 3, 3 or 4 for Level 2, 1 or 2 for Level 1"),
    MOLES,
    GENETICS,
    CHEMICAL_TEST,
    PRACTICAL,
    DESCRIBE,
  ],
};

export const GCSE_BIOLOGY: Technique = {
  balance: { "Unit 1": "AO1 43%, AO2 43%, AO3 14%", "Unit 2": "AO1 40%, AO2 43%, AO3 18%", "Unit 3": "AO1 36%, AO2 32%, AO3 32%" },
  marking: GCSE_MARKING,
  tips: [counted("6", "5 or more for Level 3, 3 or 4 for Level 2, 1 or 2 for Level 1"), GENETICS, PRACTICAL, DESCRIBE],
};

export const GCSE_CHEMISTRY: Technique = {
  balance: { "Unit 1": "AO1 43%, AO2 43%, AO3 14%", "Unit 2": "AO1 40%, AO2 43%, AO3 18%", "Unit 3": "AO1 36%, AO2 32%, AO3 32%" },
  marking: GCSE_MARKING,
  tips: [
    counted("6", "6 or more for Level 3, 4 or 5 for Level 2, 2 or 3 for Level 1", { units: "Unit 2" }),
    counted("6", "5 or more for Level 3, 3 or 4 for Level 2, 1 or 2 for Level 1", { units: "Unit 1, Unit 3" }),
    MOLES,
    CHEMICAL_TEST,
    PRACTICAL,
    DESCRIBE,
  ],
};

export const GCSE_PHYSICS: Technique = {
  balance: { "Unit 1": "AO1 43%, AO2 43%, AO3 15%", "Unit 2": "AO1 43%, AO2 43%, AO3 15%", "Unit 3": "AO1 32%, AO2 32%, AO3 36%" },
  marking: GCSE_MARKING,
  tips: [counted("6", "5 or more for Level 3, 3 or 4 for Level 2, 1 or 2 for Level 1"), PHYSICS_SUM, PRACTICAL, DESCRIBE],
};

export const GCSE_DOUBLE_AWARD: Technique = {
  balance: { GCSE: "AO1 40%, AO2 40%, AO3 20%" },
  marking: GCSE_MARKING,
  tips: [
    counted("6", "5 or more for Level 3, 3 or 4 for Level 2, 1 or 2 for Level 1"),
    { ...PHYSICS_SUM, units: "Unit P1, Unit P2, Unit 7 Physics" },
    { ...MOLES, units: "Unit C1, Unit C2, Unit 7 Chemistry" },
    { ...CHEMICAL_TEST, units: "Unit C1, Unit C2, Unit 7 Chemistry" },
    { ...GENETICS, units: "Unit B1, Unit B2" },
    PRACTICAL,
    DESCRIBE,
  ],
};

export const GCSE_SINGLE_AWARD: Technique = {
  balance: { GCSE: "AO1 40%, AO2 40%, AO3 20%" },
  marking: GCSE_MARKING,
  tips: [counted("6", "5 or more for Level 3, 3 or 4 for Level 2, 1 or 2 for Level 1"), GENETICS, PRACTICAL, { ...DESCRIBE, marks: "2, 3" }],
};

export const ENVIRONMENTAL_TECHNOLOGY: Technique = {
  balance: { "AS 1": "AO1 36%, AO2 36%, AO3 28%", "A2 1": "AO1 28%, AO2 36%, AO3 36%" },
  marking: ["Give a developed point 1 mark for the fact and 1 for its effect or reason. Good for the environment earns nothing until the answer says how."],
  tips: [
    { marks: "15", scheme: "levels", note: "Name each aspect or bullet in the guidance. The top level covers them all, uses the site or figures supplied, weighs benefits against limits, and reaches a judgement. Leaving one out rules out Level 3." },
    { marks: "5-9", commands: "Discuss, Evaluate, Assess, Explain, Compare", scheme: "levels", note: "The top level uses the figures or site in the question and gives both sides where the command asks for a view. A general account of the technology stays below it." },
    { marks: "2-4", commands: "Explain, Describe, Outline", note: "Give each point 1 mark and its development 1 mark. Two bare points earn no more than half of 4." },
    { marks: "2-5", commands: "Calculate", note: "Give marks for the figures chosen, each conversion of units, and the answer with its unit. Carry errors forward." },
  ],
};
