import { AlignmentType } from "docx";
import { clip, markWord, plainLabel, schedule, type DesignContext } from "../kit";
import { cell, fieldRow, footer, gap, grid, picture, para, row, rule, text, type Block, type RunLook, type WordDesign } from "../word-kit";
import { RIGHT, questionBlocks, schemeBlocks, sourceBlocks, type PartLook } from "../word-parts";
import { inkOn, pigment, strip } from "./paint";

const F = "Barlow";
const H = "Barlow Condensed";
const INK = "#1A1A1A";
const GREY = "#5F5F5F";
const LINE = "#949494";
const WIDTH = 511;
const LABEL = 40;

function looks(k: number): PartLook {
  const body: RunLook = { font: F, size: 11.4 * k, color: INK };
  const bold: RunLook = { ...body, bold: true };
  const narrow: RunLook = { font: H, size: 19 * k, color: INK, bold: true };
  const chip = 24 * Math.min(k, 1.25);
  return {
    cols: [LABEL, WIDTH - LABEL - 52 * k, 52 * k],
    body,
    bold,
    small: { ...body, size: 10.4 * k },
    title: { ...bold, size: 10.6 * k },
    line: LINE,
    height: 24.5 * k,
    drawing: true,
    table: { caption: { ...bold, size: 10.6 * k }, head: { ...bold, size: 9.8 * k }, cell: { ...body, size: 10.6 * k }, topRule: rule(4, INK), headRule: rule(0.7, LINE), rowRule: rule(0.7, LINE) },
    code: { fill: "#F2F2F2", size: 8.4 * k },
    head: (q) => {
      const shades = strip(q.number, q.parts.length);
      const shares = q.parts.map((p) => Math.max(p.marks, q.marks / 12));
      const total = shares.reduce((a, b) => a + b, 0);
      const widths = shares.map((share) => (WIDTH * share) / total);
      return [
        grid([row([
          cell([text(`${q.number}`, { ...narrow, size: 25 * Math.min(k, 1.2) }, { line: 0.95, keep: true })], { width: LABEL, middle: true }),
          cell([text(q.topic, narrow, { line: 0.95, keep: true })], { width: WIDTH - LABEL - 70 * k, middle: true }),
          cell([text(`${q.marks} ${markWord(q.marks)}`, { ...bold, size: 10.6 * k }, { ...RIGHT, keep: true })], { width: 70 * k, middle: true }),
        ], { whole: true })], [LABEL, WIDTH - LABEL - 70 * k, 70 * k]),
        gap(3, true),
        grid([row(q.parts.map((p, i) => cell(q.parts.length > 1 ? [text(plainLabel(p.label), { ...bold, size: 10.6, color: inkOn(shades[i]) }, { line: 1, keep: true })] : [], { width: widths[i], fill: shades[i], middle: true, pad: { left: 7 } })), { height: 24, whole: true })], widths),
      ];
    },
    label: (label, q) => {
      const shade = strip(q.number, q.parts.length)[Math.max(0, q.parts.findIndex((p) => p.label === label))];
      return [grid([row([cell([text(plainLabel(label), { ...bold, size: 11 * Math.min(k, 1.25), color: inkOn(shade) }, { align: AlignmentType.CENTER, line: 1 })], { width: chip, fill: shade, middle: true })], { height: 21 })], [chip])];
    },
    marks: (marks) => [text(`${marks} ${markWord(marks)}`, { ...body, size: 10 * k, color: GREY }, RIGHT)],
    level: { rule: rule(0.7, LINE) },
    model: { borders: { top: rule(4, INK), bottom: rule(0.7, LINE), left: rule(0.7, LINE), right: rule(0.7, LINE) } },
  };
}

