import type { DesignWriter } from "../writer-type";

export const flapWriter: DesignWriter = {
  plan: `The front is a flip board, like the departure boards in old stations. It shows the title one letter to a flap, then a row for every question with its topic and marks.
The title must be under 34 characters, with no word over 15 letters. Use letters, numbers and simple punctuation only.
Aim for four to nine questions. The topic names are read as a list, so keep each under 42 characters and give them the same style.
Give two plain instructions of under 14 words each. Do not mention travel, trains or departures.`,
  question: `The topic is already on the board, so a question can start at once. Use a stem only when pupils need information.
Keep a stem under 50 words and each part under 36.
Tables have a black heading row with ruled rows. Use two to five columns.
Set answerLines to two per mark, and 18 to 20 for the longest answer.
In the scheme keep one creditable point to a line of under 18 words.`,
};
