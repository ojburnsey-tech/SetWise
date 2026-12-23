import type { DesignWriter } from "../writer-type";

export const datumWriter: DesignWriter = {
  plan: `The paper prints as a technical drawing sheet with a title block. Keep the title under 40 characters and plain, such as "Electricity class test".
Give two or three numbered instructions of under 14 words each. Cover units, working and calculators where they apply.
Every table prints as a full grid with a shaded heading row. Use two to five columns. Put the quantity and unit in each heading, such as "Current / A". Leave a cell empty only when pupils are asked to work it out.
Plan for the squared paper. Where the topics allow it, include one part that asks pupils to plot, sketch or draw, and give it a table worth plotting.`,
  question: `Parts that calculate, plot, draw, solve or show working print over 5 mm squared paper. All other parts print over ruled lines. The command word decides which one a part gets, so use Calculate, Plot, Draw, Sketch or Solve only when pupils need the squares.
Put shared conditions in the stem in one or two short sentences. Parts then need only the task..
Set answerLines by the working expected: 7 for a one-step calculation, 11 for several steps and 26 for a graph. For prose use two lines per mark.
In the scheme each guidance line is a row with its mark beside it. Give the method, the substitution and the answer with its unit as separate rows. Keep each row under 20 words. Start a new line for each part of the model answer.`,
};
