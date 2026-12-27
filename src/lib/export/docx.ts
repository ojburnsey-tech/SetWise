import "server-only";
import {
  AlignmentType,
  BorderStyle,
  Document,
  Footer,
  FrameAnchorType,
  HeightRule,
  ImageRun,
  LeaderType,
  LineRuleType,
  Packer,
  PageNumber,
  Paragraph,
  Table,
  TableCell,
  TableLayoutType,
  TableRow,
  TabStopType,
  TextRun,
  VerticalAlign,
  WidthType,
  type IParagraphOptions,
} from "docx";
import { drawFigures, figureBlocks } from "@/lib/figures/word";
import { typesetPaper } from "@/lib/figures/typeset";
import { newPage } from "@/lib/designs/word-kit";
import { spaceBlocks } from "@/lib/designs/word-space";
import { columnWeights, leadHeight, narrowEnough, numeric, paragraphs, printQuestion, splitCredit, type PrintPart, type PrintQuestion } from "@/lib/designs/kit";
import { answerRoom, takeSpace } from "@/lib/papers/space";
import { plainWords, styledRuns } from "@/lib/papers/wording";
import type { Exhibits, Listing, PaperContent } from "@/lib/papers/types";
import { NOT_OFFICIAL, codeLines, listingTitle, partTotal, printTables, tablesFor } from "@/lib/papers/types";
import { fontDocx, type TemplateStyle } from "@/lib/templates";
import { designContext } from "@/lib/designs/context";
import { renderDesignDocx } from "@/lib/designs/word";
import type { Branding } from "./pdf";

const PT = 20;
const WIDTH = 9746;
const PAGE = { size: { width: 11906, height: 16838 }, margin: { top: 960, bottom: 1160, left: 1080, right: 1080, header: 500, footer: 480 } };
const RULE = { style: BorderStyle.SINGLE, size: 6, color: "111111" };
const NONE = { style: BorderStyle.NONE, size: 0, color: "auto" };
const PLAIN = { top: NONE, bottom: NONE, left: NONE, right: NONE };
const DOTS = "777C85";

type Opts = {
  content: PaperContent;
  style: TemplateStyle;
  branding?: Branding;
  levelLabel: string;
  subjectLabel: string;
  enlarged?: boolean;
  what: "paper" | "markscheme" | "both";
};

function hex(c: string) {
  return c.replace("#", "");
}

function crestImage(dataUrl: string) {
  const m = /^data:image\/(png|jpe?g|gif);base64,(.+)$/.exec(dataUrl);
  if (!m) return null;
  const type = m[1] === "jpeg" || m[1] === "jpg" ? "jpg" : (m[1] as "png" | "gif");
  return new ImageRun({ type, data: Buffer.from(m[2], "base64"), transformation: { width: 56, height: 56 } });
}

const SHEET = 735;
const OPENING = 230;

