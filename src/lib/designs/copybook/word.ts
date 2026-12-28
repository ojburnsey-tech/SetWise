import { AlignmentType } from "docx";
import { markWord, paragraphs, passages, plainLabel, printQuestion, schemeEntry, splitCredit, type DesignContext } from "../kit";
import { breakLines } from "../measure";
import { BREAK, pagedGrid, cell, dataTables, footer, gap, grid, lines, listings, options, para, picture, row, rule, runs, text, topMargin, type Block, type RunLook, type WordDesign } from "../word-kit";

const F = "Literata";
const HEAD = "Besley";
const SLAB = "Besley Black";
const INK = "#1A1917";
const COVER = "#F3B82E";
const RED = "#C8322B";
const FEINT = "#8FB3CF";
const MARGIN = 74;
const MAIN = 461;
const COLS = [MARGIN, MAIN];

function looks(k: number) {
  const body: RunLook = { font: F, size: 11 * k, color: INK };
  const bold: RunLook = { ...body, bold: true };
  const head: RunLook = { font: HEAD, size: 10.4 * k, color: INK };
  const slab: RunLook = { font: SLAB, size: 15 * k, color: INK };
  const table = { caption: { ...head, bold: true }, head: { ...head, bold: true, size: 9.6 * k }, cell: { ...body, size: 10.2 * k }, headRule: rule(1.6, RED), rowRule: rule(0.8, FEINT), columnRule: rule(0.8, FEINT) };
  return { body, bold, head, slab, table };
}

function leaf(left: Block[], main: Block[], whole = false) {
  return row([cell(left, { width: MARGIN, pad: { right: 9 } }), cell(main, { width: MAIN, borders: { left: rule(1.1, RED) }, pad: { left: 13 } })], { whole });
}

function marginNote(number: string, marks: number, k: number): Block[] {
  const { slab, head } = looks(k);
  return [text(number, slab, { align: AlignmentType.RIGHT, line: 1 }), text(`${marks} ${markWord(marks)}`, { ...head, size: Math.min(9.4 * k, 11), color: RED }, { align: AlignmentType.RIGHT })];
}

function label(c: DesignContext, width: number, scheme: boolean, big: boolean): Block {
  const { head, slab } = looks(1);
  const crest = big ? picture(c.crest, 56) : null;
  const edge = rule(3, INK, "double");
  const centre = { align: AlignmentType.CENTER };
  const title = c.content.title;
  const children: Block[] = [
    ...(crest ? [para([crest], { ...centre, after: 6 })] : []),
    ...(c.school ? [text(c.school, { ...head, bold: true, size: big ? 12 : 10 }, { ...centre, after: 8 })] : []),
    text(title, { ...slab, size: big ? (title.length > 44 ? 21 : 28) : 18 }, { ...centre, line: 1.05, after: 5 }),
    text(scheme ? `${c.subject} mark scheme` : c.subject, { ...head, size: big ? 13 : 10.5 }, { ...centre, after: big ? (crest || title.length > 44 ? 14 : 60) : 4 }),
  ];
  if (!scheme) {
    const w = width - 44;
    children.push(grid(["Name", "Class", "Date"].map((name) => row([cell([text(name, { ...head, size: 11.5 })], { width: 54, pad: { top: big ? 10 : 4 } }), cell([], { width: w - 54, borders: { bottom: rule(1, INK) } })], { height: big ? 28 : 20 })), [54, w - 54], { align: AlignmentType.CENTER }), gap(6));
  }
  return grid([row([cell(children, { width, fill: "#FFFFFF", pad: { top: 18, bottom: 10, left: 20, right: 20 }, borders: { top: edge, bottom: edge, left: edge, right: edge } })])], [width], { align: AlignmentType.CENTER });
}

function cover(c: DesignContext, scheme: boolean, full: boolean): Block[] {
  const { head, slab, body } = looks(1);
  const centre = { align: AlignmentType.CENTER };
  const crowded = c.content.title.length > 44 || Boolean(c.crest);
  const inner: Block[] = [
    gap(full ? (crowded ? 48 : 100) : 20),
    label(c, full ? 390 : 430, scheme, full),
    gap(full ? 30 : 16),
    text(`${c.content.totalMarks} ${markWord(c.content.totalMarks)} in ${c.content.minutes} minutes`, { ...slab, size: full ? 20 : 12.5 }, { ...centre, after: 4 }),
    text(c.content.unitLabel, { ...head, size: full ? 10.5 : 9 }, { ...centre, after: full ? (crowded ? 26 : 90) : 8 }),
    ...(scheme ? [] : c.content.instructions.map((t) => text(t, { ...body, size: full ? 11 : 10 }, { ...centre, after: 4 }))),
    gap(10),
  ];
  return [grid([row([cell([], { width: 36, fill: INK }), cell(inner, { width: 559, fill: COVER, pad: { left: 40, right: 40 } })], full ? { height: 822 } : {})], [36, 559])];
}

