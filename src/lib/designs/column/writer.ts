import type { DesignWriter } from "../writer-type";

export const columnWriter: DesignWriter = {
  plan: `Questions run down a narrow column on the left and pupils answer beside them on the right.
Keep the title under 36 characters, because it is set large in a narrow panel.
Aim for three to seven questions. Keep each topic name under 32 characters, so that it takes no more than two short lines.
Give two plain instructions of under 12 words each. The marks and minutes are already in the panel.`,
  question: `The question column holds about 32 characters a line, so write short. Keep a stem under 35 words and each part under 25.
Put figures, quotations and longer information in a table or a source, which print across the full width.
Avoid long unbroken strings such as web addresses or long formulas inside a part.
Set answerLines to two per mark, because the answer column is narrower than usual, up to 22 for the longest answer.
In the scheme, which prints across the full width, keep one creditable point to a line of under 18 words.`,
};