export async function renderDocx(o: Opts) {
  o = { ...o, content: typesetPaper(o.content) };
  await drawFigures(o.content);
  if (o.style.design) return renderDesignDocx(o.style.design, designContext(o), o.what);
  const large = Boolean(o.enlarged);
  const k = large ? 16 / 11 : 1;
  const page = large ? { ...PAGE, margin: { ...PAGE.margin, bottom: 1440 } } : PAGE;
  const size = large ? 32 : 22;
  const smaller = size - 2;
  const NUMBER = Math.round(480 * k);
  const LABEL = Math.round(500 * k);
  const bodyFont = fontDocx(o.style.bodyFont);
  const headFont = fontDocx(o.style.headingFont);
  const accent = hex(o.style.accent);
  const bold = o.style.headingWeight === "bold";
  const c = o.content;

  type Look = Partial<{ bold: boolean; size: number; color: string }>;
  const text = (t: string, look: Look = {}) => new TextRun({ text: t, size, font: bodyFont, ...look });
  const lines = (t: string, look: Look = {}) => t.split("\n").flatMap((line, i) => {
    const pieces = styledRuns(line);
    return (pieces.length ? pieces : [{ text: "", bold: false, underline: false }]).map((piece, n) =>
      new TextRun({ text: piece.text, size, font: bodyFont, ...look, bold: piece.bold || look.bold || undefined, underline: piece.underline ? {} : undefined, break: i && !n ? 1 : 0 }));
  });
  const para = (children: IParagraphOptions["children"], look: Omit<IParagraphOptions, "children"> = {}) => new Paragraph({ keepLines: true, widowControl: true, ...look, children });
  const gap = (points: number, keepNext = false) => new Paragraph({ children: [], keepNext, spacing: { before: 0, after: 0, line: points * PT, lineRule: LineRuleType.EXACT } });

  const fixed = (rows: TableRow[], widths: number[], indent = 0) => new Table({
    rows,
    layout: TableLayoutType.FIXED,
    width: { size: widths.reduce((a, b) => a + b, 0), type: WidthType.DXA },
    columnWidths: widths,
    indent: { size: indent, type: WidthType.DXA },
  });
  const cell = (children: Paragraph[], width: number, borders: ConstructorParameters<typeof TableCell>[0]["borders"], pad = 60) => new TableCell({
    children,
    width: { size: width, type: WidthType.DXA },
    borders,
    verticalAlign: VerticalAlign.TOP,
    margins: { marginUnitType: WidthType.DXA, top: pad, bottom: pad, left: 110, right: 110 },
  });
  const BOXED = { top: RULE, bottom: RULE, left: RULE, right: RULE };

  const cover = (heading: string, pupil: boolean) => {
    const out: (Paragraph | Table)[] = [];
    const crest = o.branding?.crestOnPapers !== false && o.branding?.crest ? crestImage(o.branding.crest) : null;
    if (crest) out.push(new Paragraph({ alignment: AlignmentType.RIGHT, children: [crest] }));
    if (o.branding?.schoolName) out.push(para([text(o.branding.schoolName, { bold: true, size: smaller })], { spacing: { after: 100 } }));
    out.push(
      para([new TextRun({ text: `${o.levelLabel} ${o.subjectLabel}`.toUpperCase(), size: Math.round(18 * k), color: accent, font: bodyFont })]),
      para([new TextRun({ text: c.unitLabel, bold, size: Math.round(26 * k), font: headFont })], { spacing: { before: 40 } }),
      para([new TextRun({ text: heading, bold, size: Math.round(40 * k), color: accent, font: headFont })], { spacing: { before: 60, after: 100 } }),
      para([text(`Time: ${c.minutes} minutes      Total marks: ${c.totalMarks}`, { bold: true, size: size - 1 })], { border: { bottom: { ...RULE, size: 12, space: 8 } }, spacing: { after: 160 } }),
    );
    if (!pupil) return out;
    const shares: [string, number][] = [["Name", 0.47], ["Class", 0.17], ["Date", 0.19], ["Mark", 0.17]];
    const widths = shares.map(([, share]) => Math.round(WIDTH * share));
    out.push(fixed([new TableRow({
      cantSplit: true,
      height: { value: Math.round(680 * k), rule: HeightRule.ATLEAST },
      children: shares.map(([name], i) => cell([
        new Paragraph({ children: [text(name, { size: Math.round(16 * k) })] }),
        ...(name === "Mark" ? [new Paragraph({ alignment: AlignmentType.RIGHT, spacing: { before: 40 }, children: [text(`/ ${c.totalMarks}`, { bold: true })] })] : []),
      ], widths[i], BOXED)),
    })], widths));
    return out;
  };

  const tableBlocks = (of: Exhibits, indent: number, keepNext: boolean, number?: number) => {
    const room = WIDTH - indent;
    let waiting = number;
    const title = (value: string, after: number) => {
      const lead = waiting;
      waiting = undefined;
      return para([...(lead === undefined ? [] : [text(`${lead}\t`, { bold: true })]), text(value, { bold: true, size: smaller })], {
        keepNext: true,
        indent: { left: indent, hanging: lead === undefined ? 0 : indent },
        spacing: { before: lead === undefined ? 120 : 360, after },
        tabStops: [{ type: TabStopType.LEFT, position: indent }],
      });
    };
    const limit = !large && narrowEnough(of, 74) ? 8 : large ? 4 : 5;
    return [
      ...printTables(of, limit).flatMap((table) => {
        const weights = columnWeights(table);
        const sum = weights.reduce((a, b) => a + b, 0);
        const widths = weights.map((weight) => Math.floor((room * weight) / sum));
        const centred = table.columns.map((_, i) => i > 0 && table.rows.every((r) => numeric(r[i] ?? "")));
        const make = (value: string, i: number, look: Look, keep: boolean) => cell([
          new Paragraph({ keepNext: keep, alignment: centred[i] ? AlignmentType.CENTER : AlignmentType.LEFT, children: lines(value, { size: smaller, ...look }) }),
        ], widths[i], BOXED, 70);
        return [
          ...(table.caption || waiting !== undefined ? [title(table.caption, 80)] : [gap(6, true)]),
          fixed([
            ...(table.columns.some(Boolean) ? [new TableRow({ tableHeader: true, cantSplit: true, children: table.columns.map((h, i) => make(h, i, { bold: true }, true)) })] : []),
            ...table.rows.map((r, n) => new TableRow({ cantSplit: true, children: table.columns.map((_, i) => make(r[i] ?? "", i, {}, keepNext || n < Math.min(table.rows.length - 1, 12))) })),
          ], widths, indent),
          gap(8, keepNext),
        ];
      }),
      ...figureBlocks(of, (room / PT) * 0.98, large, (value) => title(value, 60), { indent, keepNext }),
    ];
  };

  const listingBlocks = (listings: Listing[] | undefined, indent: number, keepNext: boolean) =>
    (listings ?? []).flatMap((listing) => [
      para([text(listingTitle(listing), { bold: true, size: smaller })], { keepNext: true, indent: { left: indent }, spacing: { before: 140, after: 60 } }),
      para(codeLines(listing).map((line, i) => new TextRun({ text: line, size: size - 4, font: "Courier New", break: i ? 1 : 0 })), {
        keepLines: codeLines(listing).length <= 30,
        keepNext,
        indent: { left: indent + 160 },
        spacing: { after: 140 },
        border: { left: { style: BorderStyle.SINGLE, size: 6, color: "999999", space: 8 } },
      }),
    ]);

  const BULLET = /^\s*•\s+/;

  const wording = (value: string, look: { indent: number; hanging?: number; first?: InstanceType<typeof TextRun>[]; marks?: number; before: number; keepNext: boolean }): Paragraph[] => {
    const rows = value.split("\n").reduce<{ point: boolean; text: string }[]>((out, line) => {
      const point = BULLET.test(line);
      const last = out.at(-1);
      if (!point && last && !last.point) last.text += `\n${line}`;
      else out.push({ point, text: line.replace(BULLET, "") });
      return out;
    }, []);
    return rows.map((row, i) => {
      const inset = look.indent + (row.point ? 240 : 0);
      const lastRow = i === rows.length - 1;
      return para([
        ...(i ? [] : look.first ?? []),
        ...(row.point ? [text("•\t")] : []),
        ...lines(row.text),
        ...(lastRow && look.marks ? [text(`\t[${look.marks}]`, { bold: true })] : []),
      ], {
        keepNext: look.keepNext || !lastRow,
        spacing: { before: i ? 30 : look.before, line: 276, lineRule: LineRuleType.AUTO },
        indent: { left: inset, hanging: row.point ? 240 : i ? 0 : look.hanging ?? 0, right: 0 },
        tabStops: [...(i || !look.hanging ? [] : [{ type: TabStopType.LEFT, position: inset - look.hanging + NUMBER }]), { type: TabStopType.LEFT, position: inset }, { type: TabStopType.RIGHT, position: WIDTH }],
      });
    });
  };

  const answerLines = (n: number, indent: number) =>
    Array.from({ length: n }, (_, i) => new Paragraph({
      keepNext: i < Math.min(2, n - 1) || i === n - 2,
      indent: { left: indent },
      spacing: { before: Math.round(210 * k), after: 0, line: Math.round(250 * k), lineRule: LineRuleType.EXACT },
      tabStops: [{ type: TabStopType.RIGHT, position: WIDTH, leader: LeaderType.DOT }],
      children: [new TextRun({ text: "\t", size: smaller, color: DOTS, font: bodyFont })],
    }));

  const answer = (p: PrintPart, indent: number): (Paragraph | Table)[] => {
    const { placed } = takeSpace(p.ask);
    if (placed) return [gap(4, true), ...spaceBlocks(placed, (WIDTH - indent) / PT, indent / PT)];
    const room = answerRoom(o.subjectLabel, p.ask);
    if (!p.lines || room === "lines") return answerLines(p.lines, indent);
    const height = Math.min(14, p.lines) - (room === "working" ? 1 : 0);
    const start = WIDTH - Math.round(4300 * k);
    return [
      ...(height ? [new Paragraph({ children: [], keepNext: room === "working", spacing: { before: 0, after: 0, line: Math.round(height * 460 * k), lineRule: LineRuleType.EXACT } })] : []),
      ...(room === "working" ? [new Paragraph({
        indent: { left: start },
        tabStops: [{ type: TabStopType.RIGHT, position: WIDTH, leader: LeaderType.DOT }],
        children: [text("Answer "), new TextRun({ text: "\t", size: smaller, color: DOTS, font: bodyFont })],
      })] : []),
    ];
  };

  const partBlocks = (p: PrintPart, first: { number: number } | null, before: number) => {
    const indent = NUMBER + (p.label ? LABEL : 0);
    const answered = answer(p, indent);
    const lead = first ? [text(`${first.number}\t`, { bold: true }), ...(p.label ? [text(`${p.label}\t`)] : [])] : p.label ? [text(`${p.label}\t`)] : [];
    const hanging = first ? indent : p.label ? LABEL : 0;
    const ask = takeSpace(p.ask).text;
    const choices = p.options.map((option, i) => {
      const last = i === p.options.length - 1;
      return para([
        new TextRun({ text: "☐", size, font: "Segoe UI Symbol" }), text(`\t${option.letter}\t`, { bold: true }), ...lines(option.text),
        ...(last ? [text(`\t[${p.marks}]`, { bold: true })] : []),
      ], {
        keepNext: !last || answered.length > 0,
        spacing: { before: 70 },
        indent: { left: indent + 860, hanging: 860 },
        tabStops: [{ type: TabStopType.LEFT, position: indent + 420 }, { type: TabStopType.LEFT, position: indent + 860 }, { type: TabStopType.RIGHT, position: WIDTH }],
      });
    });
    return [
      ...wording(ask, { indent, hanging, first: lead, marks: choices.length ? undefined : p.marks, before, keepNext: choices.length + answered.length > 0 }),
      ...choices,
      ...answered,
    ];
  };

  const questionBlocks = (q: PrintQuestion): (Paragraph | Table)[] => {
    const led = Boolean(q.stem || q.hasExtras);
    return [
      ...(q.stem ? wording(q.stem, { indent: NUMBER, hanging: NUMBER, first: [text(`${q.number}\t`, { bold: true })], before: 360, keepNext: true }) : []),
      ...tableBlocks(q.source, NUMBER, true, led && !q.stem ? q.number : undefined),
      ...listingBlocks(q.source.listings, NUMBER, true),
      ...q.parts.flatMap((p, i) => partBlocks(p, i || led ? null : { number: q.number }, i ? 280 : led ? 120 : 360)),
    ];
  };

  const points = (of: string[], left = 0) => of.map((t) => para([text("•\t"), ...lines(t)], { spacing: { after: 40 }, indent: { left: left + 240, hanging: 240 }, tabStops: [{ type: TabStopType.LEFT, position: left + 240 }] }));

  const paperChildren: (Paragraph | Table)[] = [
    ...cover(c.title, true),
    gap(9),
    fixed([new TableRow({ cantSplit: true, children: [cell([para([text("Instructions to candidates", { bold: true })], { spacing: { after: 60 } }), ...points(c.instructions)], WIDTH, BOXED, 130)] })], [WIDTH]),
    gap(6),
  ];
  for (const cs of c.caseStudies) {
    paperChildren.push(para([new TextRun({ text: cs.title, bold, size: Math.round(26 * k), color: accent, font: headFont })], { keepNext: true, spacing: { before: 200, after: 100 } }));
    for (const p of cs.body.flatMap(paragraphs)) paperChildren.push(new Paragraph({ widowControl: true, spacing: { after: 130, line: 276, lineRule: LineRuleType.AUTO }, children: lines(p) }));
    paperChildren.push(...tableBlocks(cs, 0, false));
  }
  const questions = c.questions.map(printQuestion);
  const reading = c.caseStudies.reduce((sum, cs) => {
    const body = cs.body.flatMap(paragraphs);
    return sum + 34 * k + body.length * 7 + leadHeight({ stem: body.join("\n"), source: { tables: tablesFor(cs), figures: cs.figures }, scale: k });
  }, OPENING * k);
  const filled = (reading % SHEET) / SHEET;
  const apart = c.caseStudies.length > 0 && !c.fit && filled > 0.5 && filled < 0.95;
  if (apart) paperChildren.push(newPage());
  for (const [i, q] of questions.entries()) {
    if (q.newPage && (i || !apart)) paperChildren.push(newPage());
    paperChildren.push(...questionBlocks(q));
  }
  const ending = [text("THIS IS THE END OF THE QUESTION PAPER", { bold: true, size: smaller - 2 })];
  if (paperChildren.at(-1) instanceof Paragraph) {
    paperChildren.splice(-1, 0, new Paragraph({
      alignment: AlignmentType.CENTER,
      frame: { type: "absolute", position: { x: PAGE.margin.left, y: page.size.height - page.margin.bottom + 30 }, width: WIDTH, height: 240, anchor: { horizontal: FrameAnchorType.PAGE, vertical: FrameAnchorType.PAGE } },
      children: ending,
    }));
  } else paperChildren.push(new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 60 }, children: ending }));

  const inset = NUMBER + LABEL;
  const msChildren: (Paragraph | Table)[] = [...cover(`Mark scheme: ${c.title}`, false)];
  const levelWidths = [Math.round(1050 * k), Math.round(950 * k)];
  const levelTable = (levels: NonNullable<PaperContent["questions"][number]["markScheme"][number]["levels"]>) => {
    const widths = [...levelWidths, WIDTH - inset - levelWidths[0] - levelWidths[1]];
    const line = (values: string[], head: boolean) => new TableRow({
      cantSplit: true,
      tableHeader: head,
      children: values.map((value, i) => cell([new Paragraph({ keepNext: head, children: lines(value, { size: smaller, bold: head || !i }) })], widths[i], { ...PLAIN, bottom: { ...RULE, size: head ? 6 : 4, color: head ? "111111" : "8A8F98" } })),
    });
    return fixed([line(["Level", "Marks", "What the answer shows"], true), ...levels.map((l) => line([l.level, l.marks, l.descriptor], false))], widths, inset);
  };
  for (const q of c.questions) {
    for (const m of q.markScheme) {
      const partText = plainWords(q.parts.find((p) => p.label === m.label)?.text ?? "");
      const name = q.parts.length > 1 ? `${q.number} ${m.label}` : `${q.number}`;
      msChildren.push(para([text(`${name}\t`, { bold: true }), ...lines(partText, { bold: true }), text(`\t[${m.marks}]`, { bold: true })], {
        keepNext: true,
        spacing: { before: 280, after: 80 },
        indent: { left: inset, hanging: inset },
        tabStops: [{ type: TabStopType.LEFT, position: inset }, { type: TabStopType.RIGHT, position: WIDTH }],
      }));
      if (m.levels?.length) {
        msChildren.push(levelTable(m.levels), gap(6, true));
        if (m.guidance.length) msChildren.push(para([text("Points the answer may include", { bold: true, size: smaller })], { keepNext: true, indent: { left: inset }, spacing: { after: 40 } }));
      }
      for (const g of m.guidance) {
        const credit = splitCredit(g);
        msChildren.push(para([text("•\t", { size: smaller }), ...lines(credit.text, { size: smaller }), ...(credit.marks === undefined ? [] : [text(`\t[${credit.marks}]`, { size: smaller })])], {
          spacing: { after: 50 },
          indent: { left: inset + 240, hanging: 240 },
          tabStops: [{ type: TabStopType.LEFT, position: inset + 240 }, { type: TabStopType.RIGHT, position: WIDTH }],
        }));
      }
      msChildren.push(...listingBlocks(m.listings, inset, false));
    }
    if (q.modelAnswer) {
      const shade = { shading: { fill: "F1F2F4" }, indent: { left: inset } };
      msChildren.push(
        para([text("Model answer", { bold: true, size: smaller })], { ...shade, keepNext: true, spacing: { before: 160, after: 0 } }),
        ...paragraphs(q.modelAnswer).map((p) => new Paragraph({ ...shade, widowControl: true, spacing: { before: 60, after: 0 }, children: lines(p, { size: smaller }) })),
      );
    }
  }
  msChildren.push(new Paragraph({ alignment: AlignmentType.RIGHT, spacing: { before: 320 }, children: [text(`Total: ${c.questions.reduce((a, q) => a + partTotal(q), 0)} marks`, { bold: true })] }));

  const small = { size: Math.round(16 * k), color: "4A4F58", font: bodyFont };
  const footer = (label: string) =>
    new Footer({
      children: [
        new Paragraph({
          tabStops: [{ type: TabStopType.RIGHT, position: WIDTH }],
          children: [new TextRun({ ...small, text: `${label}\t` }), new TextRun({ ...small, children: ["Page ", PageNumber.CURRENT, " of ", PageNumber.TOTAL_PAGES] })],
        }),
        new Paragraph({ children: [new TextRun({ ...small, size: Math.round(14 * k), text: NOT_OFFICIAL })] }),
      ],
    });

  const sections = [];
  if (o.what !== "markscheme") sections.push({ properties: { page }, footers: { default: footer(c.title) }, children: paperChildren });
  if (o.what !== "paper") sections.push({ properties: { page }, footers: { default: footer(`Mark scheme: ${c.title}`) }, children: msChildren });

  const doc = new Document({
    creator: "Setwise",
    title: c.title,
    styles: { default: { document: { run: { font: bodyFont, size, language: { value: "en-GB" } } } } },
    sections,
  });
  return Packer.toBuffer(doc);
}
