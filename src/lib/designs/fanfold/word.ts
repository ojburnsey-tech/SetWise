import { AlignmentType, BorderStyle, Header, HorizontalPositionRelativeFrom, ImageRun, PageBorderDisplay, PageBorderOffsetFrom, Paragraph, VerticalPositionRelativeFrom } from "docx";
import { codeLines, listingTitle, type Listing } from "@/lib/papers/types";
import { markWord, paragraphs, passages, plainLabel, printQuestion, schemeEntry, splitCredit, type DesignContext, type PrintPart } from "../kit";
import { newPage, cell, dataTables, footer, gap, grid, hex, para, picture, row, rule, runs, text, type Block, type RunLook, type WordDesign } from "../word-kit";
import { STRIP } from "./strip";

const F = "Spline Sans";
const M = "Spline Sans Mono";
const INK = "#10241A";
const GREEN = "#0B6B3A";
const BAR = "#DDF0E4";
const WIDTH = 499;
const COLS = [40, WIDTH - 90, 50];

function looks(k: number) {
  const body: RunLook = { font: F, size: 11 * k, color: INK };
  const mono: RunLook = { font: M, size: 10 * k, color: INK };
  const strong: RunLook = { ...mono, bold: true };
  const table = { caption: strong, head: { ...strong, size: 8.8 * k }, cell: { ...mono, size: 9.2 * k }, altFill: BAR, topRule: rule(1.2, INK), headRule: rule(0.8, INK) };
  return { body, mono, strong, table };
}

const shade = (i: number) => (i % 2 ? undefined : BAR);

function code(of: Listing[] | undefined, k: number): Block[] {
  const { strong } = looks(k);
  return (of ?? []).flatMap((listing) => {
    const all = codeLines(listing);
    const longest = Math.max(...all.map((l) => l.length), 1);
    const size = Math.max(6.5, Math.min(9.4 * k, (WIDTH - 44) / (longest * 0.61)));
    return [
      text(listingTitle(listing), strong, { before: 8, after: 4, keep: true }),
      grid(all.map((line, i) => {
        const edges = { ...(i ? {} : { top: rule(1.2, INK) }), ...(i === all.length - 1 ? { bottom: rule(1.2, INK) } : {}) };
        return row([
          cell([text(`${i + 1}`, { font: "Courier New", size: size * 0.86, color: GREEN }, { align: AlignmentType.RIGHT, line: 1, keep: all.length <= 26 && i < all.length - 1 })], { width: 30, fill: shade(i), pad: { right: 8, top: 1.4, bottom: 1.4 }, borders: edges, middle: true }),
          cell([text(line, { font: "Courier New", size, color: INK }, { line: 1 })], { width: WIDTH - 30, fill: shade(i), pad: { top: 1.4, bottom: 1.4 }, borders: edges, middle: true }),
        ], { whole: true });
      }), [30, WIDTH - 30]),
      gap(12),
    ];
  });
}

function head(c: DesignContext, scheme: boolean): Block[] {
  const { mono, strong, body } = looks(1);
  const crest = picture(c.crest, 56);
  const title = c.content.title;
  const entries: [string, string, boolean?][] = [
    ["Subject", scheme ? `${c.subject}, mark scheme` : c.subject],
    ["Unit", c.content.unitLabel],
    ["Marks", `${c.content.totalMarks}`, true],
    ["Time", `${c.content.minutes} minutes`, true],
    ...(c.school ? ([["School", c.school]] as [string, string][]) : []),
    ...(scheme ? [] : ([["Name", ""], ["Class", ""], ["Date", ""]] as [string, string][])),
  ];
  return [
    ...(crest ? [para([crest], { after: 6 })] : []),
    text(title, { ...strong, size: title.length > 44 ? 20 : title.length > 22 ? 26 : 32 }, { line: 1.05, after: 12 }),
    grid(entries.map(([name, value, bold], i) => {
      const edges = { ...(i ? {} : { top: rule(1.6, INK) }), ...(i === entries.length - 1 ? { bottom: rule(1.6, INK) } : {}) };
      return row([cell([text(name, { ...mono, size: 9.6, color: GREEN })], { width: 88, fill: shade(i), pad: { left: 9 }, borders: edges, middle: true }), cell([text(value, { ...(bold ? strong : mono), size: 9.6 })], { width: WIDTH - 88, fill: shade(i), pad: { right: 8 }, borders: edges, middle: true })], { height: 23, whole: true });
    }), [88, WIDTH - 88]),
    gap(10),
    ...(scheme ? [] : c.content.instructions.map((t) => text(t, { ...body, size: 10.4 * c.k }, { after: 2 }))),
    gap(12),
  ];
}

const tear = () => new Paragraph({ children: [], border: { top: { style: BorderStyle.DASHED, size: 6, color: hex(GREEN), space: 1 } }, indent: { left: -300, right: -300 }, spacing: { before: 60, after: 60 } });

function part(p: PrintPart, number: number, k: number): Block[] {
  const { body, mono, strong } = looks(k);
  const choices = p.options.map((o) => para([...runs(`[ ] ${o.letter}  `, { ...mono, color: GREEN }), ...runs(o.text, body)], { before: 4 }));
  return [
    grid([
      row([
        cell([text(`${number}${plainLabel(p.label)}`, { ...strong, size: 11.4 * k }, { keep: true })], { width: COLS[0] }),
        cell([text(p.ask, body, { after: choices.length ? 0 : 6, keep: true }), ...choices, ...(choices.length ? [gap(6)] : [])], { width: COLS[1] }),
        cell([text(`[${p.marks}]`, strong, { align: AlignmentType.RIGHT, keep: true })], { width: COLS[2] }),
      ], { whole: true }),
      ...Array.from({ length: p.lines }, (_, i) => row([
        cell([text(`${i + 1}`, { ...mono, size: 7, color: GREEN }, { align: AlignmentType.RIGHT, line: 1, keep: i === 0 && p.lines > 1 })], { width: COLS[0], fill: shade(i), pad: { top: 11, right: 15 } }),
        cell([], { width: COLS[1] + COLS[2], span: 2, fill: shade(i) }),
      ], { height: 23.5 * k, exact: true, whole: true })),
    ], COLS),
    gap(16),
  ];
}

