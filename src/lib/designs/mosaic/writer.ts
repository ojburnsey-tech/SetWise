import type { DesignWriter } from "../writer-type";

export const mosaicWriter: DesignWriter = {
  plan: `The front of the paper is a wall of patterned tiles. Every question has its own pattern, and a question worth more marks fills more of the wall.
Aim for four to eight questions on clearly different topics, because each one looks like a new section. Vary their size, so that the wall does too.
Keep the title under 52 characters and each topic name under 40.
Give two plain instructions of under 14 words each. The marks and minutes print beside the title, so do not repeat them.`,
  question: `Each question opens with its tile, its number and its topic. The stem follows across the full width, so keep it to one to three sentences, under 55 words.
Keep each part under 35 words. Do not mention tiles, patterns or colours unless the topic is about them.
Tables have a solid heading row. Use two to six columns, with units in the headings.
Set answerLines to two per mark, or 18 to 20 for the longest answer.
In the scheme keep one creditable point to a line of under 18 words, and list what not to credit last.`,
};
