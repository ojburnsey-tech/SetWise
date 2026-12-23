import type { DesignContext } from "../kit";
import { markWord, plainLabel } from "../kit";
import type { Art } from "../art";
import { drawAll, placed, type Drawn } from "../word-art";
import { cell, footer, fieldRow, gap, grid, para, row, rule, text, type Block, type RunLook, type WordDesign } from "../word-kit";
import { RIGHT, crestLine, questionBlocks, schemeBlocks, sourceBlocks, type PartLook } from "../word-parts";

const F = "Source Serif 4";
const INK = "#1C1A17";
const BRONZE = "#8F6200";
const GREY = "#625C53";
const LINE = "#9C958A";
const PALE = "#F3EFE6";
const WIDTH = 491;

type Braces = Map<"left" | "right" | "tall", Drawn>;

function curly(height: number, curl: number, left: boolean): Art {
  const x = (value: number) => (left ? 12 - value : value) + 0.5;
  const mid = height / 2;
  const nib = curl * 0.85;
  const d = `M${x(0)} 1 C${x(4.6)} 1 ${x(6)} ${curl * 0.35} ${x(6)} ${curl} L${x(6)} ${mid - nib} C${x(6)} ${mid - nib * 0.3} ${x(7.4)} ${mid} ${x(12)} ${mid} C${x(7.4)} ${mid} ${x(6)} ${mid + nib * 0.3} ${x(6)} ${mid + nib} L${x(6)} ${height - curl} C${x(6)} ${height - curl * 0.35} ${x(4.6)} ${height - 1} ${x(0)} ${height - 1}`;
  return { width: 13, height, shapes: [{ d, stroke: BRONZE, width: 1.3 }] };
}

const braces = (): Promise<Braces> => drawAll([["left", curly(38, 9, true)], ["right", curly(38, 9, false)], ["tall", curly(128, 18, false)]] as const);

function looks(k: number, art: Braces, scheme: boolean): PartLook {
  const body: RunLook = { font: F, size: 11.2 * k, color: INK };
  const bold: RunLook = { ...body, bold: true };
  const worth = scheme ? 56 * k : 26 + 44 * k;
  return {
    cols: [24, WIDTH - 24 - worth, worth],
    body,
    bold,
    small: { ...body, size: 10.4 * k },
    title: { ...bold, size: 10.6 * k },
    line: LINE,
    height: 24.5 * k,
    table: { caption: { ...bold, size: 10.6 * k }, head: { ...bold, size: 9.8 * k }, cell: { ...body, size: 10.4 * k }, topRule: rule(1.2, INK), headRule: rule(0.7, INK) },
    code: { fill: PALE, size: 8.4 * k },
    head: (q) => [grid([row([
      cell([text(`${q.number}`, { ...bold, size: 26, color: BRONZE }, { line: 0.9, keep: true })], { width: 32, middle: true }),
      cell([para([placed(art.get("left")!)], { line: 1, keep: true })], { width: 20, middle: true }),
      cell([text(q.topic, { ...bold, size: 15 * k }, { line: 1, keep: true }), text(`${q.marks} ${markWord(q.marks)}`, { ...body, size: 9.8 * k, color: GREY }, { line: 1, keep: true })], { width: WIDTH - 52, middle: true }),
    ], { whole: true })], [32, 20, WIDTH - 52])],
    label: (label) => [text(plainLabel(label), { ...bold, color: BRONZE })],
    marks: (marks) => scheme ? [text(`${marks} ${markWord(marks)}`, { ...bold, size: 10.4 * k }, RIGHT)] : [grid([row([
      cell([para([placed(art.get("right")!)], { line: 1 })], { width: 18, middle: true }),
      cell([text(`${marks}`, { ...bold, size: 15 * k }, { line: 0.85 }), text(markWord(marks), { ...body, size: 9.2 * k, color: GREY }, { line: 0.85 })], { width: worth - 26, middle: true }),
    ])], [18, worth - 26], { indent: 8 })],
    level: { rule: rule(0.7, LINE) },
    model: { fill: PALE },
    denied: BRONZE,
  };
}

function opening(c: DesignContext, art: Braces, scheme: boolean): Block[] {
  const { title, unitLabel, totalMarks, minutes, instructions } = c.content;
  const body: RunLook = { font: F, size: 11, color: INK };
  const bold: RunLook = { ...body, bold: true };
  return [
    ...crestLine(c, 46, { after: 4 }),
    ...(c.school ? [text(c.school, body, { after: 14 })] : []),
    grid([row([
      cell([
        text(scheme ? `${c.subject} mark scheme` : c.subject, { ...bold, size: 11.4, color: BRONZE }, { after: 4 }),
        text(title, { ...bold, size: title.length > 60 ? 21 : title.length > 30 ? 27 : 34 }, { line: 0.95, after: 6 }),
        text(unitLabel, body),
      ], { width: WIDTH - 136, middle: true, pad: { right: 12 } }),
      cell([para([placed(art.get("tall")!)], { line: 1 })], { width: 24, middle: true }),
      cell([text(`${totalMarks} ${markWord(totalMarks)}`, { ...bold, size: 20 }, { line: 1 }), text(`${minutes} minutes`, { ...body, size: 13 }, { line: 1 })], { width: 112, middle: true }),
    ])], [WIDTH - 136, 24, 112]),
    gap(18),
    ...(scheme ? [] : [
      fieldRow([["Name", 2.4], ["Class", 1], ["Date", 1]], WIDTH, { ...body, size: 9.6, color: GREY }, INK),
      gap(12),
      ...instructions.map((t) => text(t, { ...body, size: 11 * c.k }, { after: 2 })),
      gap(22),
    ]),
  ];
}

const page = { page: { size: { width: 11906, height: 16838 }, margin: { top: 960, bottom: 1140, left: 1160, right: 920, footer: 520 } } };
const foot = (label: string) => footer(label, { font: F, size: 9, color: GREY }, WIDTH);

export const braceWord: WordDesign = {
  fonts: [{ name: F, regular: "SourceSerif4-Regular", bold: "SourceSerif4-Bold" }],
  body: { font: F, size: 11.2 },
  paper: async (c) => {
    const art = await braces();
    const look = looks(c.k, art, false);
    return [{ properties: page, footers: { default: foot(c.content.title) }, children: [...opening(c, art, false), ...sourceBlocks(c, look, { ...look.bold, size: 16 * c.k }, WIDTH), ...questionBlocks(c, look), text("End of questions", { ...look.body, size: 9, color: GREY })] }];
  },
  scheme: async (c) => {
    const art = await braces();
    return [{ properties: page, footers: { default: foot(`Mark scheme: ${c.content.title}`) }, children: [...opening(c, art, true), ...schemeBlocks(c, looks(c.k, art, true))] }];
  },
};
