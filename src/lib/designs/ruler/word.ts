import { outlineOf } from "../kit";
import { gap, rule, text } from "../word-kit";
import { RIGHT } from "../word-parts";
import { headRow, masthead, pic, wordPage, worth } from "../word-page";
import { INK, WOOD, stretch, wholeRuler } from "./art";

const PALE = "#FDF6DC";

export const rulerWord = wordPage({
  font: { name: "IBM Plex Sans", files: "IBMPlexSans" }, size: 10.8, title: 14.6, ink: INK, grey: "#5B5B66", line: "#A5A5AE", accent: INK, side: 48,
  table: { headFill: WOOD, rowRule: rule(0.9, INK) },
  panel: { fill: PALE },
  denied: "#A8321D",
  art: (c) => [["front", wholeRuler(outlineOf(c.content), 499, 14)], ...c.content.questions.map((q): [string, ReturnType<typeof stretch>] => [`q${q.number}`, stretch(outlineOf(c.content), q.number, 499)])],
  opening: (kit) => [masthead(kit, { sizes: [[24, 42], [46, 32], [70, 26]], least: 20 }), ...(kit.scheme ? [] : [gap(16), pic(kit, "front"), gap(4)])],
  head: (q, kit) => {
    const { c, width, body, bold } = kit;
    const wide = q.number > 9 ? 40 : 26;
    return [headRow([
      [[text(`${q.number}`, { ...bold, size: 24 }, { line: 0.9, keep: true })], wide],
      [[text(q.topic, { ...bold, size: 14.6 * c.k }, { line: 1, keep: true })], width - wide - 74 * c.k],
      [[text(worth(q.marks), { ...body, size: 10.2 * c.k, color: "#5B5B66" }, { ...RIGHT, keep: true })], 74 * c.k],
    ]), gap(3, true), pic(kit, `q${q.number}`, { keep: true })];
  },
});
