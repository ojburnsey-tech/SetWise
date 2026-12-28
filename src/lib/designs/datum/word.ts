import { AlignmentType, BorderStyle, ImageRun, LineRuleType, PageBorderDisplay, PageBorderOffsetFrom, Paragraph } from "docx";
import { deflateSync } from "node:zlib";
import { paragraphs, passages, plainLabel, printQuestion, schemeEntry, splitCredit, type DesignContext } from "../kit";
import { newPage, cell, dataTables, footer, gap, grid, lines, listings, options, para, picture, row, rule, runs, text, type Block, type RunLook, type WordDesign } from "../word-kit";

const F = "B612";
const INK = "#0E1B26";
const BLUE = "#14568C";
const TINT = "#E8F0F7";
const WIDTH = 482;

function crc(data: Buffer) {
  let c = 0xffffffff;
  for (const byte of data) {
    c ^= byte;
    for (let i = 0; i < 8; i++) c = c & 1 ? (c >>> 1) ^ 0xedb88320 : c >>> 1;
  }
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type: string, data: Buffer) {
  const head = Buffer.alloc(4);
  head.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type), data]);
  const tail = Buffer.alloc(4);
  tail.writeUInt32BE(crc(body));
  return Buffer.concat([head, body, tail]);
}

function squares() {
  const size = 24;
  const w = 34 * size + 1;
  const h = 4 * size;
  const raw = Buffer.alloc((w + 1) * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) raw[y * (w + 1) + 1 + x] = x % size === 0 || y % size === 0 ? 1 : 0;
  const header = Buffer.alloc(13);
  header.writeUInt32BE(w, 0);
  header.writeUInt32BE(h, 4);
  header.set([8, 3, 0, 0, 0], 8);
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk("IHDR", header), chunk("PLTE", Buffer.from([255, 255, 255, 142, 183, 214])), chunk("IDAT", deflateSync(raw)), chunk("IEND", Buffer.alloc(0))]);
}

const SQUARES = squares();

function gridLines(count: number): Block[] {
  const strips = Math.max(2, Math.ceil(count));
  return Array.from({ length: strips }, () =>
    new Paragraph({ spacing: { before: 0, after: 0, line: 240, lineRule: LineRuleType.AUTO }, children: [new ImageRun({ type: "png", data: SQUARES, transformation: { width: 642, height: 75.6 } })] }),
  );
}

function looks(k: number) {
  const body: RunLook = { font: F, size: 10 * k, color: INK };
  const bold: RunLook = { ...body, bold: true };
  const table = { caption: { ...bold, size: 9 * k }, head: { ...bold, size: 8.8 * k }, cell: { ...body, size: 9.4 * k }, headFill: TINT, outer: rule(1, INK), headRule: rule(1, INK), rowRule: rule(0.5, BLUE), columnRule: rule(0.5, BLUE) };
  return { body, bold, blue: { ...body, color: BLUE }, table };
}

