import { AlignmentType, BorderStyle, PageOrientation } from "docx";
import { markWord, paragraphs, passages, plainLabel, printQuestion, schemeEntry, splitCredit, type DesignContext } from "../kit";
import { newPage, cell, dataTables, fieldRow, footer, gap, grid, lines, listings, options, para, picture, row, rule, runs, text, type Block, type CellLook, type RunLook, type WordDesign } from "../word-kit";

const F = "Lexend";
const BIG = "Bowlby One";
const INK = "#171114";
const PINK = "#D4145F";
const BLUSH = "#FCE3EC";
const STUB = 60;
const GAP = 12;

function looks(k: number) {
  const body: RunLook = { font: F, size: 10.2 * k, color: INK };
  const bold: RunLook = { ...body, bold: true };
  const big: RunLook = { font: BIG, size: 20, color: PINK };
  const table = { caption: { ...bold, size: 9 * k }, head: { ...bold, size: 9 * k }, cell: { ...body, size: 9.2 * k }, headFill: BLUSH, outer: rule(1.2, PINK), headRule: rule(0.8, PINK), rowRule: rule(0.8, PINK) };
  return { body, bold, big, table };
}

type Slip = { number: string; foot?: string; solid: boolean; wide: boolean; newPage?: boolean; body: (width: number) => Block[] };

function ticket(slip: Slip, width: number): ReturnType<typeof cell>[] {
  const { bold, big } = looks(1);
  const edge = rule(1.4, PINK);
  const cut = rule(1.4, PINK, BorderStyle.DASHED);
  const on = slip.solid ? "#FFFFFF" : PINK;
  const stub: CellLook = { width: STUB, fill: slip.solid ? PINK : BLUSH, pad: { top: 7, bottom: 7 }, borders: { top: edge, bottom: edge, left: edge, right: slip.solid ? rule(1.4, "#FFFFFF", BorderStyle.DASHED) : cut } };
  const centre = { align: AlignmentType.CENTER };
  return [
    cell([text(slip.number, { ...big, color: on }, { ...centre, line: 1 }), ...(slip.foot ? [text(slip.foot, { ...bold, size: 9, color: slip.solid ? "#FFFFFF" : INK }, { ...centre, before: 4 })] : [])], stub),
    cell(slip.body(width - STUB - 24), { width: width - STUB, pad: { top: 8, bottom: 9, left: 12, right: 12 }, borders: { top: edge, bottom: edge, right: edge } }),
  ];
}

function lay(slips: Slip[], width: number, columns: number): Block[] {
  const half = (width - GAP) / 2;
  const out: Block[] = [];
  for (let i = 0; i < slips.length; i++) {
    const a = slips[i];
    const b = slips[i + 1];
    if (a.newPage) out.push(newPage());
    if (columns > 1 && !a.wide && b && !b.wide && !b.newPage) {
      out.push(grid([row([...ticket(a, half), cell([], { width: GAP }), ...ticket(b, half)], { whole: true })], [STUB, half - STUB, GAP, STUB, half - STUB]), gap(9));
      i++;
    } else out.push(grid([row(ticket(a, width))], [STUB, width - STUB]), gap(9));
  }
  return out;
}

function questionSlips(c: DesignContext): Slip[] {
  const { body, bold, table } = looks(c.k);
  return c.content.questions.map(printQuestion).flatMap((q) => {
    const slips: Slip[] = [
    ...(q.stem || q.hasExtras ? [{ number: `${q.number}`, solid: false, wide: true, body: (w: number) => [...(q.stem ? [text(q.stem, body, { keep: true })] : []), ...dataTables(q.source, w, table, c.large), ...listings(q.source.listings, bold, { fill: BLUSH, size: 9 * c.k })] }] : []),
    ...q.parts.map((p) => ({
      number: `${q.number}${plainLabel(p.label)}`,
      foot: `${p.marks} ${markWord(p.marks)}`,
      solid: true,
      wide: p.lines > 7 || p.ask.length > 280 || p.options.some((o) => o.text.length > 80),
      body: (w: number) => [text(p.ask, body), ...options(p, body, { ...bold, color: PINK }), ...lines(p.lines, w, "#B98A9B", 22 * c.k, F)],
    })),
    ];
    slips[0].newPage = q.newPage;
    return slips;
  });
}

