import { AlignmentType, BorderStyle } from "docx";
import { markWord, plainLabel, schedule, type DesignContext } from "../kit";
import { cell, fieldRow, footer, gap, grid, row, rule, text, type Block, type RunLook, type WordDesign } from "../word-kit";
import { RIGHT, crestLine, questionBlocks, schemeBlocks, sourceBlocks, spoken, type PartLook } from "../word-parts";

const F = "Libre Caslon Text";
const INK = "#14181B";
const SLATE = "#B4C8D3";
const DEEP = "#2C4958";
const LINE = "#7D8A91";
const WIDTH = 487;
const CENTRE = { align: AlignmentType.CENTER };

function looks(k: number): PartLook {
  const body: RunLook = { font: F, size: 10.4 * k, color: INK };
  const bold: RunLook = { ...body, bold: true };
  const heavy = rule(1.8, INK);
  return {
    cols: [26, WIDTH - 26 - 60 * k, 60 * k],
    body,
    bold,
    small: { ...body, size: 9.6 * k },
    title: { ...bold, size: 10 * k },
    line: LINE,
    height: 24 * k,
    table: { caption: { ...bold, size: 10 * k }, head: { ...bold, size: 8.8 * k }, cell: { ...body, size: 9.6 * k }, topRule: heavy, headRule: rule(0.7, INK) },
    code: { border: rule(0.7, INK), size: 8.2 * k },
    head: (q) => {
      const box = rule(1.6, INK);
      const side = 28 * Math.min(k, 1.2);
      return [grid([row([
        cell([text(`${q.number}`, { ...bold, size: 14 * Math.min(k, 1.2) }, { ...CENTRE, line: 1, keep: true })], { width: side, middle: true, borders: { top: box, bottom: box, left: box, right: box } }),
        cell([text(q.topic, { ...bold, size: 13.4 * k }, { keep: true })], { width: WIDTH - side - 62 * k, middle: true, pad: { left: 11 } }),
        cell([text(`${q.marks} ${markWord(q.marks)}`, { ...body, size: 9.6 * k }, { ...RIGHT, keep: true })], { width: 62 * k, middle: true }),
      ], { whole: true, height: 26 })], [side, WIDTH - side - 62 * k, 62 * k])];
    },
    label: (label) => [text(plainLabel(label), bold)],
    marks: (marks) => [text(`${marks} ${markWord(marks)}`, { ...body, size: 9.6 * k }, RIGHT)],
    level: { rule: rule(0.6, LINE) },
    model: { borders: { top: rule(0.7, INK), bottom: rule(3, INK) } },
    denied: DEEP,
  };
}

function tune(c: DesignContext): Block[] {
  const { body, bold } = looks(1);
  const all = schedule(c.content);
  const [low, high] = [Math.min(...all.map((q) => q.marks)), Math.max(...all.map((q) => q.marks))];
  const widths = all.map(() => (WIDTH - 40) / all.length);
  const pitch = all.map((q) => (high === low ? 2 : 4 - Math.round(((q.marks - low) / (high - low)) * 4)));
  const line = rule(0.8, INK);
  const note = { ...body, size: 13 };
  return [
    grid([0, 1, 2, 3, 4].map((level) => row(all.map((_, i) => cell(pitch[i] === level ? [text("●", note, { ...CENTRE, line: 0.8 })] : [], {
      width: widths[i],
      middle: true,
      borders: { top: level ? line : undefined, bottom: level < 4 ? line : undefined, left: i ? undefined : line, right: i === all.length - 1 ? rule(1.5, INK, BorderStyle.DOUBLE) : line },
    })), { height: 13, exact: true })), widths, { align: AlignmentType.CENTER }),
    gap(4),
    grid([row(all.map((q, i) => cell([text(`${q.number}`, { ...bold, size: 9 }, CENTRE), text(`${q.marks} ${markWord(q.marks)}`, { ...body, size: all.length > 8 ? 7 : 8.6 }, CENTRE)], { width: widths[i] })))], widths, { align: AlignmentType.CENTER }),
    gap(8),
  ];
}

function cover(c: DesignContext, scheme: boolean): Block[] {
  const { body, bold } = looks(1);
  const { title, unitLabel, instructions } = c.content;
  return [
    grid([row([cell([
      ...crestLine(c, 50, { ...CENTRE, after: 6 }),
      ...(c.school ? [text(c.school, body, { ...CENTRE, after: 4 })] : []),
      text(scheme ? `${c.subject} mark scheme` : c.subject, { ...bold, size: 11.4, color: DEEP }, CENTRE),
      text(title, { ...bold, size: title.length > 52 ? 21 : title.length > 26 ? 27 : 34 }, { ...CENTRE, line: 1.05, before: 5, after: 6 }),
      text(unitLabel, { ...body, size: 9.8 }, CENTRE),
      text(spoken(c, " in "), { ...bold, size: 11.4 }, { ...CENTRE, before: 8, after: 12 }),
      ...(scheme ? [] : tune(c)),
    ], { width: WIDTH, fill: SLATE, pad: { top: 18, bottom: 4, left: 10, right: 10 } })])], [WIDTH]),
    ...(scheme ? [gap(18)] : [
      text("The higher the note, the more marks its question is worth.", { ...body, size: 8.6, color: DEEP }, { ...CENTRE, before: 6, after: 8 }),
      fieldRow([["Name", 2.4], ["Class", 1], ["Date", 1]], WIDTH, { ...body, size: 9.4 }, INK),
      gap(12),
      ...instructions.map((t) => text(t, { ...body, size: 10.2 * c.k }, { after: 2 })),
      gap(20),
    ]),
  ];
}

const page = { page: { size: { width: 11906, height: 16838 }, margin: { top: 860, bottom: 1140, left: 1080, right: 1080, footer: 520 } } };
const foot = (label: string) => footer(label, { font: F, size: 8.4, color: DEEP }, WIDTH, false);

export const staveWord: WordDesign = {
  fonts: [{ name: F, regular: "LibreCaslonText-Regular", bold: "LibreCaslonText-Bold" }],
  body: { font: F, size: 10.4 },
  paper: (c) => {
    const look = looks(c.k);
    return [{ properties: page, footers: { default: foot(c.content.title) }, children: [...cover(c, false), ...sourceBlocks(c, look, { ...look.bold, size: 15 * c.k }, WIDTH), ...questionBlocks(c, look), text("End of questions", { ...looks(1).body, size: 9, color: DEEP })] }];
  },
  scheme: (c) => [{ properties: page, footers: { default: foot(`Mark scheme: ${c.content.title}`) }, children: [...cover(c, true), ...schemeBlocks(c, looks(c.k))] }],
};
