import type { DesignWriter } from "../writer-type";

export const formWriter: DesignWriter = {
  plan: `The paper is set out like an official form, with bars across the page for headings and white boxes to write in.
Keep the title under 42 characters and factual, like the name on a form.
Aim for three to seven questions, and keep each topic name under 48 characters because it sits on one line in a bar.
Give two plain instructions of under 14 words each. A line about writing inside the boxes is added for you.`,
  question: `Keep the stem to one to three sentences, under 55 words. It runs across the full width under the bar.
Keep each part under 35 words and ask for one thing at a time, because every part has its own answer box and its own marking box.
Never write "in the box below" or anything else about the page.
Tables sit in a white frame. Use two to six columns, with units in the headings.
Set answerLines to two per mark, 1 for a one-word answer, and 18 to 20 for the longest answer.
In the scheme keep one creditable point to a line of under 18 words.`,
};
