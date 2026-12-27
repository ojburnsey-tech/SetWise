import "server-only";
import {
  AlignmentType,
  BorderStyle,
  Document,
  Footer,
  ImageRun,
  LeaderType,
  Packer,
  PageNumber,
  Paragraph,
  Table,
  TableCell,
  TableRow,
  TabStopType,
  TextRun,
  WidthType,
} from "docx";
import { drawFigures, figureBlocks } from "@/lib/figures/word";
import { typesetPaper } from "@/lib/figures/typeset";
import { newPage } from "@/lib/designs/word-kit";
import { spaceBlocks } from "@/lib/designs/word-space";
import { printedSpace } from "@/lib/papers/space";
import { plainWords, styledRuns } from "@/lib/papers/wording";
import type { Exhibits, Listing, PaperContent, Question, QuestionPart } from "@/lib/papers/types";
import { NOT_OFFICIAL, codeLines, hasExtras, listingTitle, partTotal, printTables } from "@/lib/papers/types";
import { fontDocx, type TemplateStyle } from "@/lib/templates";
import { designContext } from "@/lib/designs/context";
import { renderDesignDocx } from "@/lib/designs/word";
import type { Branding } from "./pdf";

const RIGHT = 9026;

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

export async function renderDocx(o: Opts) {
  o = { ...o, content: typesetPaper(o.content) };
  await drawFigures(o.content);
  if (o.style.design) return renderDesignDocx(o.style.design, designContext(o), o.what);
  const size = o.enlarged ? 32 : 22;
  const bodyFont = fontDocx(o.style.bodyFont);
  const headFont = fontDocx(o.style.headingFont);
  const accent = hex(o.style.accent);
  const bold = o.style.headingWeight === "bold";
  const c = o.content;

  const cover = (heading: string) => {
    const out: (Paragraph | Table)[] = [];
    const crest = o.branding?.crestOnPapers !== false && o.branding?.crest ? crestImage(o.branding.crest) : null;
    if (crest) out.push(new Paragraph({ alignment: AlignmentType.RIGHT, children: [crest] }));
    out.push(
      new Paragraph({ children: [new TextRun({ text: `${o.levelLabel} ${o.subjectLabel}`.toUpperCase(), size: 18, color: accent, font: headFont })] }),
      new Paragraph({ children: [new TextRun({ text: c.unitLabel, bold, size: 26, font: headFont })] }),
      new Paragraph({ spacing: { after: 80 }, children: [new TextRun({ text: heading, bold, size: 40, color: accent, font: headFont })] }),
      new Paragraph({ children: [new TextRun({ text: `Time: ${c.minutes} minutes · Total marks: ${c.totalMarks}`, size, font: bodyFont })] }),
    );
    if (o.branding?.schoolName) out.push(new Paragraph({ children: [new TextRun({ text: o.branding.schoolName, size, font: bodyFont })] }));
    out.push(new Paragraph({ border: { bottom: { style: BorderStyle.SINGLE, size: 12, color: "111111", space: 4 } }, children: [] }));
    return out;
  };

  const text = (t: string, extra: Partial<{ bold: boolean; italics: boolean }> = {}) =>
    new TextRun({ text: t, size, font: bodyFont, ...extra });

  const lines = (t: string) => t.split("\n").flatMap((line, i) => {
    const pieces = styledRuns(line);
    return (pieces.length ? pieces : [{ text: "", bold: false, underline: false }]).map((piece, k) =>
      new TextRun({ text: piece.text, size, font: bodyFont, bold: piece.bold || undefined, underline: piece.underline ? {} : undefined, break: i && !k ? 1 : 0 }));
  });

  const tableBlocks = (of: Exhibits) => [
    ...printTables(of, o.enlarged ? 4 : 5).flatMap((table) => [
      ...(table.caption ? [new Paragraph({ keepNext: true, spacing: { before: 120 }, children: [text(table.caption, { bold: true })] })] : []),
      new Table({
        width: { size: 100, type: WidthType.PERCENTAGE },
        rows: [
          new TableRow({ tableHeader: true, children: table.columns.map((h) => new TableCell({ children: [new Paragraph({ children: [text(h, { bold: true })] })] })) }),
          ...table.rows.map((r) => new TableRow({ cantSplit: true, children: r.map((cell) => new TableCell({ children: [new Paragraph({ children: lines(cell) })] })) })),
        ],
      }),
    ]),
    ...figureBlocks(of, 420, Boolean(o.enlarged), (title) => new Paragraph({ keepNext: true, spacing: { before: 120, after: 60 }, children: [text(title, { bold: true })] })),
  ];

  const listingBlocks = (listings?: Listing[]) =>
    (listings ?? []).flatMap((listing) => [
      new Paragraph({ keepNext: true, spacing: { before: 160, after: 60 }, children: [text(listingTitle(listing), { bold: true })] }),
      new Paragraph({
        indent: { left: 200 },
        border: { left: { style: BorderStyle.SINGLE, size: 6, color: "999999", space: 8 } },
        children: codeLines(listing).map((line, i) => new TextRun({ text: line, size: size - 4, font: "Courier New", break: i ? 1 : 0 })),
      }),
    ]);

  const markLine = (prefix: string, body: string, marks: number, indent = 0) =>
    new Paragraph({
      spacing: { before: 160 },
      indent: { left: indent + 400, hanging: 400 },
      tabStops: [{ type: TabStopType.RIGHT, position: RIGHT }],
      children: [text(`${prefix}\t`, { bold: true }), ...lines(body), text(`\t[${marks}]`, { bold: true })],
    });

  const answerSpace = (p: QuestionPart, indent = 400) => {
    const space = printedSpace(p);
    return space ? spaceBlocks({ space, lines: p.answerLines }, 420) : answerLines(p.answerLines, indent);
  };

  const answerLines = (n: number, indent = 400) =>
    Array.from(
      { length: n },
      () =>
        new Paragraph({
          indent: { left: indent },
          spacing: { before: 120 },
          tabStops: [{ type: TabStopType.RIGHT, position: RIGHT, leader: LeaderType.DOT }],
          children: [text("\t")],
        }),
    );

  const questionBlocks = (q: Question) => {
    if (q.parts.length === 1 && !q.stem && !hasExtras(q)) return [markLine(`${q.number}`, q.parts[0].text, q.parts[0].marks), ...answerSpace(q.parts[0])];
    const out: (Paragraph | Table)[] = [
      new Paragraph({ keepNext: true, spacing: { before: 200 }, indent: { left: 400, hanging: 400 }, children: [text(`${q.number}\t`, { bold: true }), ...lines(q.stem ?? "")] }),
      ...tableBlocks(q),
      ...listingBlocks(q.listings),
    ];
    for (const p of q.parts) out.push(markLine(p.label, p.text, p.marks, 400), ...answerSpace(p, 800));
    return out;
  };

  const paperChildren: (Paragraph | Table)[] = [
    ...cover(c.title),
    new Paragraph({ spacing: { before: 120 }, children: [text("Instructions to candidates", { bold: true })] }),
    ...c.instructions.map((t) => new Paragraph({ bullet: { level: 0 }, children: [text(t)] })),
  ];
  for (const cs of c.caseStudies) {
    paperChildren.push(new Paragraph({ spacing: { before: 240 }, children: [new TextRun({ text: cs.title, bold, size: 28, color: accent, font: headFont })] }));
    for (const p of cs.body) paperChildren.push(new Paragraph({ spacing: { after: 120 }, children: lines(p) }));
    paperChildren.push(...tableBlocks(cs));
  }
  if (c.caseStudies.length && !c.fit) paperChildren.push(newPage());
  for (const [i, q] of c.questions.entries()) {
    if (q.newPage && (i || c.fit || !c.caseStudies.length)) paperChildren.push(newPage());
    paperChildren.push(...questionBlocks(q));
  }
  paperChildren.push(new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 400 }, children: [text("THIS IS THE END OF THE QUESTION PAPER", { bold: true })] }));

  const msChildren: (Paragraph | Table)[] = [...cover(`Mark scheme: ${c.title}`)];
  for (const q of c.questions) {
    for (const m of q.markScheme) {
      const partText = plainWords(q.parts.find((p) => p.label === m.label)?.text ?? "");
      msChildren.push(markLine(q.parts.length > 1 ? `${q.number} ${m.label}` : `${q.number}`, partText, m.marks));
      if (m.levels?.length) {
        msChildren.push(
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            rows: m.levels.map(
              (l) =>
                new TableRow({
                  children: [
                    new TableCell({ width: { size: 15, type: WidthType.PERCENTAGE }, children: [new Paragraph({ children: [text(l.level, { bold: true })] })] }),
                    new TableCell({ width: { size: 12, type: WidthType.PERCENTAGE }, children: [new Paragraph({ children: [text(l.marks)] })] }),
                    new TableCell({ width: { size: 73, type: WidthType.PERCENTAGE }, children: [new Paragraph({ children: [text(l.descriptor)] })] }),
                  ],
                }),
            ),
          }),
        );
      }
      for (const g of m.guidance) msChildren.push(new Paragraph({ bullet: { level: 0 }, children: lines(g) }));
      msChildren.push(...listingBlocks(m.listings));
    }
    if (q.modelAnswer) {
      msChildren.push(new Paragraph({ spacing: { before: 120 }, shading: { fill: "F3F4F6" }, children: [text("Model answer: ", { bold: true }), ...lines(q.modelAnswer)] }));
    }
  }
  msChildren.push(new Paragraph({ spacing: { before: 200 }, children: [text(`Total: ${c.questions.reduce((a, q) => a + partTotal(q), 0)} marks`, { bold: true })] }));

  const footer = (label: string) =>
    new Footer({
      children: [
        new Paragraph({
          tabStops: [{ type: TabStopType.RIGHT, position: RIGHT }],
          children: [new TextRun({ text: `${label} · ${NOT_OFFICIAL}\tPage `, size: 16, color: "555555" }), new TextRun({ children: [PageNumber.CURRENT], size: 16, color: "555555" })],
        }),
      ],
    });

  const sections = [];
  if (o.what !== "markscheme") sections.push({ footers: { default: footer(c.title) }, children: paperChildren });
  if (o.what !== "paper") sections.push({ footers: { default: footer(`Mark scheme · ${c.title}`) }, children: msChildren });

  const doc = new Document({
    creator: "Setwise",
    title: c.title,
    styles: { default: { document: { run: { font: bodyFont, size } } } },
    sections,
  });
  return Packer.toBuffer(doc);
}
