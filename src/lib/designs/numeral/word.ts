import { AlignmentType } from "docx";
import { markWord, paragraphs, passages, plainLabel, printQuestion, schemeEntry, splitCredit, type DesignContext, type PrintPart } from "../kit";
import { BREAK, pagedGrid, cell, dataTables, fieldRow, footer, gap, grid, lines, listings, options, para, picture, row, rule, text, type Block, type RunLook, type WordDesign } from "../word-kit";

const F = "Schibsted Grotesk";
const H = "Schibsted Grotesk Black";
const INK = "#1B1719";
const WINE = "#7B1E3A";
const GREY = "#6E676A";
const LINE = "#A59EA1";
const TINT = "#F4F1F2";
const COLS = [88, 54, 373];
const MAIN = COLS[2];
const RIGHT = { align: AlignmentType.RIGHT };

function looks(k: number) {
  const body: RunLook = { font: F, size: 11.2 * k, color: INK };
  const bold: RunLook = { ...body, bold: true };
  const black: RunLook = { font: H, size: 27, color: INK };
  const quiet: RunLook = { ...body, size: Math.min(9.6 * k, 11), color: GREY };
  const table = { caption: { ...bold, size: 10.4 * k }, head: { ...bold, size: 9.4 * k, color: WINE }, cell: { ...body, size: 10.4 * k }, headRule: rule(0.6, LINE), rowRule: rule(0.6, LINE) };
  return { body, bold, black, quiet, table };
}

const numeral = (n: number): Block => text(`${n}`, { font: H, size: n > 9 ? 50 : 68, color: WINE }, { line: 0.72 });

function band(first: Block[], middle: Block[], main: Block[], whole = false, bottom = 0) {
  return row([cell(first, { width: COLS[0] }), cell(middle, { width: COLS[1], pad: { right: 12 } }), cell(main, { width: MAIN, pad: { bottom } })], { whole });
}

function side(label: string, marks: number, k: number): Block[] {
  const { bold, quiet } = looks(k);
  return [...(label ? [text(label, bold, RIGHT)] : []), text(`${marks} ${markWord(marks)}`, quiet, RIGHT)];
}

function opening(c: DesignContext, scheme: boolean) {
  const { body, bold, black, quiet } = looks(1);
  const title = c.content.title;
  const crest = picture(c.crest, 56);
  const figure = (value: number, unit: string) => [text(`${value}`, black, { line: 0.95 }), text(unit, { ...quiet, size: 10 }, { after: 8 })];
  return band(
    [...figure(c.content.totalMarks, markWord(c.content.totalMarks)), ...figure(c.content.minutes, "minutes"), ...(crest ? [para([crest])] : [])],
    [],
    [
      text(scheme ? `${c.subject} mark scheme` : c.subject, { ...bold, color: WINE }),
      text(title, { ...black, size: title.length > 48 ? 24 : title.length > 24 ? 31 : 38 }, { line: 0.95, before: 4, after: 7 }),
      text(c.content.unitLabel, { ...body, size: 10.6 }),
      ...(c.school ? [text(c.school, { ...bold, size: 10.6 })] : []),
      ...(scheme ? [] : [gap(14), fieldRow([["Name", 2.3], ["Class", 1], ["Date", 1]], MAIN, { ...quiet, size: 9.6 }, INK), gap(16), ...c.content.instructions.map((t) => text(t, { ...body, size: 11 * c.k }, { after: 2 }))]),
      gap(28),
    ],
  );
}

function part(p: PrintPart, number: number | null, k: number) {
  const { body, bold } = looks(k);
  return [
    band(number ? [numeral(number)] : [], side(plainLabel(p.label), p.marks, k), [text(p.ask, body, { after: 3 }), ...options(p, body, bold), ...lines(Math.min(2, p.lines), MAIN - 2, LINE, 25 * k, F)], true),
    band([], [], [...lines(p.lines - 2, MAIN - 2, LINE, 25 * k, F), gap(20)]),
  ];
}

