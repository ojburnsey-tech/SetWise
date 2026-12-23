import type { DesignWriter } from "../writer-type";

export const chambersWriter: DesignWriter = {
  plan: `The paper prints as a formal exam booklet with a cover page. The title sits at 30 point on the cover, so keep it under 45 characters and name the subject matter, such as "Investment appraisal and strategy". Leave out the level, the word "test" and the unit code, which print beside it.
Give two or three instructions of under 16 words each. They print as single lines on the cover.
Each paragraph of a source is numbered in the margin so pupils can cite it. Give every paragraph one job, three or four sentences and 40 to 80 words. Put facts that pull against each other in different paragraphs.
Tables print with thin horizontal rules across a narrow column. Use two to four columns and at most eight rows. Put the unit in the caption or the heading, not in each cell.`,
  question: `A marking margin down the right holds the mark for each part. Never mention marks, boxes or the margin in the text.
Write each part as one or two sentences in a formal, unhurried voice. Put the command first and any limit on the answer last.
Ruled lines fill the space, about ten words to a line. Use answerLines 6 for [4], 10 for [6], 18 for [10] and 36 for [20], and scale between them.
In the scheme each guidance line sits beside its own mark, so keep a point to one idea of under 25 words. Level descriptors print as a ruled table and need one or two sentences each. Break a long model answer into paragraphs with a line break between them.`,
};
