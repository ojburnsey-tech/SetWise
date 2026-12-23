import { cell, gap, grid, row, rule, text } from "../word-kit";
import { RIGHT, crestLine } from "../word-parts";
import { fit, plainLabel } from "../kit";
import { CENTRE, headRow, wordPage, worth } from "../word-page";

const GREEN = "#2F6B5E";
const TINT = "#E2EEEA";
const edge = rule(1.2, GREEN);
const round = { top: edge, bottom: edge, left: edge, right: edge };

export const formWord = wordPage({
  font: { name: "Public Sans", files: "PublicSans" }, size: 10.6, title: 13.4, ink: "#12241F", grey: "#48605A", line: "#A9C4BC", accent: GREEN, side: 44, label: 28, marks: 62,
  table: { head: GREEN, headFill: TINT, outer: edge, rowRule: rule(0.8, "#A9C4BC") },
  panel: { border: edge },
  level: rule(0.9, GREEN),
  denied: "#A12A1E",
  fields: false,
  extra: ["Write inside the boxes."],
  source: { width: 0, borders: round, pad: { top: 12, bottom: 6, left: 14, right: 14 } },
  opening: ({ c, scheme, width, body, bold }) => {
    const comb = (n: number) => Array.from({ length: n }, () => cell([gap(18)], { width: 15, borders: round }));
    const space = (w: number) => cell([gap(18)], { width: w });
    const small = { ...body, size: 9, color: "#48605A" };
    const spare = width - 28 * 15 - 10;
    const names = [270, spare / 2, 60, spare / 2 + 10, 90];
    return [
      grid([row([
        cell([
          text(scheme ? `${c.subject} mark scheme` : c.subject, { ...bold, color: GREEN, size: 11 }, { before: 10, after: 4 }),
          text(c.content.title, { ...bold, size: fit(c.content.title, [[34, 28], [60, 23]], 18) }, { line: 1, after: 6 }),
          text(c.content.unitLabel, body),
          ...(c.school ? [text(c.school, body)] : []),
        ], { width: width - 186, borders: { top: rule(6, GREEN) }, pad: { right: 14 } }),
        cell(scheme ? [] : crestLine(c, 52, { before: 12 }), { width: 70, borders: { top: rule(6, GREEN) } }),
        cell([gap(14), grid([row([cell([text(`/ ${c.content.totalMarks}`, { ...bold, size: 17 }, { ...RIGHT, before: 16, after: 4 })], { width: 116, borders: round, pad: { right: 7 } })])], [116]), text(`${c.content.minutes} minutes`, small, { ...RIGHT, before: 4 })], { width: 116, borders: { top: rule(6, GREEN) } }),
      ])], [width - 186, 70, 116]),
      ...(scheme ? [] : [
        gap(16),
        grid([row(["Name", "", "Class", "", "Date"].map((t, i) => cell([text(t, small, { after: 3 })], { width: names[i] })))], names),
        gap(1),
        grid([row([...comb(18), space(spare / 2), ...comb(4), space(spare / 2), ...comb(2), space(5), ...comb(2), space(5), ...comb(2)])], [...Array(18).fill(15), spare / 2, 15, 15, 15, 15, spare / 2, 15, 15, 5, 15, 15, 5, 15, 15]),
        gap(14),
        text("Before you start", bold, { after: 1 }),
      ]),
    ];
  },
  head: (q, { c, width, body, bold }) => [headRow([
    [[text(`  ${q.number}`, { ...bold, color: "#FFFFFF", size: 13 * c.k }, { keep: true })], 34 * c.k, undefined, GREEN],
    [[text(q.topic, { ...bold, color: "#FFFFFF", size: 13 * c.k }, { keep: true })], width - 108 * c.k, undefined, GREEN],
    [[text(worth(q.marks), { ...body, color: "#FFFFFF", size: 10 * c.k }, { ...RIGHT, keep: true })], 74 * c.k, undefined, GREEN, 9],
  ], 28), gap(3, true)],
  parts: ({ c, bold }) => ({
    boxed: edge,
    label: (label) => [grid([row([cell([text(plainLabel(label), { ...bold, color: "#FFFFFF", size: 10 * c.k }, { ...CENTRE, line: 1 })], { width: 18 * c.k, fill: GREEN, middle: true })], { height: 17 * c.k })], [18 * c.k])],
    marks: (n) => [grid([row([cell([text(`/ ${n}`, { ...bold, size: 10.4 * c.k }, { ...RIGHT, line: 1 })], { width: 50 * c.k, borders: round, pad: { right: 6 }, middle: true })], { height: 23 * c.k })], [50 * c.k], { indent: 10 * c.k })],
  }),
});