function paper(c: DesignContext): Block[] {
  const { body, bold, black, quiet, table } = looks(c.k);
  const code = { fill: TINT, size: 8 * c.k };
  const rows = [
    opening(c, false),
    ...c.content.caseStudies.flatMap((cs) => [
      band([], [], [text(cs.title, { ...black, size: 19 * c.k }, { line: 1, after: 7, keep: true })], true),
      ...cs.body.flatMap(passages).map((p) => band([], [], [text(p, body, { after: 7, line: 1.3 })])),
      band([], [], [...dataTables(cs, MAIN, table, c.large), gap(14)]),
    ]),
    ...c.content.questions.map(printQuestion).flatMap((q) => {
      const led = Boolean(q.stem || q.hasExtras);
      return [
        ...(q.newPage ? [BREAK] as const : []),
        ...(led ? [band([numeral(q.number)], [], [...(q.stem ? [text(q.stem, body, { after: 5, keep: true })] : []), ...dataTables(q.source, MAIN, table, true), ...listings(q.source.listings, bold, code), gap(6)])] : []),
        ...q.parts.flatMap((p, i) => part(p, !i && !led ? q.number : null, c.k)),
        band([], [], [gap(10)]),
      ];
    }),
    band([], [], [text("End of questions", quiet)], true),
  ];
  return pagedGrid(rows, COLS);
}

function marking(c: DesignContext): Block[] {
  const { body, bold } = looks(c.k);
  const small = { ...body, size: 10.4 * c.k };
  const strong = { ...small, bold: true };
  const rows = [
    opening(c, true),
    ...c.content.questions.flatMap((q) => [
      ...q.markScheme.flatMap((m, i) => [
        band(i ? [] : [numeral(q.number)], side(q.parts.length > 1 ? plainLabel(m.label) : "", m.marks, c.k), [
          text(schemeEntry(q, m).text, strong, { after: 5 }),
          ...(m.levels ?? []).flatMap((l) => [text(`${l.level}, ${l.marks} marks`, { ...strong, color: WINE }, { keep: true }), text(l.descriptor, small, { after: 5 })]),
          ...(m.guidance.length ? [grid(m.guidance.map((g) => {
            const line = splitCredit(g);
            return row([cell([text(line.text, line.denied ? { ...small, color: WINE } : small)], { width: MAIN - 30, pad: { bottom: 2.5 } }), cell([text(`${line.marks ?? ""}`, strong, RIGHT)], { width: 30 })], { whole: true });
          }), [MAIN - 30, 30])] : []),
          ...listings(m.listings, bold, { fill: TINT, size: 8 * c.k }),
          gap(1),
        ], false, 14),
      ]),
      ...(q.modelAnswer ? [band([], [], [text("Model answer", { ...strong, color: WINE }, { after: 3, keep: true }), ...paragraphs(q.modelAnswer).map((p) => text(p, small, { after: 5, line: 1.3 })), gap(16)])] : []),
    ]),
  ];
  return [grid(rows, COLS)];
}

const page = { page: { size: { width: 11906, height: 16838 }, margin: { top: 920, bottom: 1060, left: 720, right: 880, footer: 480 } } };
const foot = (label: string) => footer(label, { font: F, size: 9, color: GREY }, 515, false);

export const numeralWord: WordDesign = {
  fonts: [{ name: F, regular: "SchibstedGrotesk-Regular", bold: "SchibstedGrotesk-Bold" }, { name: H, regular: "SchibstedGrotesk-Black" }],
  body: { font: F, size: 11.2 },
  paper: (c) => [{ properties: page, footers: { default: foot(c.content.title) }, children: paper(c) }],
  scheme: (c) => [{ properties: page, footers: { default: foot(`Mark scheme: ${c.content.title}`) }, children: marking(c) }],
};
