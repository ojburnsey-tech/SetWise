import type { DesignWriter } from "../writer-type";

export const airmailWriter: DesignWriter = {
  plan: `The paper opens as an airmail envelope with the title where the sender's details go, the total on a stamp and the minutes in a postmark. Keep the title under 40 characters.
Aim for three to seven questions. Each one starts with a numbered stamp beside its topic and stem.
Keep each topic name under 42 characters.
Give two plain instructions of under 14 words each. The marks and minutes are on the envelope, so do not repeat them.
Where the subject allows it, build the paper around one invented place, with a source of two short paragraphs and one table of figures. Make up the name and the numbers, and check that the numbers agree.`,
  question: `The stem prints beside the stamp in a column about 70 characters wide. Keep it to one to three sentences, under 50 words.
Marks for each part print in a ring, so do not write them in the text.
Tables have a ruled border. Use two to five columns, with units in the headings.
Set answerLines to two per mark, or 18 to 20 for the longest answer.
Refer to a place or source by name, never as "the letter" or "the envelope". In the scheme keep one creditable point to a line of under 18 words.`,
};
