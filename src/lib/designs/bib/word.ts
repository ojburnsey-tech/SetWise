import { AlignmentType } from "docx";
import { markWord, plainLabel, type DesignContext } from "../kit";
import { cell, footer, gap, grid, row, rule, text, type Block, type RunLook, type WordDesign } from "../word-kit";
import { RIGHT, crestLine, questionBlocks, schemeBlocks, sourceBlocks, spoken, type PartLook } from "../word-parts";

const F = "Saira";
const H = "Saira Black";
const INK = "#121212";
const LIME = "#CBE600";
const TRACK = "#D9DBD0";
const DONE = "#8C8F84";
const GREY = "#5A5D52";
const WIDTH = 519;
const CENTRE = { align: AlignmentType.CENTER };
const box = rule(1.6, INK);
const around = { top: box, bottom: box, left: box, right: box };

function track(from: number, marks: number, total: number, width: number): Block {
  const parts = [[from, DONE], [marks, INK], [Math.max(0, total - from - marks), TRACK]].filter(([value]) => value) as [number, string][];
  const widths = parts.map(([value]) => (width * value) / Math.max(1, total));
  return grid([row(parts.map(([, fill], i) => cell([gap(1)], { width: widths[i], fill })), { height: 7, exact: true, whole: true })], widths);
}

function looks(k: number, c: DesignContext): PartLook {
  const body: RunLook = { font: F, size: 11 * k, color: INK };
  const bold: RunLook = { ...body, bold: true };
  const heavy: RunLook = { font: H, size: 14 * k, color: INK };
  const before = new Map<number, number>();
  c.content.questions.reduce((total, q) => {
    before.set(q.number, total);
    return total + q.parts.reduce((a, p) => a + p.marks, 0);
  }, 0);
  const wide = WIDTH - 74;
  return {
    cols: [28, WIDTH - 28 - 36 * k, 36 * k],
    body,
    bold,
    small: { ...body, size: 10.4 * k },
    title: { ...bold, size: 11 * k },
    line: DONE,
    height: 24.5 * k,
    table: { caption: { ...bold, size: 11 * k }, head: { ...bold, size: 9.6 * k }, cell: { ...body, size: 10.4 * k }, headFill: LIME, rowRule: rule(0.8, INK) },
    code: { fill: "#F1F2EA", size: 8.4 * k },
    head: (q) => {
      const from = before.get(q.number) ?? 0;
      const total = c.content.totalMarks;
      return [grid([row([
        cell([text(`${q.number}`, { ...heavy, size: 25 }, { ...CENTRE, line: 0.85, keep: true })], { width: 60, fill: LIME, borders: around, middle: true }),
        cell([
          grid([row([cell([text(q.topic, { ...heavy, size: 15 * k }, { line: 0.95, keep: true })], { width: wide - 70 * k }), cell([text(`${q.marks} ${markWord(q.marks)}`, bold, { ...RIGHT, keep: true })], { width: 70 * k })])], [wide - 70 * k, 70 * k]),
          gap(2, true),
          track(from, q.marks, total, wide),
          text(`Takes you to ${from + q.marks} of ${total} marks`, { ...body, size: 8.8, color: GREY }, { keep: true, line: 1 }),
        ], { width: WIDTH - 60, pad: { left: 14 } }),
      ], { whole: true, height: 44 })], [60, WIDTH - 60])];
    },
    label: (label) => [text(plainLabel(label), { ...bold, size: 13 * k }, { line: 1 })],
    marks: (marks) => [text(`${marks}`, heavy, { ...RIGHT, line: 0.95 })],
    level: { rule: rule(0.8, INK) },
    model: { borders: around },
  };
}