function flow(c: DesignContext, top = false): Block[] {
  const { body, bold, head, slab, table } = looks(c.k);
  const w = MAIN - 13;
  const rows: Parameters<typeof pagedGrid>[0] = c.content.caseStudies.flatMap((cs) => {
    let count = 0;
    return [
      leaf([], [text(cs.title, { ...slab, size: 19 * c.k }, { after: 8, keep: true })], true),
      ...cs.body.flatMap(passages).flatMap((p) => {
        const broken = breakLines(p, "Literata-Regular", 11 * c.k, w - 12);
        return broken.map((line, i) => {
          count += 1;
          return leaf(count % 5 ? [] : [text(`${count}`, { ...head, size: 9.4 * c.k, color: RED }, { align: AlignmentType.RIGHT, before: 2 })], [text(line, body, { after: i === broken.length - 1 ? 8 : 1 })], true);
        });
      }),
      leaf([], [...dataTables(cs, w, table, c.large), gap(20)]),
    ];
  });
  for (const q of c.content.questions.map(printQuestion)) {
    if (q.newPage) rows.push(BREAK);
    if (q.stem || q.hasExtras) rows.push(leaf([text(`${q.number}`, slab, { align: AlignmentType.RIGHT })], [text(q.stem ?? q.topic, body, { after: 6, keep: true }), ...dataTables(q.source, w, table, c.large), ...listings(q.source.listings, bold, { border: rule(1.2, RED), size: 9 * c.k }), gap(6)]));
    for (const p of q.parts) {
      rows.push(leaf(marginNote(`${q.number}${plainLabel(p.label)}`, p.marks, c.k), [text(p.ask, body, { after: 4 }), ...options(p, body, bold), ...lines(Math.min(2, p.lines), w - 4, FEINT, 24 * c.k, F)], true), leaf([], [...lines(p.lines - 2, w - 4, FEINT, 24 * c.k, F), gap(18)]));
    }
  }
  if (top) rows.unshift(topMargin(36, COLS));
  rows.push(leaf([], [text("The end", { ...head, size: 10 })], true));
  return pagedGrid(rows, COLS);
}

function marking(c: DesignContext): Block[] {
  const { body, bold, head } = looks(c.k);
  const small = { ...body, size: 10.6 * c.k };
  const red = { ...head, bold: true, color: RED };
  const rows = c.content.questions.flatMap((q) => [
    ...q.markScheme.flatMap((m) => [
      leaf(marginNote(`${q.number}${q.parts.length > 1 ? plainLabel(m.label) : ""}`, m.marks, c.k), [text(schemeEntry(q, m).text, { ...small, bold: true }, { after: 4, keep: true })], true),
      ...(m.levels ?? []).map((l) => leaf([text(l.marks, red, { align: AlignmentType.RIGHT })], [para([...runs(`${l.level}  `, { ...head, bold: true }), ...runs(l.descriptor, small)], { after: 6 })], true)),
      ...m.guidance.map((g) => {
        const line = splitCredit(g);
        return leaf(line.marks === undefined ? [] : [para([...runs("✓ ", { ...red, font: "Segoe UI Symbol" }), ...runs(`${line.marks}`, red)], { align: AlignmentType.RIGHT })], [text(line.text, line.denied ? { ...small, color: RED } : small, { after: 3 })], true);
      }),
      leaf([], [...listings(m.listings, bold, { border: rule(1.2, RED), size: 9 * c.k }), gap(10)]),
    ]),
    ...(q.modelAnswer ? [...paragraphs(q.modelAnswer).map((p, i) => leaf([], [...(i ? [] : [text("Model answer", { ...head, bold: true, size: 11 * c.k }, { after: 3 })]), text(p, small, { after: 5, line: 1.3 })], !i && p.length < 900)), leaf([], [gap(12)])] : []),
  ]);
  return [grid([topMargin(36, COLS), ...rows], COLS)];
}

const size = { width: 11906, height: 16838 };
const inside = { page: { size, margin: { top: 900, bottom: 1000, left: 400, right: 800, footer: 460 } } };
const edge = { page: { size, margin: { top: 0, bottom: 0, left: 0, right: 0, header: 0, footer: 0 } } };
const band = { page: { size, margin: { top: 0, bottom: 1000, left: 0, right: 800, footer: 460 } } };
const foot = (label: string) => footer(`      ${label}`, { font: HEAD, size: 9, color: INK }, 530, false);

export const copybookWord: WordDesign = {
  fonts: [{ name: F, regular: "Literata-Regular", bold: "Literata-Bold" }, { name: HEAD, regular: "Besley-Regular", bold: "Besley-Bold" }, { name: SLAB, regular: "Besley-Black" }],
  body: { font: F, size: 11 },
  paper: (c) =>
    c.content.totalMarks <= 20
      ? [{ properties: band, footers: { default: foot(c.content.title) }, children: [...cover(c, false, false), gap(1), ...flow(c, true)] }]
      : [{ properties: edge, children: cover(c, false, true) }, { properties: inside, footers: { default: foot(c.content.title) }, children: flow(c) }],
  scheme: (c) => [{ properties: band, footers: { default: foot(`Mark scheme: ${c.content.title}`) }, children: [...cover(c, true, false), gap(1), ...marking(c)] }],
};
