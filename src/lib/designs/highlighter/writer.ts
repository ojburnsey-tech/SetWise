import type { DesignWriter } from "../writer-type";

export const highlighterWriter: DesignWriter = {
  plan: `The word that tells pupils what to do is highlighted in every part, and the front page explains each of those words. The app chooses the colours and writes the explanations, so do not explain command words in the instructions.
Use a range of four to seven command words across the paper, chosen from the ones allowed for this subject, and use each one in its usual sense.
Move from short factual parts to longer judgements, so the colours change as the paper gets harder.
Keep the title under 52 characters. It is highlighted too.
Keep each topic name under 42 characters.
Give two instructions of under 14 words each. One of them can be “The highlighted word tells you what kind of answer to write.”`,
  question: `Start each part with its command word wherever the rules above allow it, so the highlight falls at the start of the line. Use one command word in each part.
If a quotation or a sentence of context has to come first, keep it to one line.
Do not use capitals or symbols for emphasis, and do not mention the highlighting.
Keep a stem under 50 words and each part under 35. Tables print as a plain grid of up to five columns.
Set answerLines to two per mark, or 18 to 20 for the longest answer.
In the scheme make sure the credit matches the command word. A part that says explain needs credit for reasons, not only for facts.`,
};