function opening(c: DesignContext): Block[] {
  const { body, bold } = looks(1, c);
  const { title, unitLabel, totalMarks, minutes, instructions } = c.content;
  const heavy: RunLook = { font: H, size: 14, color: INK };
  const edge = { left: rule(2.4, INK), right: rule(2.4, INK) };
  const names: [string, number][] = [["Name", 2.4], ["Class", 1], ["Date", 1]];
  const widths = names.map(([, share]) => (WIDTH * share) / 4.4);
  const crest = crestLine(c, 48, CENTRE);
  return [
    grid([
      row([cell([text(title, { ...heavy, size: title.length > 44 ? 20 : title.length > 22 ? 27 : 35 }, { ...CENTRE, line: 0.95 })], { width: WIDTH, span: 2, fill: LIME, middle: true, pad: { top: 8, bottom: 8, left: 20, right: 20 }, borders: { ...edge, top: rule(2.4, INK) } })]),
      row([
        cell([text(`${totalMarks}`, { ...heavy, size: 140 }, { ...RIGHT, line: 0.72 })], { width: WIDTH * 0.56, middle: true, borders: { left: edge.left }, pad: { right: 12 } }),
        cell([...crest, text(markWord(totalMarks), { ...bold, size: 23 }, { line: 0.95 }), text(`in ${minutes} minutes`, { ...body, size: 23 }, { line: 0.95 })], { width: WIDTH * 0.44, middle: true, borders: { right: edge.right } }),
      ], { height: 150 }),
      row([cell([text(c.subject, { ...bold, size: 14, color: "#FFFFFF" }, CENTRE), text(unitLabel, { ...body, size: 10.4, color: "#FFFFFF" }, CENTRE), ...(c.school ? [text(c.school, { ...bold, size: 10.4, color: LIME }, CENTRE)] : [])], { width: WIDTH, span: 2, fill: INK, pad: { top: 7, bottom: 8 }, borders: { ...edge, bottom: rule(2.4, INK) } })]),
    ], [WIDTH * 0.56, WIDTH * 0.44]),
    gap(16),
    grid([row(names.map(([name], i) => cell([text(name, { ...bold, size: 9.4 })], { width: widths[i], borders: around, pad: { top: 3, left: 7 } })), { height: 38 })], widths),
    gap(10),
    ...instructions.map((t) => text(t, { ...body, size: 11 * c.k }, { after: 2 })),
    gap(20),
  ];
}

function schemeHead(c: DesignContext): Block[] {
  const { body, bold } = looks(1, c);
  const title = c.content.title;
  return [grid([row([cell([
    text(`${c.subject} mark scheme`, { ...bold, size: 11.4 }),
    text(title, { font: H, size: title.length > 60 ? 17 : title.length > 30 ? 21 : 28, color: INK }, { line: 0.95, after: 3 }),
    text(c.content.unitLabel, { ...body, size: 10.4 }),
    text(spoken(c, " in "), { ...bold, size: 10.4 }),
  ], { width: WIDTH, fill: LIME, borders: around, pad: { top: 9, bottom: 9, left: 18, right: 18 } })])], [WIDTH]), gap(18)];
}

const page = { page: { size: { width: 11906, height: 16838 }, margin: { top: 760, bottom: 1000, left: 760, right: 760, footer: 440 } } };
const foot = (label: string) => footer(label, { font: F, size: 9, color: GREY }, WIDTH, false);

export const bibWord: WordDesign = {
  fonts: [{ name: F, regular: "Saira-Regular", bold: "Saira-Bold" }, { name: H, regular: "Saira-Black" }],
  body: { font: F, size: 11 },
  paper: (c) => {
    const look = looks(c.k, c);
    return [{ properties: page, footers: { default: foot(c.content.title) }, children: [...opening(c), ...sourceBlocks(c, look, { font: H, size: 18 * c.k, color: INK }, WIDTH), ...questionBlocks(c, look), text("End of questions", { ...looks(1, c).bold, size: 9.4 })] }];
  },
  scheme: (c) => [{ properties: page, footers: { default: foot(`Mark scheme: ${c.content.title}`) }, children: [...schemeHead(c), ...schemeBlocks(c, looks(c.k, c))] }],
};
