import { printQuestion, type DesignContext } from "../kit";
import type { Art } from "../art";
import { cell, gap, grid, row, rule, text } from "../word-kit";
import { RIGHT } from "../word-parts";
import { card, headRow, masthead, pic, wordPage, worth } from "../word-page";
import { gridWords } from "../words";
import { AMBER, BOARD, creases, flaps, sign } from "./art";

const PALE = "#F1F1F3";
const two = (n: number) => `${n}`.padStart(2, "0");
const board = (digits: string, w: number, h: number, ink: string): Art => {
  const art = flaps(digits, w, h, ink, 2);
  const lines = creases(art, 1);
  return { ...art, shapes: [...art.shapes, ...lines.shapes] };
};

function drawn(c: DesignContext): [string, Art][] {
  const all = c.content.questions.map(printQuestion);
  return [
    ["title", sign(gridWords(c.content.title), 463)],
    ...all.flatMap((q): [string, Art][] => [
      [`q${q.number}`, board(two(q.number), 19, 28, AMBER)],
      [`n${q.number}`, board(two(q.number), 11, 16, AMBER)],
      [`m${q.marks}`, board(two(q.marks), 11, 16, "#FFFFFF")],
    ]),
  ];
}

export const flapWord = wordPage({
  font: { name: "Work Sans", files: "WorkSans", heavy: "ArchivoNarrow-Bold" }, size: 10.6, title: 14.6, ink: "#1B1C20", grey: "#5F626B", line: "#A6A8B0", accent: "#1B1C20", side: 46,
  table: { head: AMBER, headFill: BOARD, outer: rule(2, BOARD), rowRule: rule(1.2, BOARD) },
  panel: { fill: PALE },
  denied: "#B3261E",
  art: drawn,
  opening: (kit) => {
    const { c, scheme, width, body } = kit;
    const inner = width - 40;
    const cols = [36, inner - 118, 36, 46];
    const top = { top: rule(0.8, "#4A4D55") };
    const white = { ...body, color: "#FFFFFF" };
    return [
      card(kit, BOARD, [
        masthead(kit, { sizes: [[60, 15]], least: 13, accent: AMBER, ink: "#FFFFFF", width: inner, title: 15 }),
        gap(10),
        pic(kit, "title"),
        ...(scheme ? [] : [gap(12), grid(c.content.questions.map(printQuestion).map((q) => row([
          cell([pic(kit, `n${q.number}`)], { width: cols[0], borders: top, middle: true }),
          cell([text(q.topic, white, { line: 1 })], { width: cols[1], borders: top, middle: true }),
          cell([pic(kit, `m${q.marks}`)], { width: cols[2], borders: top, middle: true }),
          cell([text(q.marks === 1 ? "mark" : "marks", { ...white, size: 9.6 }, { ...RIGHT, line: 1 })], { width: cols[3], borders: top, middle: true }),
        ], { height: 24, whole: true })), cols)]),
      ]),
      gap(10),
    ];
  },
  head: (q, kit) => {
    const { c, width, body, bold } = kit;
    return [headRow([
      [[pic(kit, `q${q.number}`, { keep: true })], 56],
      [[text(q.topic, { ...bold, size: 14.6 * c.k }, { line: 1, keep: true })], width - 56 - 74 * c.k],
      [[text(worth(q.marks), { ...body, size: 10 * c.k, color: "#5F626B" }, { ...RIGHT, keep: true })], 74 * c.k],
    ])];
  },
});
