import { AlignmentType } from "docx";
import { circle, type Art } from "../art";
import { clip, markWord, plainLabel, printQuestion, type DesignContext } from "../kit";
import { drawAll, placed, type Drawn } from "../word-art";
import { cell, fieldRow, footer, gap, grid, para, row, rule, text, type Block, type RunLook, type WordDesign } from "../word-kit";
import { RIGHT, crestLine, questionBlocks, schemeBlocks, sourceBlocks, spoken, type PartLook } from "../word-parts";

const F = "Instrument Sans";
const INK = "#22173A";
const LILAC = "#CDBDF5";
const PALE = "#F0EBFC";
const GREY = "#5F5674";
const LINE = "#A79EBB";
const WIDTH = 503;
const COUNTED = 86;

type Dots = Map<string, Drawn>;

function dots(n: number, across: number, size: number, gapped: number, end: boolean): Art {
  const step = size + gapped;
  const rows = Math.ceil(n / across);
  const width = Math.min(n, across) * step;
  const shapes = Array.from({ length: n }, (_, i) => {
    const line = Math.floor(i / across);
    const short = end && line === rows - 1 ? Math.min(n, across) - (n - line * across) : 0;
    return { d: circle((i % across + short) * step + step / 2, line * step + step / 2, size / 2 - 0.6), fill: "#FFFFFF", stroke: INK, width: 1.1 };
  });
  return { width, height: rows * step, shapes };
}

function counted(c: DesignContext): Promise<Dots> {
  const all = c.content.questions.map(printQuestion);
  const crowded = all.length > 8 || c.content.totalMarks > 80;
  const parts = all.flatMap((q) => q.parts).map((p) => [`p${p.marks}`, p.marks > 20 ? dots(p.marks, 7, 8.4, 3, true) : dots(p.marks, 5, 12, 3.4, true)] as const);
  const front = all.map((q) => [`q${q.marks}`, crowded ? dots(q.marks, 22, 9, 2.4, false) : dots(q.marks, 15, 14, 3.6, false)] as const);
  return drawAll(new Map([...parts, ...front]));
}

function looks(k: number, art: Dots): PartLook {
  const body: RunLook = { font: F, size: 11 * k, color: INK };
  const bold: RunLook = { ...body, bold: true };
  return {
    cols: [30, WIDTH - 30 - COUNTED, COUNTED],
    body,
    bold,
    small: { ...body, size: 10.2 * k },
    title: { ...bold, size: 10.6 * k },
    line: LINE,
    height: 24.5 * k,
    table: { caption: { ...bold, size: 10.6 * k }, head: { ...bold, size: 9.4 * k }, cell: { ...body, size: 10.2 * k }, headFill: LILAC, outer: rule(1.1, INK), rowRule: rule(0.7, LINE) },
    code: { fill: PALE, size: 8.4 * k },
    head: (q) => [grid([row([
      cell([text(`${q.number}`, { ...bold, size: 18, color: "#FFFFFF" }, { line: 1, keep: true, align: AlignmentType.CENTER })], { width: 34, fill: INK, middle: true }),
      cell([text(q.topic, { ...bold, size: 15 * k }, { line: 1, keep: true })], { width: WIDTH - 34 - 74 * k, middle: true, pad: { left: 11 } }),
      cell([text(`${q.marks} ${markWord(q.marks)}`, { ...body, size: 10.2 * k, color: GREY }, { ...RIGHT, keep: true })], { width: 74 * k, middle: true }),
    ], { whole: true, height: 32 })], [34, WIDTH - 34 - 74 * k, 74 * k])],
    label: (label) => [text(plainLabel(label), bold)],
    marks: (marks) => [para([placed(art.get(`p${marks}`)!)], { ...RIGHT, line: 1, before: 1 })],
    level: { rule: rule(0.8, INK) },
    model: { fill: PALE },
  };
}

function opening(c: DesignContext, art: Dots, scheme: boolean): Block[] {
  const { title, unitLabel, instructions, questions } = c.content;
  const body: RunLook = { font: F, size: 10.8, color: INK };
  const bold: RunLook = { ...body, bold: true };
  const inner = WIDTH - 40;
  const top = { top: rule(1.1, INK) };
  const pad = { top: 6, bottom: 3 };
  return [
    grid([row([cell([
      ...(scheme ? [] : crestLine(c, 44, { after: 4 })),
      ...(c.school ? [text(c.school, body, { after: 8 })] : []),
      text(scheme ? `${c.subject} mark scheme` : c.subject, { ...bold, size: 11.6 }, { after: 3 }),
      text(title, { ...bold, size: title.length > 48 ? 23 : title.length > 24 ? 31 : 40 }, { line: 0.95, after: 6 }),
      text(unitLabel, body, { after: 6 }),
      text(spoken(c, ", "), { ...bold, size: 13 }, { after: scheme ? 0 : 12 }),
      ...(scheme ? [] : [grid(questions.map(printQuestion).map((q) => row([
        cell([text(`${q.number}`, { ...bold, size: 12 })], { width: 24, borders: top, pad }),
        cell([text(clip(q.topic, 70), { ...body, size: 10.6 })], { width: 160, borders: top, pad }),
        cell([para([placed(art.get(`q${q.marks}`)!)], { line: 1 })], { width: inner - 184, borders: top, pad }),
      ], { whole: true })), [24, 160, inner - 184])]),
      gap(1),
    ], { width: WIDTH, fill: LILAC, pad: { top: 18, bottom: 14, left: 20, right: 20 } })])], [WIDTH]),
    gap(14),
    ...(scheme ? [] : [
      fieldRow([["Name", 2.4], ["Class", 1], ["Date", 1]], WIDTH, { ...body, size: 9.6, color: GREY }, INK),
      gap(10),
      ...instructions.map((t) => text(t, { ...body, size: 11 * c.k }, { after: 2 })),
      gap(20),
    ]),
  ];
}

const page = { page: { size: { width: 11906, height: 16838 }, margin: { top: 880, bottom: 1100, left: 920, right: 920, footer: 500 } } };
const foot = (label: string) => footer(label, { font: F, size: 9, color: GREY }, WIDTH);

export const tallyWord: WordDesign = {
  fonts: [{ name: F, regular: "InstrumentSans-Regular", bold: "InstrumentSans-Bold" }],
  body: { font: F, size: 11 },
  paper: async (c) => {
    const art = await counted(c);
    const look = looks(c.k, art);
    return [{ properties: page, footers: { default: foot(c.content.title) }, children: [...opening(c, art, false), ...sourceBlocks(c, look, { ...look.bold, size: 15 * c.k }, WIDTH), ...questionBlocks(c, look), text("End of questions", { ...look.body, size: 9, color: GREY })] }];
  },
  scheme: async (c) => {
    const art = await counted(c);
    return [{ properties: page, footers: { default: foot(`Mark scheme: ${c.content.title}`) }, children: [...opening(c, art, true), ...schemeBlocks(c, looks(c.k, art))] }];
  },
};
