import { fit } from "../kit";
import { pinned } from "../word-art";
import { cell, gap, grid, para, row, rule, text } from "../word-kit";
import { crestLine } from "../word-parts";
import { CENTRE, wordPage, worth } from "../word-page";
import { marbled } from "./art";

const CLARET = "#7A2331";
const CREAM = "#FBF5E8";
const double = rule(1.6, CLARET, "double");
const round = { top: double, bottom: double, left: double, right: double };

export const marbleWord = wordPage({
  font: { name: "Crimson Pro", files: "CrimsonPro" }, size: 12.6, title: 16.5, ink: "#241A17", grey: "#6B5C55", line: "#B3A399", accent: CLARET, side: 56, label: 24, total: false,
  table: { topRule: rule(1.2, CLARET), headRule: rule(0.7, CLARET) },
  panel: { fill: CREAM },
  denied: CLARET,
  art: (c, scheme) => [["top", marbled(595.28, scheme ? 78 : 150, 21, 7.6)]],
  opening: ({ c, scheme, width, body, bold, pics }) => [
    para([pinned(pics.get("top")!, 16)], { line: 1 }),
    grid([row([cell([
      ...(scheme ? [] : crestLine(c, 44, { ...CENTRE, after: 4 })),
      text(scheme ? `${c.subject} mark scheme` : c.subject, { ...bold, color: CLARET }, { ...CENTRE, after: 2 }),
      text(c.content.title, { ...bold, size: fit(c.content.title, [[24, 32], [50, 25]], 20) }, { ...CENTRE, line: 0.95, after: 5 }),
      text(c.content.unitLabel, body, CENTRE),
      ...(c.school ? [text(c.school, body, CENTRE)] : []),
      text(`${worth(c.content.totalMarks)}, ${c.content.minutes} minutes`, bold, { ...CENTRE, before: 4 }),
    ], { width: width - 80, fill: CREAM, borders: round, pad: { top: 12, bottom: 12, left: 18, right: 18 } })])], [width - 80], CENTRE),
    gap(scheme ? 4 : 10),
  ],
  head: (q, { c, body, bold }) => [
    text(`${q.number}`, { ...bold, color: CLARET, size: 24 }, { ...CENTRE, line: 0.9, keep: true, border: { bottom: { ...double, space: 4 } } }),
    text(q.topic, { ...bold, size: 16.5 * c.k }, { ...CENTRE, line: 0.95, before: 7, keep: true }),
    text(worth(q.marks), { ...body, size: 11.4 * c.k, color: "#6B5C55" }, { ...CENTRE, line: 1, keep: true }),
  ],
});
