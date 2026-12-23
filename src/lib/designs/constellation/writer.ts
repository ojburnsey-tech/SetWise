import type { DesignWriter } from "../writer-type";

export const constellationWriter: DesignWriter = {
  plan: `The front is a night sky with one star for each question, joined in order. A question worth more marks is a bigger star.
Aim for four to eight questions that follow on from each other, so that the line between them makes sense.
Keep the title under 24 characters if you can and never over 48.
Keep each topic name under 44 characters.
Give two plain instructions of under 14 words each. Do not mention stars or the sky.`,
  question: `Each question opens with a small chart that shows how far through the paper it is, so never write phrases such as "for the last question".
Keep a stem to one to three sentences, under 55 words, and each part under 38.
Tables have thin rules and lightly shaded rows. Use two to six columns, with units in the headings.
Set answerLines to two per mark, and 18 to 20 for the longest answer.
In the scheme keep one creditable point to a line of under 18 words.`,
};
