import { AlignmentType, BorderStyle, FrameAnchorType, Header, HorizontalPositionRelativeFrom, ImageRun, LineRuleType, Paragraph, TextRun, TextWrappingType, VerticalPositionRelativeFrom, type IRunOptions, type TableRow } from "docx";
import { A4, fit } from "@/lib/designs/kit";
import { draw, type Drawn } from "@/lib/designs/word-art";
import { NONE, PT, cell, gap, grid, hex, picture, row, rule, type Block } from "@/lib/designs/word-kit";
import { unitCode } from "@/lib/papers/unit";
import { CLASS_BOXES, DATE_BOXES, FRAME, INK, LINE, NAME_BOXES, inkOn, railWidth, titleSize } from "./frame";
import type { PdfOptions } from "./pdf";

export type WordType = { scale: number; body: string; head: string; headBold: boolean; narrow: boolean; accent: string };

const PIXELS = 96 / 72;
const EDGE = rule(LINE, INK);
const FULL = A4.width - 2 * FRAME.edge;

export const textWidth = (scale: number) => Math.round((A4.width - 2 * FRAME.edge - FRAME.pad - FRAME.gutter - railWidth(scale)) * PT);

export const framePage = (scale: number) => ({
  size: { width: 11906, height: 16838 },
  margin: {
    top: FRAME.edge * PT,
    bottom: (FRAME.foot + 12) * PT,
    left: (FRAME.edge + FRAME.pad) * PT,
    right: 11906 - (FRAME.edge + FRAME.pad) * PT - textWidth(scale),
    header: 200,
    footer: scale > 1 ? 340 : 510,
  },
});

export function drawFrame(scale: number, total: boolean) {
  const rail = railWidth(scale);
  const { edge, foot } = FRAME;
  const right = A4.width - edge;
  const bottom = A4.height - foot;
  const grown = Math.min(scale, 1.25);
  const wide = 36 * grown;
  const tall = 27 * grown;
  const box = (x: number, y: number, width: number, height: number) => `M${x} ${y}H${x + width}V${y + height}H${x}Z`;
  const line = (d: string, width: number) => ({ d, stroke: INK, width });
  return draw({
    width: A4.width,
    height: A4.height,
    shapes: [
      line(box(edge, edge, right - edge, bottom - edge), LINE),
      line(`M${right - rail} ${edge}V${bottom}`, LINE),
      ...(total ? [line(box(right - (rail + wide) / 2, bottom - 7 - tall, wide, tall), 1.6)] : []),
    ],
    letters: total ? [{ text: "This page", x: right - rail / 2, y: bottom - 12 - tall, size: 8 * scale, fill: INK, anchor: "middle" }] : [],
  }, { regular: "Barlow-Regular", heavy: "Barlow-Bold" });
}

export function frameHeaders(frame: Drawn, alt: string) {
  const make = (room: number) => new Header({
    children: [new Paragraph({
      spacing: { before: 0, after: 0, line: Math.round(room * PT), lineRule: LineRuleType.EXACT },
      children: [new ImageRun({
        type: frame.type,
        data: frame.data,
        transformation: { width: Math.round(frame.width * PIXELS), height: Math.round(frame.height * PIXELS) },
        altText: { name: "Page frame", title: "Page frame", description: alt },
        floating: {
          horizontalPosition: { relative: HorizontalPositionRelativeFrom.PAGE, offset: 0 },
          verticalPosition: { relative: VerticalPositionRelativeFrom.PAGE, offset: 0 },
          behindDocument: true,
          wrap: { type: TextWrappingType.NONE },
        },
      })],
    })],
  });
  return { first: make(1), default: make(FRAME.edge + FRAME.pad + 2 - 10) };
}

const run = (text: string, t: WordType, points: number, look: Omit<IRunOptions, "text" | "size"> = {}) => new TextRun({ text, font: t.body, size: Math.round(points * 2), color: hex(INK), ...look });

const middle = (children: TextRun[], before = 0) => new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: before * PT, after: 0 }, children });

const railNote = (t: WordType, width: number, height: number, down: number, boxed: boolean, alignment: (typeof AlignmentType)[keyof typeof AlignmentType], children: TextRun[]) => {
  const rail = railWidth(t.scale);
  const side = boxed ? { style: BorderStyle.SINGLE, size: 7, color: hex(INK), space: 0 } : undefined;
  return new Paragraph({
    alignment,
    keepNext: true,
    indent: { right: alignment === AlignmentType.RIGHT ? 80 : 0 },
    spacing: { before: 0, after: 0, line: Math.round(height * PT), lineRule: LineRuleType.EXACT },
    border: side ? { top: side, bottom: side, left: side, right: side } : undefined,
    frame: {
      type: "absolute",
      position: { x: Math.round((A4.width - FRAME.edge - (rail + width) / 2) * PT), y: Math.max(1, Math.round(down * PT)) },
      width: Math.round(width * PT),
      height: Math.round(height * PT),
      anchor: { horizontal: FrameAnchorType.PAGE, vertical: FrameAnchorType.TEXT },
    },
    children,
  });
};

export const railHeading = (text: string, t: WordType) => railNote(t, railWidth(t.scale) - 4, 13 * t.scale, 0, false, AlignmentType.CENTER, [run(text, t, 9 * t.scale, { bold: true })]);