function head(c: DesignContext, scheme: boolean): Block[] {
  const { body, bold, blue } = looks(1);
  const thick = rule(1.4, INK);
  const thin = rule(0.6, INK);
  const crest = picture(c.crest, 34);
  const label = { ...blue, size: 8 };
  const out: Block[] = [
    grid([row([
      cell([text(scheme ? `${c.subject}, mark scheme` : c.subject, { ...blue, size: 9 }, { after: 5 }), text(c.content.title, { ...bold, size: c.content.title.length > 50 ? 16 : 21 }, { after: 5 }), text(c.content.unitLabel, { ...body, size: 8.6 })], { width: WIDTH - 104, pad: { top: 10, bottom: 10, left: 11, right: 8 }, borders: { top: thick, left: thick, right: thick, bottom: thick } }),
      cell([text("Time", label), text(`${c.content.minutes} min`, { ...bold, size: 14 }, { after: 8 }), text(scheme ? "Marks" : "Score", label), text(scheme ? `${c.content.totalMarks}` : `/ ${c.content.totalMarks}`, { ...bold, size: 14 }, { align: scheme ? undefined : AlignmentType.RIGHT })], { width: 104, pad: { top: 8, bottom: 8, left: 9, right: 9 }, borders: { top: thick, right: thick, bottom: thick, left: thick } }),
    ])], [WIDTH - 104, 104]),
  ];
  if (scheme) return [...out, gap(12)];
  const names: [string, number][] = [["Name", 0.42], ["Class", 0.17], ["Date", 0.17], [c.school ?? "", 0.24]];
  out.push(
    grid([row(names.map(([name, w], i) => cell([...(i === 3 && crest ? [para([crest])] : []), text(name, label)], { width: WIDTH * w, pad: { top: 5, left: 9, right: 4 }, borders: { top: thick, bottom: thick, left: i ? thin : thick, right: i === 3 ? thick : thin } })), { height: 36 })], names.map(([, w]) => WIDTH * w)),
    gap(9),
    ...c.content.instructions.map((line, i) => para([...runs(`${i + 1}   `, { ...blue, size: 9 * c.k }), ...runs(line, { ...body, size: 9 * c.k })], { after: 2 })),
    gap(8),
  );
  return out;
}

function flow(c: DesignContext): Block[] {
  const { body, bold, blue, table } = looks(c.k);
  const out: Block[] = [];
  for (const cs of c.content.caseStudies) {
    out.push(text(` ${cs.title}`, { ...bold, size: 11 * c.k, color: "#FFFFFF" }, { shade: INK, after: 6, keep: true }));
    out.push(...cs.body.flatMap(passages).map((p) => text(p, body, { after: 6, line: 1.25 })), ...dataTables(cs, WIDTH, table, c.large), gap(8));
  }
  const tag = 44 * c.k;
  for (const q of c.content.questions.map(printQuestion)) {
    if (q.newPage) out.push(newPage());
    out.push(para([], { border: { bottom: { ...rule(1.4, INK), space: 1 } }, before: 4, after: 6, line: 0.3, keep: true }));
    if (q.stem || q.hasExtras) {
      out.push(grid([row([cell([text(`${q.number}`, { ...bold, color: "#FFFFFF" }, { align: AlignmentType.CENTER, keep: true })], { width: 22 * c.k, fill: INK }), cell([text(q.stem ?? "", body, { line: 1.25, keep: true })], { width: WIDTH - 22 * c.k, pad: { left: 20 } })])], [22 * c.k, WIDTH - 22 * c.k]));
      out.push(...dataTables(q.source, WIDTH, table, c.large), ...listings(q.source.listings, bold, { border: rule(1, INK), size: 9 * c.k }), gap(6));
    }
    for (const p of q.parts) {
      const squared = p.working && p.lines > 1;
      const ask = grid([row([
        cell([text(`${q.number}${plainLabel(p.label)}`, bold)], { width: tag }),
        cell([text(p.ask, body, { line: 1.25 })], { width: WIDTH - tag - 56, pad: { right: 8 } }),
        cell([text(`/ ${p.marks}`, bold, { align: AlignmentType.RIGHT })], { width: 56, middle: true, pad: { left: 4, right: 6, top: 2, bottom: 2 }, borders: { top: rule(0.8, BLUE), bottom: rule(0.8, BLUE), left: rule(0.8, BLUE), right: rule(0.8, BLUE) } }),
      ], { whole: true })], [tag, WIDTH - tag - 56, 56]);
      const space = squared ? gridLines((p.lines * 22 * c.k) / 56.7) : lines(p.lines, WIDTH, BLUE, 23 * c.k, F);
      const first = squared ? 1 : 2;
      out.push(grid([row([cell([ask, gap(5), ...options(p, body, blue, tag), ...space.slice(0, first), gap(1)], { width: WIDTH })], { whole: true })], [WIDTH]), ...space.slice(first), gap(12));
    }
  }
  out.push(text("End of questions", { ...bold, size: 9 }, { align: AlignmentType.CENTER }));
  return out;
}

