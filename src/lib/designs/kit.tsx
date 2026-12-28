import { Image as PdfImage, View } from "@react-pdf/renderer";
import { Text } from "@/lib/export/text";
import type { Style } from "@react-pdf/stylesheet";
import { Fragment, type ReactNode } from "react";
import type { Outline } from "./art";
import { FigureViews } from "@/lib/figures/print";
import { figureArt, figuresOf } from "@/lib/figures";
import { codeLines, hasExtras, listingTitle, printTables, tablesFor, type Exhibits, type Listing, type DataTable, type MarkPoint, type PaperContent, type Question } from "@/lib/papers/types";
import { askedText, printedSpace, spaceHeight, takeSpace, writtenLines } from "@/lib/papers/space";
import { plainWords, splitOptions } from "@/lib/papers/wording";

export { splitOptions };

export type DesignContext = {
  content: PaperContent;
  subject: string;
  school?: string;
  crest?: string;
  large: boolean;
  k: number;
  apart: boolean;
};

export type Design = {
  paper: (c: DesignContext) => ReactNode;
  scheme: (c: DesignContext) => ReactNode;
};

export const A4 = { width: 595.28, height: 841.89 };

export const face = (family: string) => [family, "Symbols"];

export function fit(text: string, steps: [number, number][], smallest: number) {
  return steps.find(([length]) => text.length <= length)?.[1] ?? smallest;
}

export { splitCredit } from "@/lib/papers/credit";

export type PrintPart = {
  label: string;
  ask: string;
  options: { letter: string; text: string }[];
  marks: number;
  lines: number;
  working: boolean;
  command?: string;
};

export type PrintQuestion = {
  number: number;
  topic: string;
  stem?: string;
  source: Pick<Question, "tables" | "figures" | "listings">;
  hasExtras: boolean;
  parts: PrintPart[];
  marks: number;
  newPage: boolean;
  scale: number;
};

const WORKING = /\b(calculate|work out|draw|sketch|plot|solve|show that|construct|simplify|factorise|expand|differentiate|integrate|prove|estimate|convert|find the)\b/i;

export function printQuestion(q: Question & { scale?: number }): PrintQuestion {
  return {
    scale: q.scale ?? 1,
    number: q.number,
    topic: q.topic,
    stem: q.stem || undefined,
    source: { tables: q.tables, figures: q.figures, listings: q.listings },
    hasExtras: hasExtras(q),
    newPage: Boolean(q.newPage),
    marks: q.parts.reduce((sum, p) => sum + p.marks, 0),
    parts: q.parts.map((p) => {
      const { ask, options } = splitOptions(askedText(p));
      const drawn = Boolean(printedSpace(p));
      return {
        label: q.parts.length === 1 ? "" : p.label,
        ask,
        options,
        marks: p.marks,
        lines: drawn ? 0 : writtenLines(p),
        command: p.commandWord,
        working: !drawn && WORKING.test(`${p.commandWord ?? ""} ${plainWords(ask)}`),
      };
    }),
  };
}

