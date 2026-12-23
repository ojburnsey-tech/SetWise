import type { DesignWriter } from "../writer-type";

export const jigsawWriter: DesignWriter = {
  plan: `On the front every question is a piece of one jigsaw, and a question worth more marks is a wider piece.
Aim for four to nine questions that together cover the topic, so that the pieces make a whole.
Keep the title under 26 characters if you can and never over 52, in friendly plain words.
Keep each topic name under 40 characters.
Give two plain instructions of under 12 words each.`,
  question: `This layout is often used with younger or less confident classes. Use short sentences and one idea in each, without making the subject content easier than the marks require.
Keep a stem to one to three sentences, under 45 words, and each part under 30.
Multiple choice works well here. Keep the four options to a few words each.
Tables have rounded corners and a dark heading row. Use two to five columns.
Set answerLines to two per mark, and up to 18 for the longest answer.
In the scheme keep one creditable point to a line of under 16 words.`,
};
