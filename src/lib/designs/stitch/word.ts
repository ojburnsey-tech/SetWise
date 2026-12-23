import { gap, rule, text } from "../word-kit";
import { headRow, masthead, pic, wordPage, worth } from "../word-page";
import { gridWords } from "../words";
import { BLUE, RED, sampler, stitched } from "./art";

const WEAVE = "#F1E9D6";
const sewn = rule(1.4, RED, "dashed");

export const stitchWord = wordPage({
  font: { name: "Bitter", files: "Bitter" }, size: 10.6, title: 14.6, ink: "#22252B", grey: "#645F57", line: "#8FA3B8", accent: BLUE, side: 52,
  table: { head: BLUE, headFill: WEAVE, outer: sewn, topRule: sewn },
  panel: { border: rule(1.2, BLUE, "dashed") },
  level: rule(1, "#8FA3B8", "dashed"),
  denied: RED,
  art: (c) => [["front", sampler(gridWords(c.content.title), 491)], ...c.content.questions.map((q): [string, ReturnType<typeof stitched>] => [`q${q.number}`, stitched(q.number, 5)])],
  opening: (kit) => [...(kit.scheme ? [] : [pic(kit, "front"), gap(12)]), masthead(kit, { sizes: [[28, 29], [54, 23]], least: 18, accent: RED, title: 17 }), gap(6)],
  head: (q, kit) => {
    const { c, width, body, bold } = kit;
    const wide = kit.pics.get(`q${q.number}`)!.width + 14;
    return [headRow([
      [[pic(kit, `q${q.number}`, { keep: true })], wide],
      [[text(q.topic, { ...bold, size: 14.6 * c.k }, { line: 1, keep: true }), text(worth(q.marks), { ...body, size: 9.8 * c.k, color: "#645F57" }, { line: 1, keep: true })], width - wide],
    ])];
  },
  parts: () => ({ leader: "hyphen" }),
});
