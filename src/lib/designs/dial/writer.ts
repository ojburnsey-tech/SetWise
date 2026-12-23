import type { DesignWriter } from "../writer-type";

export const dialWriter: DesignWriter = {
  plan: `The front of the paper is a clock divided between the questions in proportion to their marks, and each question shows when to start and finish it. The app works out these times, so never write a time in a title, an instruction or a question.
Aim for four to eight questions with a similar number of marks each, so that every slice of the clock is easy to read. Avoid a question worth fewer than 3 marks.
Put the most familiar topic first, because pupils start the clock with it.
Keep the title under 40 characters and each topic name under 42.
Give two plain instructions of under 14 words each. A line about the clock is added for you.`,
  question: `Pupils work against the clock, so every sentence must be clear on the first reading. Keep a stem under 45 words and each part under 35.
Match the work to the marks. A part should take about as many minutes as its share of the paper, with no long reading for 1 or 2 marks.
Tables have a dark heading row. Use two to five short columns with units in the headings.
Set answerLines to one or two per mark, and 4 to 6 for a calculation.
In the scheme put each step and each answer on its own line.`,
};
