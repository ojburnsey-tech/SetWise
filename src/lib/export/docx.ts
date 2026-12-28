import "server-only";
import { readFileSync } from "node:fs";
import {
  AlignmentType,
  BorderStyle,
  Document,
  Footer,
  FrameAnchorType,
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
import { cell as slot, grid, newPage, row } from "@/lib/designs/word-kit";
import { spaceBlocks } from "@/lib/designs/word-space";
import { clip, columnWeights, leadHeight, narrowEnough, numberColumns, openingHeight, paragraphs, passages, printQuestion, splitCredit, type PrintPart, type PrintQuestion } from "@/lib/designs/kit";
import { answerRoom, takeSpace } from "@/lib/papers/space";
import { plainWords, styledRuns } from "@/lib/papers/wording";
import type { Exhibits, Listing, PaperContent } from "@/lib/papers/types";
import { NOT_OFFICIAL, codeLines, listingTitle, partTotal, printTables } from "@/lib/papers/types";
import { asParagraph, marksBeside, tableShare, withCommas } from "@/lib/papers/unit";
import { MINIMAL, fontDocx, type TemplateStyle } from "@/lib/templates";
import { designContext } from "@/lib/designs/context";
import { renderDesignDocx } from "@/lib/designs/word";
import { designFontPath } from "@/lib/designs/fonts";
import { FRAME } from "./frame";
import { drawFrame, framePage, frameHeaders, railHeading, railMark, textWidth, wordHeading, type WordType } from "./word-frame";
import { layOut, type Branding } from "./pdf";
import { noted } from "./footnote";
import { trimmed } from "./settle";
import { makeStyles } from "./standard";
import { isSubheading } from "@/lib/papers/subheading";

const PT = 20;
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
  footnote?: string;
};

function hex(c: string) {
  return c.replace("#", "");
}

const HOUSE = { body: "Barlow", head: "Barlow Condensed" };

const houseFonts = () => {
  const [regular, heavy, narrow] = ["Barlow-Regular", "Barlow-Bold", "BarlowCondensed-Bold"].map((file) => readFileSync(designFontPath(file)));
  return [{ name: HOUSE.body, data: regular, bold: heavy }, { name: HOUSE.head, data: narrow, bold: narrow }];
};

const NEARLY_FULL = 0.9;
const SPARE = 0.96;
const LEADING = [276, 264, 252];
const MOST_HELD = 470;

