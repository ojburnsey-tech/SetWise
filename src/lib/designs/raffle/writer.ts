import type { DesignWriter } from "../writer-type";

export const raffleWriter: DesignWriter = {
  plan: `The paper prints as a sheet of raffle tickets on landscape paper, two across, with one part on each ticket. Each ticket must make sense if it is cut out and handed to a pupil alone.
Keep the title under 28 characters, because it prints in very heavy lettering. "Code and data quick quiz" is the right length.
Give one instruction, or two if a calculator rule is needed.
Use many small parts instead of a few long ones. Mix quick recall, multiple choice and one-step problems so that neighbouring tickets feel different. Where a question has shared information, keep it to one short stem, table or listing.
Avoid a long source. If one is needed, keep it under 80 words.`,
  question: `Each part is one ticket about 9 cm wide. Write it as a single sentence of under 22 words where you can, and never over 45.
Do not write "using your answer to (a)" or anything else that needs another ticket. Information that all parts need belongs in the stem, which prints on a full-width ticket.
Where a choice suits the task, put four options on their own lines as A, B, C and D. Keep each under 8 words and similar in length. Use answerLines 1 for a choice or one-word answer, 2 for [1] in a sentence and 4 for [2]. Go above 7 only when the task needs it, because the ticket then takes the full width.
Scheme entries print on matching tickets for quick marking. Give the answer first, in as few words as possible, then any alternative to accept.`,
};
