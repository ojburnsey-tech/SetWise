import { outlineOf } from "../kit";
import { gap, rule, text } from "../word-kit";
import { RIGHT } from "../word-parts";
import { card, headRow, masthead, pic, wordPage, worth } from "../word-page";
import { NIGHT, SUNSET, skyline, tower } from "./art";

const GLOW = "#FFF1E3";

export const skylineWord = wordPage({
  font: { name: "Outfit", files: "Outfit" }, size: 11.2, title: 15.4, ink: NIGHT, grey: "#655E78", line: "#A9A2BA", accent: NIGHT, side: 46,
  table: { head: "#FFFFFF", headFill: NIGHT, fill: GLOW, rowRule: rule(1.4, "#FFFFFF") },
  panel: { fill: GLOW },
  denied: "#B34A1E",
  extra: ["Each window is one mark. Shade the windows as you finish."],
  art: (c) => [["front", skyline(outlineOf(c.content), 463, 190, 6)], ...c.content.questions.map((q): [string, ReturnType<typeof tower>] => [`q${q.number}`, tower(q.number, q.parts.reduce((n, p) => n + p.marks, 0))])],
  opening: (kit) => [
    card(kit, SUNSET, [masthead(kit, { sizes: [[26, 34], [52, 27]], least: 20, width: kit.width - 40 }), ...(kit.scheme ? [] : [gap(4), pic(kit, "front")])]),
    gap(10),
  ],
  head: (q, kit) => {
    const { c, width, body, bold } = kit;
    const wide = kit.pics.get(`q${q.number}`)!.width + 12;
    const under = { bottom: rule(2.2, NIGHT) };
    return [headRow([
      [[pic(kit, `q${q.number}`, { keep: true })], wide, under],
      [[text(`${q.number}`, { ...bold, color: SUNSET, size: 28 }, { line: 0.9, keep: true })], q.number > 9 ? 42 : 28, under],
      [[text(q.topic, { ...bold, size: 15.4 * c.k }, { line: 1, keep: true })], width - wide - (q.number > 9 ? 42 : 28) - 74 * c.k, under],
      [[text(worth(q.marks), { ...body, size: 10.6 * c.k, color: "#655E78" }, { ...RIGHT, keep: true })], 74 * c.k, under],
    ])];
  },
});