export const quoted = (t: string) => t.replace(/(^|[\s(\[])"/g, "$1“").replace(/"/g, "”").replace(/(\p{L})'/gu, "$1’").replace(/(^|[\s(\[])'/g, "$1‘");

export const plainLabel = (label: string) => label.replace(/[()]/g, "");

export const markWord = (n: number) => (n === 1 ? "mark" : "marks");

export function schedule(c: PaperContent) {
  const total = c.totalMarks || 1;
  let marks = 0;
  return c.questions.map((q) => {
    const own = q.parts.reduce((sum, p) => sum + p.marks, 0);
    marks += own;
    return { number: q.number, topic: q.topic, marks: own, by: Math.max(1, Math.round((c.minutes * marks) / total)) };
  });
}

export function Flow({ lineHeight, size, children }: { lineHeight: number; size: number; children: ReactNode }) {
  return <View style={{ fontSize: size, lineHeight }}>{children}</View>;
}

const codeRows = (l: Listing) => codeLines(l).reduce((sum, line) => sum + Math.max(1, Math.ceil(line.length / 70)), 0);

function tableRows(t: DataTable) {
  const across = 62 / Math.max(1, t.columns.length);
  return t.rows.reduce((sum, row) => sum + 0.25 + 0.75 * Math.max(1, ...row.map((cell) => Math.ceil(cell.length / across))), 2);
}

export function holdsLead(q: PrintQuestion) {
  const rows = (q.source.tables ?? []).reduce((sum, t) => sum + tableRows(t), 0);
  const code = (q.source.listings ?? []).reduce((sum, l) => sum + codeRows(l), 0);
  const drawn = figuresOf(q.source).reduce((sum, figure) => sum + figureArt(figure).height / 15 + 2, 0);
  if (drawn && rows + code + drawn + bulk(q.stem ?? "") / 90 > 24) return false;
  return rows + code <= 26 && rows <= 16 && bulk(q.stem ?? "") < 900;
}

export function leadRoom(q: PrintQuestion, least: number) {
  const first = q.source.tables?.length ? undefined : figuresOf(q.source)[0];
  if (!first) return least;
  return Math.max(least, Math.min(440, figureArt(first).height * 1.3 + 40 + (bulk(q.stem ?? "") / 80) * 18));
}

const LINE = 16;

const drawnHeight = (q: Pick<PrintQuestion, "source">, k: number) => figuresOf(q.source).reduce((sum, figure) => {
  const art = figureArt(figure);
  const scale = Math.min(k > 1 ? 1.46 : 1.05, 460 / art.width);
  return sum + art.height * scale + 34 * k;
}, 0);

export function leadHeight(q: Pick<PrintQuestion, "stem" | "source" | "scale">, k = q.scale) {
  const across = 86 / k;
  const stem = q.stem ? q.stem.split("\n").reduce((sum, line) => sum + Math.max(1, Math.ceil(line.length / across)), 0) * LINE * k + 7 : 0;
  const tables = (q.source.tables ?? []).reduce((sum, table) => sum + (tableRows(table) + 1) * 18 * k, 0);
  const code = (q.source.listings ?? []).reduce((sum, listing) => sum + codeRows(listing) * 12 * k + 40 * k, 0);
  return stem + tables + code + drawnHeight(q, k);
}

export function openingHeight(q: PrintQuestion, k = q.scale) {
  const [p] = q.parts;
  const { text, placed } = takeSpace(p.ask);
  const words = text.split("\n").reduce((sum, line) => sum + Math.max(1, Math.ceil(line.length / (74 / k))), 0) * LINE * k;
  return words + p.options.length * 21 * k + Math.min(3, p.lines) * 24 * k + (placed ? spaceHeight(placed.space, placed.lines) + 12 : 0);
}

export const heldLines = (n: number, held: number) => (n - held === 1 ? n : Math.min(held, n));

const OPENING_ROOM = 480;
const LEAD_ROOM = 480;

export function EndMark({ style, children = "End of questions", turn = "" }: { style: Style; children?: string; turn?: string }) {
  return <Text fixed style={{ position: "absolute", ...style }} render={({ subPageNumber, subPageTotalPages }) => (subPageNumber === subPageTotalPages ? children : turn)} />;
}

export function Ruled({ n, height, color, weight = 0.7, style }: { n: number; height: number; color: string; weight?: number; style?: Style }) {
  const line = (i: number) => <View key={i} style={{ height, borderBottomWidth: weight, borderBottomColor: color, ...style }} />;
  const alone = Math.max(0, n - 2);
  return (
    <>
      {Array.from({ length: alone }, (_, i) => line(i))}
      {n > 0 ? <View wrap={false}>{Array.from({ length: n - alone }, (_, i) => line(i))}</View> : null}
    </>
  );
}

export function Gap({ size }: { size: number }) {
  return <View style={{ height: 0, marginBottom: size }} />;
}

export function Hold({ when, children, style }: { when: boolean; children: ReactNode; style?: Style }) {
  return (
    <View wrap={!when} style={style}>
      {children}
    </View>
  );
}

export const bulk = (text: string) => text.split("\n").reduce((sum, line, i) => sum + (i ? Math.max(50, line.length) : line.length), 0);

export function shortPart(p: PrintPart) {
  const { text, placed } = takeSpace(p.ask);
  const room = placed ? spaceHeight(placed.space, placed.lines) * 2 : 0;
  return bulk(text) + room + p.options.reduce((sum, o) => sum + o.text.length, 0) < 700;
}

export function NewPage() {
  return null;
}

export function NeedsRoom({ height }: { height: number }) {
  return <View wrap={false} style={{ height, marginBottom: -height }} />;
}

export function OpenTogether({ q, first, room = 170, holds, lead, children }: { q: PrintQuestion; first?: boolean; room?: number; holds?: boolean; lead: ReactNode; children: ReactNode }) {
  const height = leadHeight(q) + 60;
  const whole = holdsLead(q) || height <= LEAD_ROOM;
  const fits = holds ?? (q.hasExtras ? height + openingHeight(q) <= OPENING_ROOM : holdsLead(q));
  const together = first !== false && fits && shortPart(q.parts[0]);
  return (
    <>
      {together ? (
        <View wrap={false}>
          {lead}
          {children}
        </View>
      ) : (
        <>
          {whole ? null : <NeedsRoom height={leadRoom(q, room)} />}
          <View wrap={!whole}>{lead}</View>
          {children}
        </>
      )}
    </>
  );
}

export function clip(text: string, limit: number) {
  return text.length <= limit ? text : `${text.slice(0, limit).replace(/\s+\S*$/, "")}…`;
}

export function schemeEntry(q: Question, m: MarkPoint) {
  const asked = plainWords(splitOptions(q.parts.find((p) => p.label === m.label)?.text ?? "").ask);
  const text = clip(asked.split("\n").length > 8 ? asked.replace(/\s*\n\s*/g, " ") : asked, 420);
  const length = bulk([text, ...m.guidance, ...(m.levels ?? []).map((l) => l.descriptor + " ".repeat(40))].join("\n"));
  return { text, held: length < 1500 && !m.listings?.length };
}

export function Crest({ src, size }: { src?: string; size: number }) {
  return src ? <PdfImage src={src} style={{ width: size, height: size, objectFit: "contain" }} /> : null;
}

export const numeric = (cell: string) => /^[£€$+\-−(]?\s?[\d][\d,.\s]*\s?[%)a-zA-Z°/²³⁻¹Ω]{0,8}$/.test(cell.trim()) || cell.trim() === "";

const UNKNOWN = /^[A-Za-z?]$/;

export function numberColumns(table: Pick<DataTable, "columns" | "rows">) {
  return table.columns.map((_, i) => {
    const cells = table.rows.map((row) => (row[i] ?? "").trim());
    const unknown = cells.filter((cell) => UNKNOWN.test(cell)).length;
    return i > 0 && cells.every((cell) => numeric(cell) || UNKNOWN.test(cell)) && unknown <= cells.length / 2;
  });
}

export function columnWeights(table: DataTable) {
  return table.columns.map((head, i) => {
    const cells = table.rows.map((row) => row[i] ?? "");
    const longest = Math.max(...head.split(/\s+/).map((word) => word.length * 1.15), ...cells.map((cell) => Math.min(cell.length, 44)), 6);
    return Math.sqrt(longest);
  });
}

export type TableLook = {
  outer?: Style;
  caption: Style;
  frame?: Style;
  headRow?: Style;
  headCell: Style;
  row?: Style;
  altRow?: Style;
  lastRow?: Style;
  cell: Style;
  firstCell?: Style;
  divider?: Style;
};

export function narrowEnough(of: Exhibits, room: number) {
  return tablesFor(of).every((table) => {
    const widths = table.columns.map((head, i) => Math.max(5, ...[head, ...table.rows.map((row) => row[i] ?? "")].flatMap((cell) => cell.split(/\s+/).map((word) => word.length + 2))));
    return widths.reduce((sum, width) => sum + width, 0) <= room;
  });
}

export function Tables({ of, look, columns = 5, room = 74, shrink = 1 }: { of: Exhibits; look: TableLook; columns?: number; room?: number; shrink?: number }) {
  const limit = columns >= 5 && narrowEnough(of, room) ? 12 : columns;
  const tables = printTables(of, limit).map((table, index) => {
    const weights = columnWeights(table);
    const right = numberColumns(table);
    const cell = (i: number): Style => ({
      flexGrow: weights[i],
      flexShrink: 1,
      flexBasis: 0,
      textAlign: right[i] ? "right" : "left",
      ...(i ? look.divider : {}),
    });
    return (
      <View key={index} wrap={table.rows.length > 12} style={look.outer}>
        {table.caption ? <Text style={look.caption} minPresenceAhead={50}>{table.caption}</Text> : null}
        <View style={look.frame}>
          {table.columns.some(Boolean) ? (
            <View wrap={false} style={{ flexDirection: "row", alignItems: "stretch", ...look.headRow }}>
              {table.columns.map((head, i) => (
                <Text key={i} style={{ ...look.headCell, ...cell(i) }}>{head}</Text>
              ))}
            </View>
          ) : null}
          {table.rows.map((row, r) => (
            <View key={r} wrap={false} style={{ flexDirection: "row", ...look.row, ...(r % 2 ? look.altRow : {}), ...(r === table.rows.length - 1 ? look.lastRow : {}) }}>
              {table.columns.map((_, i) => (
                <Text key={i} style={{ ...look.cell, ...(i ? {} : look.firstCell), ...cell(i) }}>{row[i] ?? ""}</Text>
              ))}
            </View>
          ))}
        </View>
      </View>
    );
  });
  return (
    <>
      {tables}
      <FigureViews of={of} caption={look.caption} size={Number(look.cell.fontSize ?? 9)} outer={look.outer} shrink={shrink} />
    </>
  );
}

export function Listings({ of, title, frame, size, gutter, style }: { of?: Listing[]; title: Style; frame: Style; size: number; gutter: Style; style?: Style }) {
  return (of ?? []).map((listing, index) => {
    const lines = codeLines(listing);
    return (
      <View key={index} wrap={codeRows(listing) > 26} style={{ marginTop: 8, marginBottom: 6, ...style }}>
        <Text style={title} minPresenceAhead={40}>{listingTitle(listing)}</Text>
        <View style={frame}>
          {lines.map((line, k) => (
            <View key={k} wrap={false} style={{ flexDirection: "row" }}>
              <Text style={{ width: size * 2.4, textAlign: "right", paddingRight: size * 0.8, fontFamily: "Code", fontSize: size * 0.85, lineHeight: 1.65, ...gutter }}>{k + 1}</Text>
              <Text style={{ flex: 1, fontFamily: "Code", fontSize: size, lineHeight: 1.4 }}>{line}</Text>
            </View>
          ))}
        </View>
      </View>
    );
  });
}

export const paragraphs = (text: string) => text.split(/\n+/).map((line) => line.trim()).filter(Boolean);

export const passages = (text: string) => text.split(/\n\s*\n/).flatMap((block) => {
  const lines = paragraphs(block);
  return lines.length > 1 && lines.every((line) => line.length <= 72) ? [lines.join("\n")] : lines;
});

export function QuestionFlow({ c, lead, part, tail, space, after = 0, room, holds }: {
  c: DesignContext;
  lead: (q: PrintQuestion) => ReactNode;
  part: (p: PrintPart, q: PrintQuestion, first: boolean) => ReactNode;
  tail: (p: PrintPart, q: PrintQuestion) => ReactNode;
  space: number;
  after?: number;
  room?: number;
  holds?: (q: PrintQuestion) => boolean;
}) {
  const questions = c.content.questions.map(printQuestion);
  return questions.map((q, n) => (
    <Fragment key={q.number}>
      {q.newPage ? <NewPage /> : null}
      {q.parts.map((p, i) => {
        const closes = i === q.parts.length - 1;
        const ends = closes && n === questions.length - 1;
        return (
          <Fragment key={p.label}>
            {i ? part(p, q, false) : <OpenTogether q={q} lead={lead(q)} room={room} holds={holds?.(q)}>{part(p, q, true)}</OpenTogether>}
            {tail(p, q)}
            {ends ? null : <Gap size={space + (closes ? after : 0)} />}
          </Fragment>
        );
      })}
    </Fragment>
  ));
}

export type SchemeEntry = { q: Question; m: MarkPoint; text: string; label: string; first: boolean };

export function SchemeFlow({ c, entry, model, room = 130 }: { c: DesignContext; entry: (e: SchemeEntry) => ReactNode; model: (q: Question, text: string[]) => ReactNode; room?: number }) {
  return c.content.questions.map((q) => (
    <Fragment key={q.number}>
      {q.markScheme.map((m, i) => {
        const { text, held } = schemeEntry(q, m);
        return (
          <Fragment key={m.label}>
            <NeedsRoom height={room} />
            <View wrap={!held}>{entry({ q, m, text, label: q.parts.length > 1 ? plainLabel(m.label) : "", first: !i })}</View>
          </Fragment>
        );
      })}
      {q.modelAnswer ? model(q, paragraphs(q.modelAnswer)) : null}
    </Fragment>
  ));
}

export function topicShares(c: PaperContent) {
  const shares = new Map<string, number>();
  for (const q of c.questions) for (const p of q.parts) shares.set(p.topic ?? q.topic, (shares.get(p.topic ?? q.topic) ?? 0) + p.marks);
  return [...shares].map(([topic, marks]) => ({ topic, marks, share: Math.round((marks / (c.totalMarks || 1)) * 100) }));
}

export const outlineOf = (c: PaperContent): Outline => ({ title: c.title, minutes: c.minutes, questions: c.questions.map((q) => ({ marks: q.parts.reduce((sum, p) => sum + p.marks, 0), parts: q.parts.map((p) => p.marks) })) });
