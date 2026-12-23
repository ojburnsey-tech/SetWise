import type { DesignWriter } from "../writer-type";

export const staveWriter: DesignWriter = {
  plan: `The paper prints like a sheet music edition. A tune on the front has one note for each question, and a note sits higher when its question is worth more marks. Vary the question totals so the tune has a shape, and aim for four to seven questions.
Keep the title under 45 characters. It is set large and centred, so make it read like the name of a piece of work, such as "Listening and appraising".
Keep each topic name under 40 characters. It prints beside the question number in a box.
Give two plain instructions of under 14 words each. The marks and minutes print on the front, so do not repeat them.`,
  question: `Answer lines are grouped into staves of three to five lines, with a double bar line where the answer ends. Set answerLines to two per mark, and use 3, 4, 5, 8, 10, 15 or 20 where the marks allow, because those fill whole staves.
Keep a stem under 50 words and a part under 35. Use tables of two to four short columns.
Pupils cannot hear or see a score unless you put it in words. Describe any extract by its features, such as metre, bars, instruments and dynamics. Do not refer to a recording or a printed score.
In the scheme keep one creditable point to a line of under 18 words.`,
};