function marking(c: DesignContext): Block[] {
  const { body, bold, blue } = looks(c.k);
  const cols = [44, WIDTH - 90, 46];
  const thin = rule(0.6, BLUE);
  const thick = rule(1, INK);
  const line = (a: string, b: Block[], m: string, header = false, last = false) =>
    row([
      cell([text(a, { ...bold, size: 9.4 * c.k })], { width: cols[0], fill: header ? TINT : undefined, pad: { left: 6, top: 4, bottom: 4 }, borders: { left: thick, top: header ? thick : thin, bottom: last ? thick : thin } }),
      cell(b, { width: cols[1], fill: header ? TINT : undefined, pad: { left: 4, right: 6, top: 4, bottom: 4 }, borders: { top: header ? thick : thin, bottom: last ? thick : thin } }),
      cell([text(m, { ...bold, size: (header ? 11 : 9) * c.k }, { align: AlignmentType.CENTER })], { width: cols[2], fill: header ? TINT : undefined, pad: { top: 4, bottom: 4 }, borders: { left: thin, right: thick, top: header ? thick : thin, bottom: last ? thick : thin } }),
    ], { whole: true });
  return c.content.questions.flatMap((q) => [
    ...q.markScheme.flatMap((m) => {
      const small = { ...body, size: 9 * c.k };
      return [
        grid([
          line(`${q.number}${q.parts.length > 1 ? plainLabel(m.label) : ""}`, [text(schemeEntry(q, m).text, { ...small, bold: true })], `${m.marks}`, true),
          ...(m.levels ?? []).map((l) => line("", [para([...runs(`${l.level}  `, { ...small, bold: true }), ...runs(l.descriptor, small)])], l.marks)),
          ...m.guidance.map((g, i) => {
            const s = splitCredit(g);
            return line("", [text(s.text, s.denied ? { ...small, color: BLUE } : small)], s.marks === undefined ? "" : `${s.marks}`, false, i === m.guidance.length - 1);
          }),
        ], cols),
        ...listings(m.listings, bold, { border: rule(1, INK), size: 9 * c.k }),
        gap(9),
      ];
    }),
    ...(q.modelAnswer ? [text(`Model answer, question ${q.number}`, { ...blue, bold: true }, { after: 3, keep: true }), ...paragraphs(q.modelAnswer).map((p) => text(p, { ...body, size: 9.4 * c.k }, { after: 4 })), gap(10)] : []),
  ]);
}

const side = { style: BorderStyle.THIN_THICK_SMALL_GAP, size: 18, color: "14568C", space: 24 };
const properties = {
  page: {
    size: { width: 11906, height: 16838 },
    margin: { top: 1040, bottom: 1200, left: 1133, right: 1133, footer: 700 },
    borders: { pageBorders: { display: PageBorderDisplay.ALL_PAGES, offsetFrom: PageBorderOffsetFrom.PAGE }, pageBorderTop: side, pageBorderBottom: side, pageBorderLeft: side, pageBorderRight: side },
  },
};
const foot = (c: DesignContext, label: string) => footer(`${label}   |   ${c.subject}   |   ${c.content.totalMarks} marks`, { font: F, size: 8, color: INK }, WIDTH, true, rule(1.4, INK));

export const datumWord: WordDesign = {
  fonts: [{ name: F, regular: "B612-Regular", bold: "B612-Bold" }],
  body: { font: F, size: 10 },
  paper: (c) => [{ properties, footers: { default: foot(c, c.content.title) }, children: [...head(c, false), ...flow(c)] }],
  scheme: (c) => [{ properties, footers: { default: foot(c, "Mark scheme") }, children: [...head(c, true), ...marking(c)] }],
};
