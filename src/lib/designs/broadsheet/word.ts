import { AlignmentType, SectionType, type ISectionOptions } from "docx";
import { markWord, paragraphs, passages, plainLabel, printQuestion, schemeEntry, splitCredit, type DesignContext, type PrintPart, type PrintQuestion } from "../kit";
import { newPage, cell, dataTables, fieldRow, footer, gap, grid, lines, listings, options, para, picture, row, rule, runs, text, type Block, type RunLook, type WordDesign } from "../word-kit";

const F = "Newsreader";
const H = "Frank Ruhl Libre Black";
const INK = "#141414";
const RULE = "#8B8580";
const SALMON = "#F8E3D6";
const WIDTH = 511;
const COLS = [46, WIDTH - 110, 64];

function looks(k: number) {
  const body: RunLook = { font: F, size: 12 * k, color: INK };
  const bold: RunLook = { ...body, bold: true };
  const head: RunLook = { font: H, size: 28, color: INK };
  const table = { caption: { ...bold, size: 11.4 * k }, head: { ...bold, size: 9.8 * k }, cell: { ...body, size: 10.4 * k }, headFill: SALMON, fill: SALMON, topRule: rule(2.4, INK), headRule: rule(0.8, INK), rowRule: rule(0.4, RULE) };
  return { body, bold, head, table };
}

function masthead(c: DesignContext, scheme: boolean): Block[] {
  const { body, bold, head } = looks(1);
  const centre = { align: AlignmentType.CENTER };
  const crest = picture(c.crest, 52);
  const title = c.content.title;
  const size = title.length > 52 ? 24 : title.length > 30 ? 30 : title.length > 20 ? 40 : 50;
  const small = { ...bold, size: 10.4 };
  const edges = { top: rule(3, INK), bottom: rule(0.7, INK) };
  const pad = { top: 4, bottom: 4 };
  const each = WIDTH / 2;
  return [
    ...(crest ? [para([crest], { ...centre, after: 4 })] : []),
    text(title, { ...head, size }, { ...centre, line: 0.95, after: 6 }),
    grid([row([cell([text(scheme ? `${c.subject} mark scheme` : c.subject, small)], { width: each, borders: edges, pad }), cell([text(`${c.content.totalMarks} ${markWord(c.content.totalMarks)}, ${c.content.minutes} minutes`, small, { align: AlignmentType.RIGHT })], { width: each, borders: edges, pad })])], [each, each]),
    text(c.content.unitLabel, { ...body, size: 10.4 }, { ...centre, before: 6 }),
    ...(c.school ? [text(c.school, small, centre)] : []),
    ...(scheme ? [] : [gap(4), fieldRow([["Name", 2.4], ["Class", 1], ["Date", 1]], WIDTH, { ...body, size: 10.4 }, INK), gap(10), ...c.content.instructions.map((t) => text(t, { ...body, size: 10.8 * c.k }, { ...centre, after: 2 }))]),
    gap(14),
  ];
}

function part(p: PrintPart, q: PrintQuestion, first: boolean, k: number): Block[] {
  const { body, bold, head } = looks(k);
  const opens = first && !q.stem && !q.hasExtras;
  const edges = opens ? { top: rule(2.4, INK) } : {};
  const pad = { top: opens ? 7 : 2 };
  const label = plainLabel(p.label);
  return [
    grid([row([
      cell(opens ? [text(`${q.number}`, head, { line: 0.9 })] : [], { width: COLS[0], borders: edges, pad }),
      cell([para([...(label ? runs(`${label}   `, bold) : []), ...runs(p.ask, body)], { after: 3 }), ...options(p, body, bold), ...lines(Math.min(2, p.lines), WIDTH - COLS[0] - 2, RULE, 24 * k, F)], { width: COLS[1], borders: edges, pad }),
      cell([text(`${p.marks} ${markWord(p.marks)}`, { ...bold, size: 11 * k }, { align: AlignmentType.RIGHT })], { width: COLS[2], borders: edges, pad }),
    ], { whole: true })], COLS),
    grid([row([cell([gap(1)], { width: COLS[0] }), cell([...lines(p.lines - 2, WIDTH - COLS[0] - 2, RULE, 24 * k, F), gap(14)], { width: WIDTH - COLS[0] })])], [COLS[0], WIDTH - COLS[0]]),
  ];
}

const size = { width: 11906, height: 16838 };
const margin = { top: 800, bottom: 1060, left: 840, right: 840, footer: 440 };

function sections(c: DesignContext, label: string, blocks: { columns: boolean; children: Block[] }[]): ISectionOptions[] {
  return blocks.map(({ columns, children }, i) => ({
    properties: { type: i ? SectionType.CONTINUOUS : SectionType.NEXT_PAGE, page: { size, margin }, column: columns ? { count: 2, space: 400, separate: true } : undefined },
    footers: { default: footer(label, { font: F, size: 9, color: INK }, WIDTH, false, rule(0.6, INK)) },
    children,
  }));
}

