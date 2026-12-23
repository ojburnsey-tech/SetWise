import { plainLabel } from "../kit";
import { cell, gap, grid, row, rule, text } from "../word-kit";
import { RIGHT } from "../word-parts";
import { CENTRE, headRow, masthead, pic, wordPage, worth } from "../word-page";
import { gridWords } from "../words";
import { crossword } from "./art";

const INK = "#111111";
const edge = rule(1.4, INK);
const thin = rule(0.8, INK);
const round = { top: edge, bottom: edge, left: edge, right: edge };

export const crosswordWord = wordPage({
  font: { name: "Libre Franklin", files: "LibreFranklin" }, size: 10.6, title: 14, ink: INK, grey: "#555555", line: "#9B9B9B", accent: INK, side: 50, label: 28,
  table: { head: "#FFFFFF", headFill: INK, outer: edge, rowRule: thin, columnRule: thin },
  panel: { border: edge },
  level: thin,
  source: { width: 0, borders: round, pad: { top: 12, bottom: 6, left: 14, right: 14 } },
  art: (c) => [["front", crossword(gridWords(c.content.title), 495, 230)]],
  opening: (kit) => [
    kit.scheme ? grid([row([cell([], { width: kit.width, fill: INK })], { height: 12 })], [kit.width]) : pic(kit, "front"),
    gap(12),
    masthead(kit, { sizes: [[30, 29], [56, 23]], least: 18, title: 17 }),
    gap(6),
  ],
  head: (q, { c, width, body, bold }) => [headRow([
    [[gap(1, true)], 9, undefined, INK],
    [[text(`${q.number}`, { ...bold, size: 19 }, { ...CENTRE, line: 1, keep: true })], 34, { top: edge, bottom: edge }],
    [[gap(1, true)], 9, undefined, INK],
    [[text(`   ${q.topic}`, { ...bold, size: 13.6 * c.k }, { line: 1, keep: true })], width - 52 - 78 * c.k, { top: edge, bottom: edge }],
    [[text(worth(q.marks), { ...body, size: 10 * c.k }, { ...RIGHT, keep: true })], 78 * c.k, { top: edge, bottom: edge, right: edge }, undefined, 10],
  ], 34), gap(3, true)],
  parts: ({ c, bold }) => ({
    label: (label) => [grid([row([cell([text(plainLabel(label), { ...bold, size: 10 * c.k }, { ...CENTRE, line: 1 })], { width: 18 * c.k, borders: round, middle: true })], { height: 17 * c.k })], [18 * c.k])],
    answer: (p, width) => {
      if (p.lines !== 1 || p.marks !== 1 || p.working) return null;
      const n = c.k > 1 ? 14 : 20;
      const each = (width - 2) / n;
      return [gap(7), grid([row(Array.from({ length: n }, () => cell([gap(4)], { width: each, borders: { top: edge, bottom: edge, left: thin, right: thin } })), { height: each })], Array(n).fill(each))];
    },
  }),
});
