import { outlineOf } from "../kit";
import { gap, rule, text } from "../word-kit";
import { card, headRow, masthead, pic, wordPage, worth } from "../word-page";
import { GOLD, NIGHT, chart, sky } from "./art";

const HAZE = "#EDEFFA";

export const constellationWord = wordPage({
  font: { name: "Spectral", files: "Spectral" }, size: 11, title: 15, ink: "#171A33", grey: "#5C6188", line: "#A3A8C9", accent: NIGHT, side: 48, total: false,
  table: { head: NIGHT, altFill: HAZE, topRule: rule(1.6, NIGHT), headRule: rule(0.8, NIGHT) },
  panel: { fill: HAZE },
  denied: "#A3283F",
  art: (c) => [["front", sky(outlineOf(c.content), 459, 176, 24)], ...c.content.questions.map((q): [string, ReturnType<typeof chart>] => [`q${q.number}`, chart(outlineOf(c.content), q.number, 92, 42)])],
  opening: (kit) => [
    card(kit, NIGHT, [masthead(kit, { sizes: [[24, 32], [48, 26]], least: 19, accent: GOLD, ink: "#FFFFFF", width: kit.width - 40 }), ...(kit.scheme ? [] : [gap(4), pic(kit, "front")])]),
    gap(10),
  ],
  head: (q, kit) => {
    const { c, width, body, bold } = kit;
    const wide = q.number > 9 ? 44 : 30;
    return [headRow([
      [[pic(kit, `q${q.number}`, { keep: true })], 104],
      [[text(`${q.number}`, { ...bold, color: NIGHT, size: 27 }, { line: 0.9, keep: true })], wide],
      [[text(q.topic, { ...bold, size: 15 * c.k }, { line: 0.95, keep: true }), text(worth(q.marks), { ...body, size: 10 * c.k, color: "#5C6188" }, { line: 1, keep: true })], width - 104 - wide],
    ])];
  },
});
