import type { DesignWriter } from "../writer-type";

export const numeralWriter: DesignWriter = {
  plan: `The page is plain and spacious, with a very large number beside each question. Nothing decorates it, so the writing must carry it. Keep the title under 45 characters and make it exact.
Aim for three to eight questions. Each should be a complete piece of work with two to four parts, because the large number marks a fresh start for the pupil.
Give two or three plain instructions of under 14 words each. The time and total print separately in large figures, so do not repeat them.
Set any long source as short paragraphs with a title that says what it is about.`,
  question: `Questions print in a column about 65 characters wide. Keep a stem under 45 words and each part under 35.
Tables share that column, so use up to four short columns with the unit in the heading. Keep code lines under 60 characters.
Allow answerLines of two per mark. For ten marks or more use 20.
Do not start a part by naming its question or marks, because both are printed beside it. In the scheme keep one creditable point to a line of under 18 words, and give each level descriptor one or two sentences.`,
};
