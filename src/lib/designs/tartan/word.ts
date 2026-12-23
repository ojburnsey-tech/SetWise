import { outlineOf } from "../kit";
import { pinned } from "../word-art";
import { gap, para, rule, text } from "../word-kit";
import { RIGHT } from "../word-parts";
import { headRow, masthead, pic, wordPage, worth } from "../word-page";
import { THREADS, tartan } from "./art";

const WOOL = "#F4EBD8";
const NAVY = THREADS[2];

export const tartanWord = wordPage({
  font: { name: "Zilla Slab", files: "ZillaSlab" }, size: 11.8, title: 16, ink: "#1D1B22", grey: "#605B66", line: "#A7A1A6", accent: "#1D1B22", side: 50,
  table: { head: "#FFFFFF", headFill: NAVY, altFill: WOOL, topRule: rule(1.4, NAVY) },
  panel: { fill: WOOL },
  denied: "#B3202A",
  art: (c, scheme) => [
    ["top", tartan(outlineOf(c.content), 595.28, scheme ? 74 : 190, 210, 1.5)],
    ["ribbon", tartan(outlineOf(c.content), 495, 11, 190, 1.1)],
  ],
  opening: (kit) => [para([pinned(kit.pics.get("top")!, 14)], { line: 1 }), masthead(kit, { sizes: [[28, 34], [54, 27]], least: 20, accent: "#B3202A" }), gap(6)],
  head: (q, kit) => {
    const { c, width, body, bold } = kit;
    const wide = q.number > 9 ? 46 : 30;
    return [pic(kit, "ribbon", { keep: true }), headRow([
      [[text(`${q.number}`, { ...bold, color: THREADS[(q.number - 1) % THREADS.length], size: 31 }, { line: 0.9, keep: true })], wide],
      [[text(q.topic, { ...bold, size: 16 * c.k }, { line: 1, keep: true })], width - wide - 74 * c.k],
      [[text(worth(q.marks), { ...body, size: 11 * c.k, color: "#605B66" }, { ...RIGHT, keep: true })], 74 * c.k],
    ])];
  },
});
