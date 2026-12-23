import type { DesignWriter } from "../writer-type";

export const swatchWriter: DesignWriter = {
  plan: `The paper prints as a paint chart. Each question has its own colour, shown as a large chip on the front, and each part has a lighter shade of it. Aim for three to eight questions so every colour is used once.
Keep the title under 36 characters, because it is set very large.
Keep each topic name under 40 characters. It is printed on a narrow label under its chip, so prefer short words.
Give two plain instructions of under 14 words each. The marks and minutes print beside the title.
Never use the printed colours to carry meaning, because many schools print in black and white.`,
  question: `Use two to four parts in most questions, because each part takes a shade on the strip. Give the parts different marks where you can, since a wider shade means more marks.
Begin a part with Draw or Sketch only when pupils should draw. It then prints an empty box in place of lines, and answerLines sets its height: use 10 for a small sketch and 18 for a large one. For writing, set answerLines to two per mark.
Keep a stem under 45 words and each part under 35. Do not refer to a picture, because none is printed. Describe the object or artwork in words.
In the scheme keep one creditable point to a line of under 18 words, and accept any suitable artist, maker or material where the question is open.`,
};
