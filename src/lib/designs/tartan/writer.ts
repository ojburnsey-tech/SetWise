import type { DesignWriter } from "../writer-type";

export const tartanWriter: DesignWriter = {
  plan: `The front carries a tartan woven from the paper: each question is a stripe, and its width comes from its marks.
Aim for four to eight questions, and vary their marks, because questions of equal size make a plain cloth.
Keep the title under 28 characters if you can and never over 54.
Keep each topic name under 46 characters.
Give two plain instructions of under 14 words each. Do not explain the tartan.`,
  question: `Every question opens under a woven ribbon with a large number, so start with the question itself and not an introduction.
Keep a stem to one to three sentences, under 55 words, and each part under 38.
Tables have a dark heading row and striped rows. Use two to seven columns, with units in the headings.
Set answerLines to two per mark, 1 for a one-word answer, and 18 to 20 for the longest answer.
In the scheme keep one creditable point to a line of under 18 words.`,
};
