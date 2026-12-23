import { outlineOf } from "../kit";
import { gap, rule, text } from "../word-kit";
import { headRow, masthead, pic, wordPage, worth } from "../word-page";
import { INK, onePiece, puzzle } from "./art";

const PALE = "#EDF4FD";
const BLUE = "#2A7DE1";

export const jigsawWord = wordPage({
  font: { name: "Nunito", files: "Nunito" }, size: 11.6, title: 16, ink: INK, grey: "#5A657C", line: "#A4AEC2", accent: INK, side: 50, total: false,
  table: { head: "#FFFFFF", headFill: INK, fill: PALE, rowRule: rule(1.6, "#FFFFFF") },
  panel: { fill: PALE },
  denied: "#C2362A",
  art: (c) => [["front", puzzle(outlineOf(c.content), 495, c.content.questions.length <= 3 ? 128 : 200)], ...c.content.questions.map((q): [string, ReturnType<typeof onePiece>] => [`q${q.number}`, onePiece(q.number, 38)])],
  opening: (kit) => [masthead(kit, { sizes: [[26, 34], [52, 27]], least: 20, accent: BLUE }), ...(kit.scheme ? [] : [gap(8), pic(kit, "front"), gap(2)])],
  head: (q, kit) => {
    const { c, width, body, bold } = kit;
    const wide = kit.pics.get(`q${q.number}`)!.width + 10;
    return [headRow([
      [[pic(kit, `q${q.number}`, { keep: true })], wide],
      [[text(q.topic, { ...bold, size: 16 * c.k }, { line: 0.95, keep: true }), text(worth(q.marks), { ...body, size: 10.4 * c.k, color: "#5A657C" }, { line: 1, keep: true })], width - wide],
    ])];
  },
});