export function railMark(marks: number, t: WordType, given = false) {
  const grown = Math.min(t.scale, 1.3);
  return railNote(t, 36 * grown, 23 * grown, 0, true, given ? AlignmentType.CENTER : AlignmentType.RIGHT, [run(given ? `${marks}` : `/ ${marks}`, t, 10 * t.scale, { bold: true })]);
}

function boxRow(fields: { name: string; label: number; boxes: number }[], size: number, height: number, t: WordType) {
  const thin = rule(0.7, INK);
  const widths = fields.flatMap((field) => [field.label, ...Array<number>(field.boxes).fill(size)]);
  const cells = fields.flatMap((field, i) => [
    cell([new Paragraph({ alignment: i ? AlignmentType.RIGHT : AlignmentType.LEFT, children: [run(field.name, t, 10.5 * t.scale)] })], { width: field.label, middle: true, pad: { right: i ? 6 : 0 } }),
    ...Array.from({ length: field.boxes }, () => cell([gap(1)], { width: size, borders: { top: thin, bottom: thin, left: thin, right: thin } })),
  ]);
  return grid([row(cells, { height, exact: true, whole: true })], widths, { indent: 0 });
}

function who(t: WordType): Block[] {
  if (t.scale > 1) {
    return [
      boxRow([{ name: "Name", label: 52, boxes: 23 }], 19.5, 27, t),
      gap(8),
      boxRow([{ name: "Class", label: 52, boxes: CLASS_BOXES + 2 }, { name: "Date", label: 66, boxes: DATE_BOXES }], 19.5, 27, t),
      gap(1),
    ];
  }
  return [boxRow([{ name: "Name", label: 35, boxes: NAME_BOXES }, { name: "Class", label: 42, boxes: CLASS_BOXES }, { name: "Date", label: 38, boxes: DATE_BOXES }], 13.1, 21, t), gap(1)];
}

export function wordHeading(o: PdfOptions, t: WordType, scheme: boolean): Block[] {
  const c = o.content;
  const large = t.scale > 1;
  const grown = large ? 1.2 : 1;
  const unit = unitCode(c.unitLabel);
  const crest = o.branding?.crestOnPapers !== false ? picture(o.branding?.crest ?? undefined, 60) : null;
  const small = 10.5 * (large ? 1.35 : 1);
  const paper = "#FFFFFF";
  const ink = hex(inkOn(t.accent));
  const head = { font: t.head, bold: t.headBold };
  const codeSize = (t.narrow ? fit(unit.code, [[2, 38], [4, 34]], 28) : fit(unit.code, [[2, 28], [4, 24]], 20)) * grown;
  const count = large ? 78 : 66;
  const borders = { top: EDGE, bottom: EDGE, left: EDGE, right: EDGE };
  const number = (n: number, name: string) => ({
    width: count,
    make: () => cell([middle([run(`${n}`, t, (t.narrow ? 30 : 22) * (large ? 1.15 : 1), head)]), middle([run(name, t, 10 * (large ? 1.3 : 1))])], { width: count, middle: true, fill: paper, borders }),
  });
  const code = unit.code ? [{
    width: 88 * grown,
    make: () => cell([...(unit.word ? [middle([run(unit.word, t, 10.5 * grown, { color: ink })])] : []), middle([run(unit.code, t, codeSize, { ...head, color: ink })])], { width: 88 * grown, middle: true, fill: t.accent, borders }),
  }] : [];
  const badge = crest ? [{ width: 62 }] : [];
  const taken = [...code, ...badge].reduce((sum, item) => sum + item.width, 2 * count);
  const wide = FULL - taken;
  const title = cell([
    new Paragraph({ spacing: { before: 0, after: 50 }, children: [run(c.title, t, titleSize(c.title, t.narrow) * (large ? 1.25 : 1), head)] }),
    new Paragraph({ children: [run(`${o.levelLabel} ${o.subjectLabel}`.trim(), t, small, { bold: true }), ...(unit.rest ? [run(`, ${unit.rest}`, t, small)] : [])] }),
    ...(o.branding?.schoolName ? [new Paragraph({ children: [run(o.branding.schoolName, t, small)] })] : []),
  ], { width: wide, middle: true, fill: paper, pad: { left: 11, right: 11, top: 7, bottom: 7 }, borders: { ...borders, ...(crest ? { right: NONE } : {}) } });
  const counts = [number(c.minutes, "minutes"), number(c.totalMarks, "marks")];
  const cells = [
    ...code.map((item) => item.make()),
    title,
    ...(crest ? [cell([new Paragraph({ alignment: AlignmentType.CENTER, children: [crest] })], { width: 62, middle: true, fill: paper, borders: { ...borders, left: NONE } })] : []),
    ...counts.map((item) => item.make()),
  ];
  const widths = [...code.map((item) => item.width), wide, ...badge.map((item) => item.width), count, count];
  const below: TableRow = scheme
    ? row([cell([new Paragraph({ children: [run("Mark scheme", t, (t.narrow ? 16 : 13) * grown, head)] })], { width: FULL, span: widths.length, fill: paper, pad: { left: FRAME.pad, right: FRAME.pad, top: 5, bottom: 5 }, borders })], { whole: true })
    : row([cell(who(t), { width: FULL, span: widths.length, fill: paper, pad: { left: FRAME.pad, right: FRAME.pad, top: 9, bottom: 7 }, borders })], { whole: true });
  return [grid([row(cells, { height: 78 * grown, whole: true }), below], widths, { indent: -FRAME.pad }), gap(12)];
}