function paper(c: DesignContext): Block[] {
  const { body, strong, table } = looks(c.k);
  return [
    ...head(c, false),
    ...c.content.caseStudies.flatMap((cs) => [text(cs.title, { ...strong, size: 14 * c.k }, { after: 6, keep: true }), ...cs.body.flatMap(passages).map((p) => text(p, body, { after: 7, line: 1.3 })), ...dataTables(cs, WIDTH, table, c.large), gap(8)]),
    ...c.content.questions.map(printQuestion).flatMap((q) => [
      ...(q.newPage ? [newPage()] : []),
      tear(),
      ...(q.stem || q.hasExtras ? [para([...runs(`${q.number}   `, { ...strong, size: 13 * c.k }), ...runs(q.stem ?? "", body)], { after: 6, keep: true }), ...dataTables(q.source, WIDTH, table, c.large), ...code(q.source.listings, c.k)] : []),
      ...q.parts.flatMap((p) => part(p, q.number, c.k)),
    ]),
    text(`End of paper. ${c.content.totalMarks} ${markWord(c.content.totalMarks)} in total.`, { ...looks(1).mono, size: 9, color: GREEN }, { align: AlignmentType.CENTER, before: 6 }),
  ];
}

function marking(c: DesignContext): Block[] {
  const { body, mono, strong } = looks(c.k);
  const small = { ...body, size: 9.8 * c.k };
  return [
    ...head(c, true),
    ...c.content.questions.flatMap((q) => [
      ...q.markScheme.flatMap((m) => {
        const lines = [...(m.levels ?? []).map((l) => ({ left: l.level, body: l.descriptor, right: l.marks, strong: false })), ...m.guidance.map((g) => {
          const line = splitCredit(g);
          return { left: "", body: line.text, right: line.marks === undefined ? "" : `[${line.marks}]`, strong: line.denied };
        })];
        const widths = [62, WIDTH - 112, 50];
        const top = { top: rule(1.6, INK) };
        return [
          grid([
            row([
              cell([text(`${q.number}${q.parts.length > 1 ? plainLabel(m.label) : ""}`, { ...strong, size: 11 * c.k }, { keep: true })], { width: widths[0], borders: top, pad: { top: 5, bottom: 5 } }),
              cell([text(schemeEntry(q, m).text, { ...small, bold: true }, { keep: true })], { width: widths[1], borders: top, pad: { top: 5, bottom: 5 } }),
              cell([text(`[${m.marks}]`, strong, { align: AlignmentType.RIGHT })], { width: widths[2], borders: top, pad: { top: 5, bottom: 5 } }),
            ], { whole: true }),
            ...lines.map((l, i) => row([
              cell([text(l.left, { ...mono, size: 9 * c.k, color: GREEN })], { width: widths[0], fill: shade(i), pad: { top: 3, bottom: 3, left: 5 } }),
              cell([text(l.body, { ...small, bold: l.strong })], { width: widths[1], fill: shade(i), pad: { top: 3, bottom: 3 } }),
              cell([text(l.right, { ...strong, size: 9.4 * c.k, color: GREEN }, { align: AlignmentType.RIGHT })], { width: widths[2], fill: shade(i), pad: { top: 3, bottom: 3, right: 5 } }),
            ], { whole: true })),
          ], widths),
          gap(10),
          ...code(m.listings, c.k),
        ];
      }),
      ...(q.modelAnswer ? [text(`Model answer, question ${q.number}`, { ...strong, color: GREEN }, { after: 3, keep: true }), ...paragraphs(q.modelAnswer).map((p) => text(p, small, { after: 5, line: 1.3 })), gap(10)] : []),
    ]),
  ];
}

function holes() {
  const at = (offset: number) => new ImageRun({ type: "png", data: Buffer.from(STRIP.split(",")[1], "base64"), transformation: { width: 41, height: 1122 }, floating: { behindDocument: true, horizontalPosition: { relative: HorizontalPositionRelativeFrom.PAGE, offset: Math.round(offset * 12700) }, verticalPosition: { relative: VerticalPositionRelativeFrom.PAGE, offset: 0 } } });
  return new Header({ children: [new Paragraph({ children: [at(0), at(564)] })] });
}

const line = { style: BorderStyle.DASHED, size: 6, color: hex(GREEN), space: 15 };

function section(c: DesignContext, label: string, children: Block[]) {
  return {
    properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 760, bottom: 1000, left: 960, right: 960, header: 200, footer: 420 }, borders: { pageBorders: { display: PageBorderDisplay.ALL_PAGES, offsetFrom: PageBorderOffsetFrom.TEXT }, pageBorderLeft: line, pageBorderRight: line } } },
    headers: { default: holes() },
    footers: { default: footer(label, { font: M, size: 8.4, color: GREEN }, WIDTH) },
    children,
  };
}

export const fanfoldWord: WordDesign = {
  fonts: [{ name: F, regular: "SplineSans-Regular", bold: "SplineSans-Bold" }, { name: M, regular: "SplineSansMono-Regular", bold: "SplineSansMono-Bold" }],
  body: { font: F, size: 11 },
  paper: (c) => [section(c, c.content.title, paper(c))],
  scheme: (c) => [section(c, `Mark scheme: ${c.content.title}`, marking(c))],
};
