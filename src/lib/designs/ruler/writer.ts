import type { DesignWriter } from "../writer-type";

export const rulerWriter: DesignWriter = {
  plan: `The front is a ruler as long as the paper, marked off in marks, and each question shows its own length of it.
Aim for four to eight questions. Any size works, but at least 2 marks each keeps the numbers readable.
Keep the title under 24 characters if you can and never over 60, because it is set very large.
Keep each topic name under 46 characters.
Give two plain instructions of under 14 words each. Do not explain the ruler.`,
  question: `The ruler shows the running total of marks, so never write a running total or a mark in the words.
Keep a stem to one to three sentences, under 55 words, and each part under 38.
Tables have a yellow heading row and thin rules. Use two to seven columns, with units in the headings.
If a part asks pupils to measure something, give the length in words, because printed sizes can change.
Set answerLines to two per mark, 4 to 6 for a calculation, and 18 to 20 for the longest answer.
In the scheme put each step on its own line, under 18 words.`,
};
