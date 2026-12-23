import { AlignmentType } from "docx";
import { markWord, plainLabel, type DesignContext } from "../kit";
import { draw, drawAll, pinned, placed, type Drawn } from "../word-art";
import { cell, fieldRow, footer, gap, grid, para, row, rule, text, type Block, type RunLook, type WordDesign } from "../word-kit";
import { RIGHT, crestLine, questionBlocks, schemeBlocks, sourceBlocks, type PartLook } from "../word-parts";
import { INK, JADE, tile, wall } from "./tiles";

const F = "Jost";
const GREY = "#56607A";
const LINE = "#98A0B3";
const WIDTH = 496;

type Tiles = { front: Drawn; each: Map<number, Drawn> };

async function tiles(c: DesignContext, down: number): Promise<Tiles> {
  const front = await draw(wall(c.content, 12, down, 49.7));
  return { front, each: await drawAll(c.content.questions.map((q) => [q.number, tile(q.number, 44)] as const)) };
}

function looks(k: number, art: Tiles): PartLook {
  const body: RunLook = { font: F, size: 11.8 * k, color: INK };
  const bold: RunLook = { ...body, bold: true };
  return {
    cols: [26, WIDTH - 26 - 60 * k, 60 * k],
    body,
    bold,
    small: { ...body, size: 11 * k },
    title: { ...bold, size: 11.4 * k },
    line: LINE,
    height: 24.5 * k,
    table: { caption: { ...bold, size: 11.4 * k }, head: { ...bold, size: 10.2 * k, color: "#FFFFFF" }, cell: { ...body, size: 11 * k }, headFill: JADE, rowRule: rule(1, JADE) },
    code: { fill: "#EEF1F6", size: 8.4 * k },
    head: (q) => [grid([row([
      cell([para([placed(art.each.get(q.number)!)], { line: 1, keep: true })], { width: 44, middle: true }),
      cell([text(`${q.number}`, { ...bold, size: 25, color: "#FFFFFF" }, { line: 0.9, keep: true, align: AlignmentType.CENTER })], { width: 44, fill: INK, middle: true }),
      cell([text(q.topic, { ...bold, size: 16 * k }, { line: 0.95, keep: true }), text(`${q.marks} ${markWord(q.marks)}`, { ...body, size: 10.8 * k, color: GREY }, { line: 0.95, keep: true })], { width: WIDTH - 88, middle: true, pad: { left: 13 } }),
    ], { whole: true, height: 44 })], [44, 44, WIDTH - 88]), gap(4, true)],
    label: (label) => [text(plainLabel(label), bold)],
    marks: (marks) => [text(`${marks} ${markWord(marks)}`, { ...bold, size: 11 * k }, RIGHT)],
    level: { rule: rule(1, LINE) },
    model: { fill: "#FCEEF1" },
    denied: "#A3304A",
  };
}

function opening(c: DesignContext, art: Tiles, scheme: boolean): Block[] {
  const { title, unitLabel, instructions, totalMarks, minutes } = c.content;
  const body: RunLook = { font: F, size: 11.6, color: INK };
  const bold: RunLook = { ...body, bold: true };
  return [
    para([pinned(art.front, 14)], { line: 1 }),
    grid([row([
      cell([
        text(scheme ? `${c.subject} mark scheme` : c.subject, { ...bold, size: 12.4, color: JADE }, { after: 2 }),
        text(title, { ...bold, size: title.length > 52 ? 23 : title.length > 26 ? 29 : 38 }, { line: 0.85, after: 5 }),
        text(unitLabel, body),
        ...(c.school ? [text(c.school, bold)] : []),
      ], { width: WIDTH - 96 }),
      cell([text(`${totalMarks} ${markWord(totalMarks)}`, { ...bold, size: 13 }, RIGHT), text(`${minutes} minutes`, { ...bold, size: 13 }, RIGHT), ...(scheme ? [] : crestLine(c, 52, { ...RIGHT, before: 6 }))], { width: 96 }),
    ])], [WIDTH - 96, 96]),
    gap(scheme ? 20 : 6),
    ...(scheme ? [] : [
      fieldRow([["Name", 2.4], ["Class", 1], ["Date", 1]], WIDTH, { ...body, size: 10.4, color: GREY }, INK),
      gap(10),
      ...instructions.map((t) => text(t, { ...body, size: 11.8 * c.k }, { after: 1 })),
      gap(22),
    ]),
  ];
}

const page = { page: { size: { width: 11906, height: 16838 }, margin: { top: 920, bottom: 1100, left: 992, right: 992, footer: 480 } } };
const foot = (label: string) => footer(label, { font: F, size: 9.6, color: GREY }, WIDTH, false);

export const mosaicWord: WordDesign = {
  fonts: [{ name: F, regular: "Jost-Regular", bold: "Jost-Bold" }],
  body: { font: F, size: 11.8 },
  paper: async (c) => {
    const art = await tiles(c, 5);
    const look = looks(c.k, art);
    return [{ properties: page, footers: { default: foot(c.content.title) }, children: [...opening(c, art, false), ...sourceBlocks(c, look, { ...look.bold, size: 16 * c.k }, WIDTH), ...questionBlocks(c, look), text("End of questions", { ...look.bold, size: 9.6 })] }];
  },
  scheme: async (c) => {
    const art = await tiles(c, 2);
    return [{ properties: page, footers: { default: foot(`Mark scheme: ${c.content.title}`) }, children: [...opening(c, art, true), ...schemeBlocks(c, looks(c.k, art))] }];
  },
};
