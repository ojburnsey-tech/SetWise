import type { DesignWriter } from "../writer-type";

export const tallyWriter: DesignWriter = {
  plan: `Every mark in the paper prints as a circle. The front lists each question with its circles, and each part shows one circle for every mark it is worth. Pupils use them to count the points they need to make.
This works best with parts worth 1 to 5 marks, so build most of the paper from them. Use one longer part at most, unless the marks you are given need more.
Aim for four to eight questions. Keep each topic name under 34 characters, because it shares a line with its circles.
Keep the title under 24 characters if you can, because it is set very large.
Give two instructions of under 14 words each. One of them can be “Each circle is one mark, so make one point for each circle.”`,
  question: `Write each part so that one mark means one separate point a pupil could write. If a part is worth 3 marks, there should be three clear things to say.
Do not write the marks or mention the circles in the text.
Keep a stem under 45 words and each part under 32.
Tables have rounded corners and a tinted heading row. Use up to seven short columns.
Set answerLines to one or two per mark.
In the scheme each creditable point prints beside a filled circle. Give one line of under 18 words for every mark, and use [1] wherever the marking allows it.`,
};
