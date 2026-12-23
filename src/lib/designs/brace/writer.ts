import type { DesignWriter } from "../writer-type";

export const braceWriter: DesignWriter = {
  plan: `A curly brace gathers the answer space for each part and points to its marks, so every part should feel like one complete task.
Keep the title under 40 characters and formal, naming the topic rather than the type of test.
Aim for three to six questions, and let the marks rise through the paper. This layout suits long answers, so it can carry one question of 12 marks or more.
Keep each topic name under 45 characters.
Give two plain instructions of under 14 words each. The marks and minutes are beside the title, so do not repeat them.`,
  question: `The stem prints inside the opening brace beside the question number. Keep it to one to three sentences, under 60 words, with no lists.
Keep each part under 40 words. The column is about 65 characters wide.
Tables have thin rules and no shading. Use up to six columns, with units in the caption or the headings.
Set answerLines to between one and two per mark, up to 24 for the longest answer.
In the scheme keep one creditable point to a line of under 20 words, and make each level descriptor say what sets it apart from the level below.`,
};