function schemeSlips(c: DesignContext): Slip[] {
  const { body, bold, big } = looks(c.k);
  const small = { ...body, size: 9.4 * c.k };
  return c.content.questions.flatMap((q) => [
    ...q.markScheme.map((m) => {
      const entry = schemeEntry(q, m);
      return {
        number: `${q.number}${q.parts.length > 1 ? plainLabel(m.label) : ""}`,
        foot: `${m.marks} ${markWord(m.marks)}`,
        solid: false,
        wide: Boolean(m.levels?.length || m.listings?.length) || entry.text.length + m.guidance.join("").length > 620,
        body: () => [
          text(entry.text, { ...small, bold: true }, { after: 3 }),
          ...(m.levels ?? []).map((l) => para([...runs(`${l.level}  `, { ...small, bold: true }), ...runs(`${l.marks}  `, { ...small, bold: true, color: PINK }), ...runs(l.descriptor, small)], { after: 3 })),
          ...m.guidance.map((g) => {
            const line = splitCredit(g);
            return para([...runs(line.marks === undefined ? "" : `${line.marks}  `, { ...big, size: 10 * c.k }), ...runs(line.text, { ...small, bold: line.denied })], { after: 2 });
          }),
          ...listings(m.listings, bold, { fill: BLUSH, size: 9 * c.k }),
        ],
      };
    }),
    ...(q.modelAnswer ? [{ number: `${q.number}`, foot: "Model", solid: true, wide: q.modelAnswer.length > 420, body: () => paragraphs(q.modelAnswer ?? "").map((p) => text(p, small, { after: 3 })) }] : []),
  ]);
}

function section(c: DesignContext, scheme: boolean) {
  const { body, bold, big, table } = looks(c.k);
  const width = c.large ? 543 : 790;
  const title = c.content.title;
  const crest = picture(c.crest, 44);
  const white = "#FFFFFF";
  const head: Block[] = [
    grid([row([
      cell([text(title, { ...big, color: white, size: title.length > 40 || c.large ? 20 : 28 }, { line: 1, after: 3 }), text(`${c.subject}${scheme ? " mark scheme" : ""}. ${c.content.unitLabel}`, { ...body, size: 9.6, color: white })], { width: width - 130, fill: PINK, middle: true, pad: { left: 18, top: 12, bottom: 12, right: 10 } }),
      cell([...(crest ? [para([crest], { align: AlignmentType.CENTER })] : []), text(scheme ? `${c.content.totalMarks} marks` : `/ ${c.content.totalMarks}`, { ...big, size: 18, color: white }, { align: AlignmentType.CENTER }), text(`${c.content.minutes} minutes`, { ...bold, size: 9.6, color: white }, { align: AlignmentType.CENTER })], { width: 130, fill: PINK, middle: true, borders: { left: rule(2, white, BorderStyle.DASHED) } }),
    ])], [width - 130, 130]),
    gap(6),
  ];
  if (!scheme) head.push(fieldRow([["Name", 2.4], ["Class", 1], [c.school ?? "Date", 1.2]], width, { ...bold, size: 9.6 }, INK), gap(6), ...c.content.instructions.map((t) => text(t, { ...body, size: 9.4 * c.k }, { after: 2 })), gap(6));
  const sources = scheme ? [] : c.content.caseStudies.flatMap((cs) => [
    grid([row([cell([text(cs.title, { ...big, size: 14 * c.k }, { after: 4 }), ...cs.body.flatMap(passages).map((p) => text(p, body, { after: 5 })), ...dataTables(cs, width - 32, table, c.large)], { width, fill: BLUSH, pad: { left: 16, right: 16, top: 10, bottom: 6 } })])], [width]),
    gap(9),
  ]);
  return {
    properties: { page: { size: { width: 11906, height: 16838, orientation: c.large ? PageOrientation.PORTRAIT : PageOrientation.LANDSCAPE }, margin: { top: 500, bottom: 700, left: 520, right: 520, footer: 320 } } },
    footers: { default: footer(scheme ? `Mark scheme: ${title}` : title, { ...body, size: 8.4 }, width) },
    children: [...head, ...sources, ...lay(scheme ? schemeSlips(c) : questionSlips(c), width, c.large ? 1 : 2)],
  };
}

export const raffleWord: WordDesign = {
  fonts: [{ name: F, regular: "Lexend-Regular", bold: "Lexend-Bold" }, { name: BIG, regular: "BowlbyOne-Regular" }],
  body: { font: F, size: 10.2 },
  paper: (c) => [section(c, false)],
  scheme: (c) => [section(c, true)],
};