export async function renderDocx(o: Opts) {
  const input = o;
  o = { ...o, content: typesetPaper(o.content) };
  await drawFigures(o.content);
  if (o.style.design) return noted(await renderDesignDocx(o.style.design, designContext(o), o.what), o.footnote);
  const { setting = { tight: 0, apart: false, trim: 0 }, sheets } = o.what === "markscheme" ? { sheets: [] } : await layOut({ ...input, what: "paper" });
  const apart = setting.apart && o.content.caseStudies.length > 0;
  const tight = (sheets.at(-1)?.filled ?? 0) > NEARLY_FULL ? Math.min(2, setting.tight + 1) : setting.tight;
  const { ease, lineHeight: printed } = makeStyles(o, tight);
  const lineHeight = printed * SPARE;
  o = { ...o, content: trimmed(o.content, setting.trim) };
  const leading = { line: LEADING[tight], lineRule: LineRuleType.AUTO };
  const large = Boolean(o.enlarged);
  const k = large ? 16 / 11 : 1;
  const page = framePage(k);
  const WIDTH = textWidth(k);
  const size = large ? 32 : 22;
  const smaller = size - 2;
  const NUMBER = Math.round(480 * k);
  const LABEL = Math.round(500 * k);
  const house = o.style.id === MINIMAL.id;
  const bodyFont = house ? HOUSE.body : fontDocx(o.style.bodyFont);
  const headFont = house ? HOUSE.head : fontDocx(o.style.headingFont);
  const accent = hex(o.style.accent);
  const bold = house || o.style.headingWeight === "bold";
  const type: WordType = { scale: k, body: bodyFont, head: headFont, headBold: bold, narrow: house, accent: o.style.accent };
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

  const after = (points: number) => new Paragraph({ children: [], spacing: { before: 0, after: Math.round((points - 1) * PT), line: PT, lineRule: LineRuleType.EXACT } });

  const tableBlocks = (of: Exhibits, indent: number, keepNext: boolean, number?: number) => {
    const full = WIDTH - indent;
    let waiting = number;
    const title = (value: string, after: number) => {
      const lead = waiting;
      waiting = undefined;
      return para([...(lead === undefined ? [] : [text(`${lead}\t`, { bold: true })]), text(value, { bold: true, size: smaller })], {
        keepNext: true,
        indent: { left: indent, hanging: lead === undefined ? 0 : indent },
        spacing: { before: lead === undefined ? 120 : 0, after },
        tabStops: [{ type: TabStopType.LEFT, position: indent }],
      });
    };
    const limit = !large && narrowEnough(of, 74) ? 8 : large ? 4 : 5;
    return [
      ...printTables(of, limit).flatMap((table) => {
        const blank = table.rows.some((row) => row.some((value) => !value.trim()));
        const room = Math.round(full * (blank ? 1 : tableShare(table, k)));
        const weights = columnWeights(table);
        const sum = weights.reduce((a, b) => a + b, 0);
        const widths = weights.map((weight) => Math.floor((room * weight) / sum));
        const figures = numberColumns(table);
        const make = (value: string, i: number, look: Look, keep: boolean) => cell([
          new Paragraph({ keepNext: keep, alignment: !figures[i] ? AlignmentType.LEFT : blank ? AlignmentType.CENTER : AlignmentType.RIGHT, children: lines(withCommas(value), { size: smaller, ...look }) }),
        ], widths[i], blank ? BOXED : look.bold ? { ...PLAIN, top: { ...RULE, size: 9 }, bottom: { ...RULE, size: 9 } } : { ...PLAIN, bottom: { ...RULE, size: 4, color: "8A8F98" } }, 70);
        return [
          ...(table.caption || waiting !== undefined ? [title(table.caption, 80)] : [gap(6, true)]),
          fixed([
            ...(table.columns.some(Boolean) ? [new TableRow({ tableHeader: true, cantSplit: true, children: table.columns.map((h, i) => make(h, i, { bold: true }, true)) })] : []),
            ...table.rows.map((r, n) => new TableRow({ cantSplit: true, children: table.columns.map((_, i) => make(r[i] ?? "", i, {}, keepNext || n < Math.min(table.rows.length - 1, 12))) })),
          ], widths, indent),
          gap(8, keepNext),
        ];
      }),
      ...figureBlocks(of, (full / PT) * 0.98, large, (value) => title(value, 60), { indent, keepNext }),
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

  const wording = (value: string, look: { indent: number; hanging?: number; first?: InstanceType<typeof TextRun>[]; before: number; keepNext: boolean }): Paragraph[] => {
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
      ], {
        keepNext: look.keepNext || !lastRow,
        spacing: { before: i ? 30 : look.before, ...leading },
        indent: { left: inset, hanging: row.point ? 240 : i ? 0 : look.hanging ?? 0, right: 0 },
        tabStops: [...(i || !look.hanging ? [] : [{ type: TabStopType.LEFT, position: inset - look.hanging + NUMBER }]), { type: TabStopType.LEFT, position: inset }, { type: TabStopType.RIGHT, position: WIDTH }],
      });
    });
  };

  const answerLines = (n: number, indent: number) =>
    Array.from({ length: n }, (_, i) => new Paragraph({
      keepNext: i < Math.min(2, n - 1) || i === n - 2,
      indent: { left: indent },
      spacing: { before: Math.round(lineHeight * PT) - Math.round(240 * k), after: 0, line: Math.round(240 * k), lineRule: LineRuleType.EXACT },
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
      ...(height ? [new Paragraph({ children: [], keepNext: room === "working", spacing: { before: 0, after: 0, line: Math.round(height * lineHeight * PT), lineRule: LineRuleType.EXACT } })] : []),
      ...(room === "working" ? [new Paragraph({
        indent: { left: start },
        tabStops: [{ type: TabStopType.RIGHT, position: WIDTH, leader: LeaderType.DOT }],
        children: [text("Answer "), new TextRun({ text: "\t", size: smaller, color: DOTS, font: bodyFont })],
      })] : []),
    ];
  };

  const partBlocks = (p: PrintPart, first: { number: number } | null, before = 0) => {
    const indent = NUMBER + (p.label ? LABEL : 0);
    const answered = answer(p, indent);
    const lead = first ? [text(`${first.number}\t`, { bold: true }), ...(p.label ? [text(`${p.label}\t`)] : [])] : p.label ? [text(`${p.label}\t`)] : [];
    const hanging = first ? indent : p.label ? LABEL : 0;
    const ask = takeSpace(p.ask).text;
    const choices = p.options.map((option, i) => {
      const last = i === p.options.length - 1;
      return para([
        new TextRun({ text: "☐", size, font: "Segoe UI Symbol" }), text(`\t${option.letter}\t`, { bold: true }), ...lines(option.text),
      ], {
        keepNext: !last || answered.length > 0,
        spacing: { before: 70 },
        indent: { left: indent + 860, hanging: 860 },
        tabStops: [{ type: TabStopType.LEFT, position: indent + 420 }, { type: TabStopType.LEFT, position: indent + 860 }, { type: TabStopType.RIGHT, position: WIDTH }],
      });
    });
    return [
      railMark(p.marks, type),
      ...wording(ask, { indent, hanging, first: lead, before, keepNext: choices.length + answered.length > 0 }),
      ...choices,
      ...answered,
    ];
  };

  const questionBlocks = (q: PrintQuestion): (Paragraph | Table)[] => {
    const led = Boolean(q.stem || q.hasExtras);
    const joined = leadHeight(q, k) + openingHeight(q, k) <= MOST_HELD;
    return [
      ...(q.stem ? wording(q.stem, { indent: NUMBER, hanging: NUMBER, first: [text(`${q.number}\t`, { bold: true })], before: 0, keepNext: true }) : []),
      ...tableBlocks(q.source, NUMBER, joined, led && !q.stem ? q.number : undefined),
      ...listingBlocks(q.source.listings, NUMBER, joined),
      ...q.parts.flatMap((p, i) => [...(i ? [after(15 * ease)] : led ? [gap(6, joined)] : []), ...partBlocks(p, i || led ? null : { number: q.number })]),
    ];
  };

  const points = (of: string[], left = 0) => of.map((t) => para([text("•\t"), ...lines(t)], { spacing: { after: 40 }, indent: { left: left + 240, hanging: 240 }, tabStops: [{ type: TabStopType.LEFT, position: left + 240 }] }));

  const instructions = marksBeside(c.instructions);
  const running = asParagraph(instructions);
  const paperChildren: (Paragraph | Table)[] = [
    ...wordHeading(o, type, false),
    railHeading("Teacher", type),
    ...(running ? [new Paragraph({ spacing: { ...leading }, children: lines(running) })] : points(instructions)),
    after(18 * ease),
  ];
  for (const cs of c.caseStudies) {
    paperChildren.push(para([new TextRun({ text: cs.title, bold, size: Math.round((house ? 32 : 26) * k), color: accent, font: headFont })], { keepNext: true, spacing: { before: 200, after: 100 } }));
    for (const p of cs.body.flatMap(passages)) {
      const heading = isSubheading(p);
      paperChildren.push(new Paragraph({ widowControl: true, keepNext: heading, spacing: { ...(heading ? { before: Math.round(80 * ease) } : {}), after: Math.round((heading ? 80 : 130) * ease), ...leading }, children: heading ? [new TextRun({ text: p, bold: true })] : lines(p) }));
    }
    paperChildren.push(...tableBlocks(cs, 0, false));
  }
  const questions = c.questions.map(printQuestion);
  if (apart) paperChildren.push(newPage());
  for (const [i, q] of questions.entries()) {
    if (q.newPage && (i || !apart)) paperChildren.push(newPage());
    paperChildren.push(...questionBlocks(q));
    if (i < questions.length - 1 && !questions[i + 1].newPage) paperChildren.push(after(24 * ease));
  }
  const ending = [text("End of questions", { bold: true, size: Math.round(16 * k) })];
  if (paperChildren.at(-1) instanceof Paragraph) {
    paperChildren.splice(-1, 0, new Paragraph({
      alignment: AlignmentType.RIGHT,
      frame: { type: "absolute", position: { x: page.size.width - FRAME.edge * PT - 2400, y: page.size.height - page.margin.footer - Math.round(440 * k) }, width: 2400, height: Math.round(200 * k), anchor: { horizontal: FrameAnchorType.PAGE, vertical: FrameAnchorType.PAGE } },
      children: ending,
    }));
  } else paperChildren.push(new Paragraph({ alignment: AlignmentType.RIGHT, spacing: { before: 60 }, children: ending }));

  const inset = NUMBER + LABEL;
  const msChildren: (Paragraph | Table)[] = [...wordHeading(o, type, true), railHeading("Marks", type), gap(17 * k)];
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
      msChildren.push(railMark(m.marks, type, true), para([text(`${name}\t`, { bold: true }), ...lines(partText, { bold: true })], {
        keepNext: true,
        spacing: { before: 0, after: 80 },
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
      msChildren.push(...listingBlocks(m.listings, inset, false), after(14));
    }
    if (q.modelAnswer) {
      const shade = { shading: { fill: "F1F2F4" }, indent: { left: inset } };
      msChildren.push(
        para([text("Model answer", { bold: true, size: smaller })], { ...shade, keepNext: true, spacing: { before: 60, after: 0 } }),
        ...paragraphs(q.modelAnswer).map((p) => new Paragraph({ ...shade, widowControl: true, spacing: { before: 60, after: 0 }, children: lines(p, { size: smaller }) })),
        after(16),
      );
    }
  }
  msChildren.push(new Paragraph({ alignment: AlignmentType.RIGHT, spacing: { before: 120 }, children: [text(`Total: ${c.questions.reduce((a, q) => a + partTotal(q), 0)} marks`, { bold: true })] }));

  const small = { size: Math.round(16 * k), color: "4A4F58", font: bodyFont };
  const pages = 90 * k;
  const across = page.size.width / PT - 2 * FRAME.edge;
  const footer = (label: string) =>
    new Footer({
      children: [
        grid([
          row([[text(clip(label, large ? 52 : 90), small)], []].map((children, i) => slot([new Paragraph({ children })], { width: i ? pages : across - pages }))),
          row([
            slot([new Paragraph({ children: [text(NOT_OFFICIAL, small)] })], { width: across - pages }),
            slot([new Paragraph({ alignment: AlignmentType.RIGHT, children: [new TextRun({ ...small, children: ["Page ", PageNumber.CURRENT, " of ", PageNumber.TOTAL_PAGES] })] })], { width: pages }),
          ]),
        ], [across - pages, pages], { indent: -FRAME.pad }),
        gap(1),
      ],
    });

  const [paperFrame, schemeFrame] = await Promise.all([drawFrame(k, true), drawFrame(k, false)]);
  const section = (label: string, headers: ReturnType<typeof frameHeaders>, children: (Paragraph | Table)[]) => ({ properties: { page, titlePage: true }, headers, footers: { first: footer(label), default: footer(label) }, children });
  const sections = [];
  if (o.what !== "markscheme") sections.push(section(c.title, frameHeaders(paperFrame, "A frame with a column for the teacher's marks"), paperChildren));
  if (o.what !== "paper") sections.push(section(`Mark scheme: ${c.title}`, frameHeaders(schemeFrame, "A frame with a column for marks"), msChildren));

  const doc = new Document({
    creator: "Setwise",
    fonts: house ? houseFonts() : undefined,
    title: c.title,
    styles: { default: { document: { run: { font: bodyFont, size, language: { value: "en-GB" } } } } },
    sections,
  });
  return noted(await Packer.toBuffer(doc), o.footnote);
}
