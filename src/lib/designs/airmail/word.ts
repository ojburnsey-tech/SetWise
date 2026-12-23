import { AlignmentType, BorderStyle } from "docx";
import { markWord, plainLabel, type DesignContext } from "../kit";
import { cell, footer, gap, grid, row, rule, text, type Block, type RunLook, type WordDesign } from "../word-kit";
import { crestLine, questionBlocks, schemeBlocks, sourceBlocks, type PartLook } from "../word-parts";

const F = "Bricolage Grotesque";
const INK = "#16233D";
const BLUE = "#1B4C9C";
const RED = "#CF2E37";
const PALE = "#E9F0F9";
const WHITE = "#FFFFFF";
const GREY = "#54617A";
const LINE = "#7F9CC4";
const WIDTH = 515;
const CENTRE = { align: AlignmentType.CENTER };

function stripe(width: number, gapColour: string): Block {
  const count = 33;
  const each = width / count;
  const fills = Array.from({ length: count }, (_, i) => (i % 2 ? gapColour : (i / 2) % 2 ? BLUE : RED));
  return grid([row(fills.map((fill) => cell([gap(1)], { width: each, fill })), { height: 9, exact: true, whole: true })], fills.map(() => each));
}

function stamp(value: number, caption: string, fill: string, width: number, size: number, on: string): Block {
  const edge = rule(3, on, BorderStyle.DOTTED);
  return grid([row([cell([text(`${value}`, { font: F, bold: true, size, color: WHITE }, { ...CENTRE, line: 0.95 }), text(caption, { font: F, bold: true, size: size > 26 ? 10 : 7.6, color: WHITE }, { ...CENTRE, line: 1 })], { width, fill, middle: true, borders: { top: edge, bottom: edge, left: edge, right: edge }, pad: { top: 5, bottom: 5 } })], { whole: true })], [width], { align: AlignmentType.RIGHT });
}

function looks(k: number): PartLook {
  const body: RunLook = { font: F, size: 11 * k, color: INK };
  const bold: RunLook = { ...body, bold: true };
  const box = rule(1, BLUE);
  return {
    cols: [26, WIDTH - 26 - 40, 40],
    body,
    bold,
    small: { ...body, size: 10.2 * k },
    title: { ...bold, size: 10.8 * k },
    line: LINE,
    height: 24.5 * k,
    table: { caption: { ...bold, size: 10.8 * k }, head: { ...bold, size: 9.4 * k, color: BLUE }, cell: { ...body, size: 10 * k }, headFill: PALE, outer: box, topRule: box, headRule: box, rowRule: rule(0.5, LINE) },
    code: { fill: PALE, size: 8.4 * k },
    head: (q) => {
      return [grid([row([
        cell([text(q.topic, { ...bold, size: 15.6 * k }, { line: 1, after: q.stem ? 5 : 0, keep: true }), ...(q.stem ? [text(q.stem, body, { line: 1.25, keep: true })] : [])], { width: WIDTH - 72, middle: !q.stem, pad: { right: 14 } }),
        cell([stamp(q.number, `${q.marks} ${markWord(q.marks)}`, q.number % 2 ? BLUE : RED, 52, 22, WHITE), gap(1)], { width: 72 }),
      ], { whole: true })], [WIDTH - 72, 72])];
    },
    stem: () => [],
    label: (label) => [text(plainLabel(label), { ...bold, color: BLUE })],
    marks: (marks) => {
      const ring = rule(1.1, INK);
      return [grid([row([cell([text(`${marks}`, { ...bold, size: 10.6 * k }, { ...CENTRE, line: 1 })], { width: 25, middle: true, borders: { top: ring, bottom: ring, left: ring, right: ring } })], { height: 19 })], [25], { align: AlignmentType.RIGHT })];
    },
    level: { rule: rule(0.7, LINE) },
    model: { fill: PALE },
    denied: "#B0232C",
  };
}

function envelope(c: DesignContext, scheme: boolean): Block[] {
  const { body, bold } = looks(1);
  const { title, unitLabel, totalMarks, minutes } = c.content;
  const [left, middle, right, edge] = [255, 120, 120, 20];
  const field = (name: string) => row([
    cell([], { width: left, fill: PALE }),
    cell([text(name, { ...body, size: 9.6, color: GREY }, { before: 11 })], { width: middle + right, span: 2, fill: PALE, borders: { bottom: rule(0.9, INK) }, pad: { bottom: 2 } }),
    cell([], { width: edge, fill: PALE }),
  ]);
  return [
    stripe(WIDTH, PALE),
    gap(1),
    grid([
      row([
        cell([
          ...crestLine(c, 38, { after: 4 }),
          ...(c.school ? [text(c.school, { ...body, size: 9.8 }, { after: 6 })] : []),
          text(scheme ? `${c.subject} mark scheme` : c.subject, { ...bold, color: BLUE }),
          text(title, { ...bold, size: title.length > 48 ? 18 : title.length > 24 ? 25 : 32 }, { line: 0.98, before: 4, after: 5 }),
          text(unitLabel, { ...body, size: 9.8 }),
        ], { width: left, fill: PALE, pad: { top: 14, bottom: 14, left: 20 } }),
        cell([text(`${minutes}`, { ...bold, size: 24 }, { ...CENTRE, line: 0.95, before: 18 }), text("minutes", { ...body, size: 9.4 }, CENTRE)], { width: middle, fill: PALE }),
        cell([gap(14), stamp(totalMarks, markWord(totalMarks), RED, 76, 34, PALE), gap(8)], { width: right, fill: PALE }),
        cell([], { width: edge, fill: PALE }),
      ]),
      ...(scheme ? [] : [field("Name"), field("Class"), field("Date"), row([cell([gap(14)], { width: WIDTH, span: 4, fill: PALE })])]),
    ], [left, middle, right, edge]),
    gap(1),
    stripe(WIDTH, PALE),
    gap(16),
  ];
}

const page = { page: { size: { width: 11906, height: 16838 }, margin: { top: 800, bottom: 1040, left: 800, right: 800, footer: 480 } } };
const foot = (label: string) => footer(label, { font: F, size: 9, color: GREY }, WIDTH);

export const airmailWord: WordDesign = {
  fonts: [{ name: F, regular: "BricolageGrotesque-Regular", bold: "BricolageGrotesque-Bold" }],
  body: { font: F, size: 11 },
  paper: (c) => {
    const look = looks(c.k);
    const { body, bold } = looks(1);
    return [{ properties: page, footers: { default: foot(c.content.title) }, children: [...envelope(c, false), ...c.content.instructions.map((t) => text(t, { ...body, size: 11 * c.k }, { after: 2 })), gap(18), ...sourceBlocks(c, look, { ...look.bold, size: 17 * c.k, color: BLUE }, WIDTH), ...questionBlocks(c, look), text("End of questions", { ...bold, size: 9.4, color: BLUE })] }];
  },
  scheme: (c) => [{ properties: page, footers: { default: foot(`Mark scheme: ${c.content.title}`) }, children: [...envelope(c, true), ...schemeBlocks(c, looks(c.k))] }],
};
