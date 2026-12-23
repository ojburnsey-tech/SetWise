import { outlineOf } from "../kit";
import { gap, rule, text } from "../word-kit";
import { RIGHT } from "../word-parts";
import { headRow, masthead, pic, wordPage, worth } from "../word-page";
import { LEAVES, STEM, branch } from "./art";

const PALE = "#F0F5EA";

export const sprigWord = wordPage({
  font: { name: "Alegreya Sans", files: "AlegreyaSans" }, size: 12.6, title: 17, ink: "#1E2A22", grey: "#5D6B60", line: "#A5B3A6", accent: STEM, side: 54,
  table: { head: STEM, topRule: rule(1.8, STEM), rowRule: rule(0.8, "#A5B3A6") },
  panel: { fill: PALE },
  denied: "#A03D2A",
  extra: ["Each leaf is one mark."],
  art: (c) => [["front", branch(outlineOf(c.content), 487, 132, 0, 13)], ...c.content.questions.map((q): [string, ReturnType<typeof branch>] => [`q${q.number}`, branch(outlineOf(c.content), 487, 30, q.number, 1.6)])],
  opening: (kit) => [masthead(kit, { sizes: [[28, 40], [52, 31], [74, 26]], least: 21, accent: STEM }), ...(kit.scheme ? [] : [gap(8), pic(kit, "front")])],
  head: (q, kit) => {
    const { c, width, body, bold } = kit;
    const wide = q.number > 9 ? 44 : 28;
    return [headRow([
      [[text(`${q.number}`, { ...bold, color: LEAVES[(q.number - 1) % LEAVES.length], size: 29 }, { line: 0.9, keep: true })], wide],
      [[text(q.topic, { ...bold, size: 17 * c.k }, { line: 1, keep: true })], width - wide - 74 * c.k],
      [[text(worth(q.marks), { ...body, size: 11.4 * c.k, color: "#5D6B60" }, { ...RIGHT, keep: true })], 74 * c.k],
    ]), pic(kit, `q${q.number}`, { keep: true })];
  },
});
