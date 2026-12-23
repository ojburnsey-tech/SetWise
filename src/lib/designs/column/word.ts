import { fit } from "../kit";
import { cell, fieldRow, gap, grid, row, rule, text } from "../word-kit";
import { RIGHT, crestLine } from "../word-parts";
import { headRow, wordPage, worth } from "../word-page";

const BLUE = "#1E3FBF";
const PALE = "#E8ECFA";

export const columnWord = wordPage({
  font: { name: "Figtree", files: "Figtree" }, size: 10.8, title: 15, ink: "#14182B", grey: "#5A617C", line: "#A9B0CC", accent: BLUE, side: 40, label: 20,
  table: { head: BLUE, headFill: PALE, rowRule: rule(0.9, "#A9B0CC") },
  panel: { fill: PALE },
  level: rule(0.9, "#A9B0CC"),
  denied: "#B3261E",
  fields: false,
  opening: ({ c, scheme, width, body, bold }) => {
    const left = scheme ? width : 206;
    const white = { ...body, color: "#FFFFFF" };
    const strong = { ...bold, color: "#FFFFFF" };
    const cover = cell([
      text(scheme ? `${c.subject} mark scheme` : c.subject, white, { after: 5 }),
      text(c.content.title, { ...strong, size: fit(c.content.title, scheme ? [[40, 26]] : [[36, 27], [60, 22]], 18) }, { line: 1, after: 7 }),
      text(c.content.unitLabel, white, { after: 22 }),
      text(worth(c.content.totalMarks), { ...strong, size: 13 }),
      text(`${c.content.minutes} minutes`, { ...strong, size: 13 }),
    ], { width: left, fill: BLUE, pad: { top: 18, bottom: 16, left: 16, right: 14 } });
    if (scheme) return [grid([row([cover])], [left])];
    const right = width - left;
    return [
      grid([row([cover, cell([
        ...crestLine(c, 50, { after: 4 }),
        ...(c.school ? [text(c.school, bold)] : []),
        ...["Name", "Class", "Date"].flatMap((n) => [fieldRow([[n, 1]], right - 20, { ...body, size: 9.6, color: "#5A617C" }, "#14182B"), gap(2)]),
      ], { width: right, pad: { left: 18 } })])], [left, right]),
      gap(12),
    ];
  },
  head: (q, { c, width, body, bold }) => [headRow([
    [[text(`${q.number}`, { ...bold, color: BLUE, size: 25 }, { line: 0.9, keep: true })], q.number > 9 ? 40 : 26, { bottom: rule(1.2, BLUE) }],
    [[text(q.topic, { ...bold, size: 14 * c.k }, { line: 1, keep: true })], width - (q.number > 9 ? 40 : 26) - 74 * c.k, { bottom: rule(1.2, BLUE) }],
    [[text(worth(q.marks), { ...body, size: 10 * c.k, color: "#5A617C" }, { ...RIGHT, keep: true })], 74 * c.k, { bottom: rule(1.2, BLUE) }],
  ])],
  parts: ({ c, scheme, bold }) => scheme ? {} : {
    beside: { width: 206, rule: rule(1.2, BLUE) },
    marks: (n) => [text(worth(n), { ...bold, color: BLUE, size: 10 * c.k }, { before: 2 })],
  },
});
