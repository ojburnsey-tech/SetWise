import type { DesignWriter } from "../writer-type";

export const skylineWriter: DesignWriter = {
  plan: `On the front every question is a building, with one lit window for each mark. A question worth more marks is a bigger building.
Aim for four to seven questions, and vary the marks between about 3 and 16 so that the buildings differ.
Keep the title under 26 characters if you can and never over 52.
Keep each topic name under 42 characters.
Give one or two plain instructions of under 14 words each. A line about shading the windows is added for you.`,
  question: `Each question starts beside its own building, on a single line with the topic. Do not mention buildings, windows or streets unless the topic is about them.
Keep a stem to one to three sentences, under 55 words, and each part under 38.
Tables have a dark heading row. Use two to six columns, with units in the headings.
Set answerLines to two per mark, and 18 to 20 for the longest answer.
In the scheme keep one creditable point to a line of under 18 words, so that marks match windows.`,
};
