import type { DesignWriter } from "../writer-type";

export const crosswordWriter: DesignWriter = {
  plan: `The title is laid out as a crossword grid, one letter to a square. It must be two to five short words, under 32 characters in all, with no word over 13 letters and no brackets, slashes or numbers.
Aim for four to eight questions, and keep each topic name under 44 characters.
Include some parts that are worth 1 mark and have a one-word or one-number answer. They print as a row of squares.
Give two plain instructions of under 14 words each. Do not say that this is a crossword, because it is not one.`,
  question: `When a part is worth 1 mark and its answer is a single word, name, date or number of up to 20 characters, set answerLines to 1. It prints as a row of squares. If the answer needs a phrase or a sentence, set answerLines to 2 instead.
Never give the number of letters in the answer.
Keep a stem under 50 words and each part under 36.
Tables have a black heading row and ruled cells. Use two to six columns.
Everything prints in black, so never refer to a colour as a clue to the answer.
For longer parts set answerLines to two per mark.
In the scheme keep one creditable point to a line of under 18 words.`,
};