function paper(c: DesignContext) {
  const { body, head, table } = looks(c.k);
  const story = { ...body, size: 10.8 * c.k };
  const sources = c.content.caseStudies.flatMap((cs) => [
    { columns: false, children: [para(runs(cs.title, { ...head, size: (cs.title.length > 40 ? 21 : 27) * Math.min(c.k, 1.2) }), { line: 0.95, before: 4, after: 7, keep: true, border: { top: { ...rule(0.7, INK), space: 8 } } })] },
    { columns: true, children: cs.body.flatMap(passages).map((p) => text(p, story, { after: 5, line: 1.15 })) },
    { columns: false, children: [...dataTables(cs, WIDTH, table, c.large), gap(8)] },
  ]);
  const questions = c.content.questions.map(printQuestion).flatMap((q): Block[] => [
    ...(q.newPage ? [newPage()] : []),
    ...(q.stem || q.hasExtras ? [para([...runs(`${q.number}   `, head), ...runs(q.stem ?? "", body)], { after: 6, keep: true, border: { top: { ...rule(2.4, INK), space: 6 } } }), ...dataTables(q.source, WIDTH, table, c.large), ...listings(q.source.listings, { ...looks(c.k).bold, size: 11 * c.k }, { fill: SALMON, size: 8.6 * c.k }), gap(4)] : []),
    ...q.parts.flatMap((p, i) => [...part(p, q, !i, c.k), gap(1)]),
  ]);
  return sections(c, `${c.subject}: ${c.content.title}`, [{ columns: false, children: masthead(c, false) }, ...sources, { columns: false, children: [...questions, text("End of questions", { ...looks(1).body, size: 10 }, { align: AlignmentType.CENTER, before: 6 })] }]);
}

function marking(c: DesignContext) {
  const { body, bold, head } = looks(c.k);
  const small = { ...body, size: 11 * c.k };
  const strong = { ...bold, size: 11 * c.k };
  const right = { align: AlignmentType.RIGHT };
  const blocks: { columns: boolean; children: Block[] }[] = [{ columns: false, children: masthead(c, true) }];
  for (const q of c.content.questions) {
    blocks.push({ columns: false, children: q.markScheme.flatMap((m, i) => {
      const edges = { top: i ? rule(0.5, RULE) : rule(2.4, INK) };
      const pad = { top: 6, bottom: 4 };
      const label = q.parts.length > 1 ? plainLabel(m.label) : "";
      return [
        grid([
          row([cell(i ? [] : [text(`${q.number}`, { ...head, size: 26 }, { line: 0.9 })], { width: COLS[0], borders: edges, pad }), cell([text(`${label ? `${label}   ` : ""}${schemeEntry(q, m).text}`, strong, { keep: true })], { width: COLS[1], borders: edges, pad }), cell([text(`${m.marks} ${markWord(m.marks)}`, strong, right)], { width: COLS[2], borders: edges, pad })], { whole: true }),
          ...(m.levels ?? []).map((l) => row([cell([], { width: COLS[0] }), cell([para([...runs(`${l.level}  `, strong), ...runs(l.descriptor, small)])], { width: COLS[1], fill: SALMON, pad: { top: 4, bottom: 4, left: 8, right: 8 } }), cell([text(l.marks, strong, right)], { width: COLS[2], fill: SALMON, pad: { top: 4, right: 8 } })], { whole: true })),
          ...m.guidance.map((g) => {
            const line = splitCredit(g);
            return row([cell([], { width: COLS[0] }), cell([text(line.text, line.denied ? strong : small)], { width: COLS[1], pad: { top: 1.5, bottom: 1.5 } }), cell([text(`${line.marks ?? ""}`, small, right)], { width: COLS[2] })], { whole: true });
          }),
        ], COLS),
        gap(9),
        ...listings(m.listings, strong, { fill: SALMON, size: 8.6 * c.k }),
      ];
    }) });
    if (q.modelAnswer) {
      blocks.push(
        { columns: false, children: [para(runs("Model answer", { ...head, size: 15 * c.k }), { after: 5, keep: true, border: { top: { ...rule(0.7, INK), space: 6 } } })] },
        { columns: true, children: paragraphs(q.modelAnswer).map((p) => text(p, small, { after: 5 })) },
        { columns: false, children: [gap(8)] },
      );
    }
  }
  return sections(c, `Mark scheme: ${c.content.title}`, blocks);
}

export const broadsheetWord: WordDesign = {
  fonts: [{ name: F, regular: "Newsreader-Regular", bold: "Newsreader-Bold" }, { name: H, regular: "FrankRuhlLibre-Black" }],
  body: { font: F, size: 12 },
  paper,
  scheme: marking,
};
