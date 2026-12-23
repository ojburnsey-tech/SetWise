import type { DesignWriter } from "../writer-type";

export const stitchWriter: DesignWriter = {
  plan: `The title is sewn in cross stitch, one stitch at a time, so it must be short: two to four words, under 30 characters, with no word over 14 letters. Use only letters, numbers and an ampersand or hyphen.
Aim for three to seven questions, and keep each topic name under 46 characters.
Give two plain instructions of under 14 words each. Do not mention sewing or stitches unless the topic is about them.`,
  question: `Question numbers are cross stitched and the answer lines are dashed, so the page is light and open. Keep the words that way too.
Keep a stem to one to three sentences, under 55 words, and each part under 38.
Tables have a sewn border. Use two to six short columns, with units in the first column or the headings.
Set answerLines to two per mark, and 18 to 20 for the longest answer.
In the scheme keep one creditable point to a line of under 18 words.`,
};