function chart(c: DesignContext): Block[] {
  const { body, bold } = looks(1);
  const all = schedule(c.content);
  const across = all.length <= 5 ? all.length : all.length <= 8 ? 4 : 6;
  const small = across > 5;
  const each = (WIDTH - 9 * (across - 1)) / across;
  const rows = Array.from({ length: Math.ceil(all.length / across) }, (_, r) => Array.from({ length: across }, (_, i) => all[r * across + i]));
  const spaced = (cells: ReturnType<typeof cell>[]) => cells.flatMap((one, i) => (i ? [cell([], { width: 9 }), one] : [one]));
  const widths = Array.from({ length: across * 2 - 1 }, (_, i) => (i % 2 ? 9 : each));
  return rows.flatMap((group) => [
    grid([
      row(spaced(group.map((q) => cell(q ? [text(`${q.number}`, { font: H, bold: true, size: small ? 26 : 50, color: inkOn(pigment(q.number)) }, { line: 0.9, before: small ? 16 : all.length <= 5 ? 96 : 40 })] : [], { width: each, fill: q ? pigment(q.number) : undefined, pad: { left: 7, bottom: 2 } }))), { whole: true }),
      row(spaced(group.map((q) => cell(q ? [text(clip(q.topic, small ? 34 : 60), { ...bold, size: small ? 8.4 : 10 }, { line: 1.05 }), text(`${q.marks} ${markWord(q.marks)}`, { ...body, size: small ? 8.4 : 9.6, color: GREY })] : [], { width: each, pad: { top: 5, bottom: 5 } }))), { whole: true }),
    ], widths),
    gap(6),
  ]);
}

function opening(c: DesignContext, scheme: boolean): Block[] {
  const { body, bold } = looks(1);
  const { title, unitLabel, totalMarks, minutes, instructions } = c.content;
  const crest = picture(c.crest, 54);
  return [
    grid([
      row([cell([text(title, { font: H, bold: true, color: INK, size: title.length > 70 ? 26 : title.length > 36 ? 33 : title.length > 20 ? 45 : 56 }, { line: 0.9 })], { width: WIDTH - 100 }), cell(crest ? [para([crest], RIGHT)] : [], { width: 100 })]),
      row([
        cell([text(scheme ? `${c.subject} mark scheme` : c.subject, bold), text(unitLabel, { ...body, size: 10.6 }), ...(c.school ? [text(c.school, { ...body, size: 10.6 })] : [])], { width: WIDTH - 100, pad: { top: 6 } }),
        cell([text(`${totalMarks} ${markWord(totalMarks)}`, bold, RIGHT), text(`${minutes} minutes`, { ...body, size: 10.6 }, RIGHT)], { width: 100, pad: { top: 6 } }),
      ]),
    ], [WIDTH - 100, 100]),
    gap(16),
    ...(scheme ? [] : [...chart(c), fieldRow([["Name", 2.4], ["Class", 1], ["Date", 1]], WIDTH, { ...body, size: 9.6, color: GREY }, INK), gap(14), ...instructions.map((t) => text(t, { ...body, size: 11 * c.k }, { after: 2 })), gap(18)]),
  ];
}

const page = { page: { size: { width: 11906, height: 16838 }, margin: { top: 840, bottom: 1040, left: 840, right: 840, footer: 480 } } };
const foot = (label: string) => footer(label, { font: F, size: 9, color: GREY }, WIDTH, false);

export const swatchWord: WordDesign = {
  fonts: [{ name: F, regular: "Barlow-Regular", bold: "Barlow-Bold" }, { name: H, regular: "BarlowCondensed-Bold", bold: "BarlowCondensed-Bold" }],
  body: { font: F, size: 11.4 },
  paper: (c) => {
    const look = looks(c.k);
    return [{ properties: page, footers: { default: foot(c.content.title) }, children: [...opening(c, false), ...sourceBlocks(c, look, { font: H, bold: true, size: 22 * c.k, color: INK }, WIDTH), ...questionBlocks(c, look), text("End of questions", { ...looks(1).bold, size: 9.4 })] }];
  },
  scheme: (c) => [{ properties: page, footers: { default: foot(`Mark scheme: ${c.content.title}`) }, children: [...opening(c, true), ...schemeBlocks(c, looks(c.k))] }],
};
