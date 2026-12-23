import { AlignmentType, BorderStyle } from "docx";
import { clip, markWord, plainLabel, schedule, type DesignContext } from "../kit";
import { cell, fieldRow, footer, gap, grid, row, rule, text, type Block, type RunLook, type WordDesign } from "../word-kit";
import { RIGHT, crestLine, questionBlocks, schemeBlocks, sourceBlocks, spoken, type PartLook } from "../word-parts";

const F = "Hind";
const INK = "#10272D";
const PETROL = "#0B4F5C";
const WASH = "#E3EEF0";
const GREY = "#53686D";
const LINE = "#7C9095";
const WHITE = "#FFFFFF";
const WIDTH = 477;
const TAB = 74;
const CENTRE = { align: AlignmentType.CENTER };

function tabbed(number: number, left: Block[], middle: Block[], height: number, size: number) {
  const over = { top: rule(1.2, PETROL) };
  return row([
    cell(left, { width: WIDTH - TAB - 80, borders: over, middle: true }),
    cell(middle, { width: 80, borders: over, middle: true, pad: { right: 12 } }),
    cell([text(`${number}`, { font: F, size, bold: true, color: WHITE }, { ...CENTRE, line: 1, keep: true })], { width: TAB, fill: PETROL, middle: true, borders: { top: rule(1.2, PETROL), bottom: rule(3, WHITE) } }),
  ], { whole: true, height });
}

const TABS = [WIDTH - TAB - 80, 80, TAB];

function looks(k: number): PartLook {
  const body: RunLook = { font: F, size: 11.4 * k, color: INK };
  const bold: RunLook = { ...body, bold: true };
  const box = rule(0.9, PETROL);
  return {
    cols: [24, WIDTH - 24 - 54 * k, 54 * k],
    body,
    bold,
    small: { ...body, size: 10.6 * k },
    title: { ...bold, size: 10.4 * k },
    line: LINE,
    height: 25 * k,
    table: { caption: { ...bold, size: 10.4 * k }, head: { ...bold, size: 9.6 * k, color: WHITE }, cell: { ...body, size: 10.4 * k }, headFill: PETROL, rowRule: rule(0.6, LINE) },
    code: { fill: WASH, size: 8.4 * k },
    head: (q) => [grid([tabbed(q.number, [text(q.topic, { ...bold, size: 14.4 * k, color: PETROL }, { line: 1, keep: true })], [text(`${q.marks} ${markWord(q.marks)}`, { ...body, size: 10 * k, color: GREY }, { ...RIGHT, keep: true })], 34, 18)], TABS)],
    label: (label) => [text(plainLabel(label), { ...bold, color: PETROL })],
    marks: (marks) => [text(`${marks} ${markWord(marks)}`, { ...body, size: 10 * k, color: GREY }, RIGHT)],
    level: { fill: WASH, rule: rule(2, WHITE) },
    model: { borders: { top: box, bottom: box, left: box, right: box } },
    denied: PETROL,
  };
}

function folder(c: DesignContext, scheme: boolean): Block[] {
  const { body, bold } = looks(1);
  const { title, unitLabel } = c.content;
  const subject = scheme ? `${c.subject} mark scheme` : c.subject;
  const first = Math.min(WIDTH - 90, 60 + subject.length * 6.6);
  const crest = crestLine(c, 60);
  return [
    grid([
      row([cell([text(subject, { ...bold, color: WHITE })], { width: first, fill: PETROL, middle: true, pad: { left: 16, top: 5, bottom: 2 } }), cell([], { width: WIDTH - first })], { height: 26 }),
      row([cell([
        text(title, { ...bold, color: WHITE, size: title.length > 48 ? 24 : title.length > 24 ? 30 : 37 }, { line: 0.95, after: 6 }),
        text(unitLabel, { ...body, size: 11, color: "#D6E6E9" }),
        ...(c.school ? [text(c.school, { ...bold, size: 11, color: WHITE })] : []),
      ], { width: WIDTH, span: 2, fill: PETROL, pad: { left: 16, right: 16, top: 14, bottom: 14 } })]),
    ], [first, WIDTH - first]),
    gap(14),
    ...(crest.length ? [...crest, gap(8)] : []),
  ];
}

function opening(c: DesignContext): Block[] {
  const { body, bold } = looks(1);
  const all = schedule(c.content);
  const tall = all.length > 12 ? 22 : 32;
  return [
    ...folder(c, false),
    fieldRow([["Name", 2.4], ["Class", 1], ["Date", 1]], WIDTH, { ...body, size: 10, color: GREY }, INK),
    gap(14),
    text(spoken(c, ", "), { ...bold, size: 13 }, { after: 4 }),
    ...c.content.instructions.map((t) => text(t, { ...body, size: 11.2 * c.k }, { after: 2 })),
    gap(14),
    grid(all.map((q) => tabbed(q.number, [text(clip(q.topic, 58), { ...bold, size: tall < 30 ? 10.4 : 12 }, { line: 1 })], [text(`${q.marks} ${markWord(q.marks)}`, { ...body, size: 10.4, color: GREY }, { ...RIGHT, line: 1 })], tall, tall < 30 ? 13 : 18)), TABS),
    gap(22),
  ];
}

const page = { page: { size: { width: 11906, height: 16838 }, margin: { top: 760, bottom: 1080, left: 1440, right: 920, footer: 480 } } };
const foot = (label: string) => footer(label, { font: F, size: 9, color: GREY }, WIDTH, true, rule(0.5, LINE, BorderStyle.SINGLE));

export const dividerWord: WordDesign = {
  fonts: [{ name: F, regular: "Hind-Regular", bold: "Hind-Bold" }],
  body: { font: F, size: 11.4 },
  paper: (c) => {
    const look = looks(c.k);
    const frame = { width: WIDTH, fill: WASH, pad: { top: 12, bottom: 6, left: 16, right: 16 } };
    return [{ properties: page, footers: { default: foot(c.content.title) }, children: [...opening(c), ...sourceBlocks(c, look, { ...look.bold, size: 16 * c.k, color: PETROL }, WIDTH, frame), ...questionBlocks(c, look), text("End of questions", { ...looks(1).bold, size: 9.6, color: PETROL })] }];
  },
  scheme: (c) => [{ properties: page, footers: { default: foot(`Mark scheme: ${c.content.title}`) }, children: [...folder(c, true), text(spoken(c, ", "), { ...looks(1).bold, size: 12 }, { after: 14 }), ...schemeBlocks(c, looks(c.k))] }],
};
