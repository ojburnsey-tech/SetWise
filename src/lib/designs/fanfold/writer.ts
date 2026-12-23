import type { DesignWriter } from "../writer-type";

export const fanfoldWriter: DesignWriter = {
  plan: `The paper prints like computer printout, with the title in a fixed-width typeface. Keep the title under 40 characters and name what the paper covers, such as "Classes, loops and exceptions".
Give two or three plain instructions of under 14 words each. Say which languages or notations pupils may use if the topic calls for it.
Listings are the best thing about this page. Each line of code sits on its own striped bar with its number printed beside it, so plan questions that read, trace, correct or extend real code where the topic allows. Avoid long prose sources.
Build each question around one program or one set of data, and keep its parts together.`,
  question: `Listings print with line numbers added by the page. Never type line numbers into the code. Parts can send pupils to a line by its number, so count the lines exactly, including blank ones and lines with only a brace.
Keep code lines under 80 characters and indent with four spaces. Keep a listing under 30 lines, and give it a short title that names the class, table or algorithm.
Pupils also write on numbered bars. Allow answerLines of two per mark for written answers, and for code allow the number of lines in your own answer plus four.
Put code that belongs to the answer in the mark scheme as a listing, never inside a guidance line. Keep each guidance line to one creditable point of under 16 words.`,
};
