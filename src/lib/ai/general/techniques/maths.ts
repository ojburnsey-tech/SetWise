import type { Technique, Tip } from "./types";

const FOLLOW = "Follow through a pupil's own wrong value where the method is right. If a misread makes the task easier, only part of the marks are open.";
const METHOD_ACCURACY = "Start each line with its code: M for a correct method, A for accurate working or an answer, MA for both in one step, such as M1 substitutes into the formula [1]. An A mark depends on the method before it, so it cannot be earned after a wrong method.";
const METHOD_WORKING = "Start each line with its code: M for a correct method, W for accurate working, MW for both in one step, such as MW1 differentiates correctly [1].";

const PROOF: Tip = { commands: "Show, Prove, Verify", note: "Print the result to be reached. Every line must be justified, so jumping to it loses the final mark. For a proof give the closing statement its own mark. Testing examples proves nothing." };
const HENCE: Tip = { commands: "Hence, Deduce", note: "The earlier result must be used. If another method would also work, say in the guidance whether it earns marks." };
const REASON: Tip = { commands: "Explain, Interpret, Comment, Describe, Compare, Why, How", note: "Words earn the marks here. Tie them to the context and the figures. Name the theorem, property or assumption exactly. One word or a bare number earns nothing." };
const HYPOTHESIS: Tip = { about: /hypothes|significan/i, marks: "3-14", note: "Give marks for both hypotheses in symbols, the distribution, the test value or probability, the critical value, the comparison, the decision, and a conclusion in context that is not stated as certain." };
const MECHANICS: Tip = { about: /mechanic|force|newton|friction|moment|motion|kinematic|connected|collision|momentum|projectile/i, marks: "3-14", note: "Credit resolving or setting up each equation separately from solving it. Every force needed must be in the equation, with consistent directions." };

export const MATHEMATICS: Technique = {
  balance: { AS: "AO1 50%, AO2 25%, AO3 25%", A2: "AO1 50%, AO2 25%, AO3 25%" },
  marking: [METHOD_WORKING, FOLLOW, "Give answers to three significant figures unless the question says otherwise. Ask for an exact form when one is wanted."],
  tips: [
    PROOF,
    HENCE,
    HYPOTHESIS,
    MECHANICS,
    { about: /integrat|differentiat|calculus/i, marks: "3-12", note: "Give separate marks for rewriting in index form, each part of the derivative or integral, the constant or limits, and the final value. For a stationary point include the test for its nature." },
    { about: /trigonometr/i, marks: "3-12", note: "Give separate marks for the identity, the quadratic or simple equation it leads to, the first solution, and all other solutions in the interval. Extra solutions inside it lose a mark." },
    REASON,
  ],
};

export const FURTHER_MATHEMATICS: Technique = {
  balance: { "AS 1": "AO1 35 to 50%, AO2 30 to 50%, AO3 10 to 25%", "AS 2": "AO1 25 to 40%, AO2 25 to 40%, AO3 20 to 40%", "A2 1": "AO1 30 to 45%, AO2 30 to 45%, AO3 15 to 30%", "A2 2": "AO1 25 to 40%, AO2 25 to 40%, AO3 30 to 50%" },
  marking: [METHOD_WORKING, FOLLOW, "Give answers to three significant figures unless the question says otherwise. Ask for an exact form when one is wanted."],
  tips: [
    PROOF,
    HENCE,
    { about: /induction|proof/i, marks: "4-12", note: "For induction give marks for the first case, the assumption, the algebra for the next case, reaching the required form, and a complete conclusion that links them." },
    { about: /\bmatri|transformation/i, marks: "2-12", note: "Give separate marks for the determinant, the inverse or product, and the interpretation. Describing a transformation fully means its type and every detail, each with a mark." },
    HYPOTHESIS,
    MECHANICS,
    REASON,
  ],
};

export const GCSE_MATHEMATICS: Technique = {
  balance: { M1: "AO1 50%, AO2 25%, AO3 25%", M2: "AO1 50%, AO2 25%, AO3 25%", M3: "AO1 50%, AO2 25%, AO3 25%", M4: "AO1 50%, AO2 25%, AO3 25%", M5: "AO1 40%, AO2 30%, AO3 30%", M6: "AO1 40%, AO2 30%, AO3 30%", M7: "AO1 40%, AO2 30%, AO3 30%", M8: "AO1 40%, AO2 30%, AO3 30%" },
  marking: [METHOD_ACCURACY, FOLLOW, "A correct answer earns full marks unless the question asks for working or a reason."],
  tips: [
    PROOF,
    HENCE,
    { about: /angle|circle|geometr|parallel|polygon/i, marks: "2-5", note: "If reasons are asked for, give each its own mark. The angle fact must be named properly, such as alternate angles are equal." },
    { about: /transformation|rotation|reflection|enlargement/i, marks: "2-4", note: "Describe fully means one mark for the type and one for each detail, such as the centre, angle and direction. A combination of transformations earns nothing where a single one is asked for." },
    { about: /statistic|average|\bmean\b|median|box|histogram|data|frequency/i, marks: "2-5", note: "A comparison of two sets needs one average and one measure of spread, each with figures and said in context." },
    { about: /estimat|rounding|approximat/i, marks: "2-4", note: "In an estimate give the first mark for rounding each number sensibly. An exact calculation earns nothing." },
    REASON,
  ],
};

export const GCSE_FURTHER_MATHEMATICS: Technique = {
  balance: { GCSE: "AO1 40%, AO2 30%, AO3 30%" },
  marking: [METHOD_WORKING, FOLLOW, "Give answers to two decimal places unless the question says otherwise."],
  tips: [
    PROOF,
    HENCE,
    { about: /differentiat|integrat|calculus/i, marks: "3-8", note: "Give separate marks for rewriting in index form, each term, setting the derivative to zero or using the limits, and the final answer. Include the test for a maximum or minimum when it is asked for." },
    MECHANICS,
    { units: "Unit 3", marks: "2-5", note: "Give marks for the method, the value, and what it says about the data in context." },
    REASON,
  ],
};

export const GCSE_STATISTICS: Technique = {
  balance: { GCSE: "AO1 55%, AO2 25%, AO3 20%" },
  marking: [METHOD_ACCURACY, FOLLOW],
  tips: [
    { about: /average|spread|compar|box|quartile|deviation|dispersion/i, marks: "2-5", note: "A comparison needs one average and one measure of spread, each with figures and said in context." },
    { about: /sampl|question|survey|collect|hypothes|bias/i, marks: "1-5", note: "A criticism names the fault and its effect on the results. An improvement must fix that fault. Do not credit ask more people with no reason." },
    { about: /correlation|scatter|regression|spearman/i, marks: "2-5", note: "Interpret a correlation with its direction, its strength and the two real quantities. Do not credit a claim that one causes the other. An estimate outside the data is unreliable." },
    { about: /chart|diagram|histogram|graph|represent/i, marks: "2-5", note: "Give separate marks for the scale, labels, accurate values, and the key or title where needed." },
    REASON,
  ],
};
