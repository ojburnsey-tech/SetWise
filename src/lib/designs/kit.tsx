import { Image as PdfImage, Text, View } from "@react-pdf/renderer";
import type { Style } from "@react-pdf/stylesheet";
import { Fragment, type ReactNode } from "react";
import type { Outline } from "./art";
import { FigureViews } from "@/lib/figures/print";
import { figureArt, figuresOf } from "@/lib/figures";
import { codeLines, hasExtras, listingTitle, printTables, tablesFor, type Exhibits, type Listing, type DataTable, type MarkPoint, type PaperContent, type Question } from "@/lib/papers/types";

export type DesignContext = {
  content: PaperContent;
  subject: string;
  school?: string;
  crest?: string;
  large: boolean;
  k: number;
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

const OPTION = /^\s*\(?([A-H])[).:]?\s+(\S.*)$/;

export function splitOptions(text: string) {
  const lines = text.split("\n").map((line) => line.trimEnd()).filter((line) => line.trim());
  let start = lines.length;
  while (start > 0 && OPTION.test(lines[start - 1])) start--;
  const options = lines.slice(start).map((line) => {
    const found = OPTION.exec(line)!;
    return { letter: found[1], text: found[2] };
  });
  const ordered = options.length >= 3 && options.every((option, i) => option.letter === "ABCDEFGH"[i]);
  return ordered && start > 0 ? { ask: lines.slice(0, start).join("\n"), options } : { ask: text, options: [] };
}

export function splitCredit(line: string) {
  const all = line.match(/\[\d+\]/g) ?? [];
  const last = /^([\s\S]*?)\s*\[(\d+)\]\.?\s*$/.exec(line);
  const denied = /^do not (credit|accept|award)/i.test(line);
  if (all.length === 1 && last?.[1]) return { text: last[1], marks: Number(last[2]), denied };
  return { text: line, marks: undefined, denied };
}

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
};

const WORKING = /\b(calculate|work out|draw|sketch|plot|solve|show that|construct|simplify|factorise|expand|differentiate|integrate|prove|estimate|convert|find the)\b/i;

export function printQuestion(q: Question): PrintQuestion {
  return {
    number: q.number,
    topic: q.topic,
    stem: q.stem || undefined,
    source: { tables: q.tables, figures: q.figures, listings: q.listings },
    hasExtras: hasExtras(q),
    marks: q.parts.reduce((sum, p) => sum + p.marks, 0),
    parts: q.parts.map((p) => {
      const { ask, options } = splitOptions(p.text);
      return {
        label: q.parts.length === 1 ? "" : p.label,
        ask,
        options,
        marks: p.marks,
        lines: options.length ? 0 : Math.max(0, p.answerLines),
        command: p.commandWord,
        working: WORKING.test(`${p.commandWord ?? ""} ${ask}`),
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
  if (drawn && rows + code + drawn + (q.stem?.length ?? 0) / 90 > 24) return false;
  return rows + code <= 26 && rows <= 16 && (q.stem?.length ?? 0) < 900;
}

export function leadRoom(q: PrintQuestion, least: number) {
  const first = q.source.tables?.length ? undefined : figuresOf(q.source)[0];
  if (!first) return least;
  return Math.max(least, Math.min(440, figureArt(first).height * 1.3 + 40 + ((q.stem?.length ?? 0) / 80) * 18));
}

export function EndMark({ style, children = "End of questions" }: { style: Style; children?: string }) {
  return <Text fixed style={{ position: "absolute", ...style }} render={({ subPageNumber, subPageTotalPages }) => (subPageNumber === subPageTotalPages ? children : "")} />;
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

export const shortPart = (p: PrintPart) => p.ask.length + p.options.reduce((sum, o) => sum + o.text.length, 0) < 700;

export function NeedsRoom({ height }: { height: number }) {
  return <View wrap={false} style={{ height, marginBottom: -height }} />;
}

export function OpenTogether({ q, first, room = 170, lead, children }: { q: PrintQuestion; first?: boolean; room?: number; lead: ReactNode; children: ReactNode }) {
  const together = first !== false && !q.hasExtras && holdsLead(q) && shortPart(q.parts[0]);
  return (
    <>
      {together ? (
        <View wrap={false}>
          {lead}
          {children}
        </View>
      ) : (
        <>
          {holdsLead(q) ? null : <NeedsRoom height={leadRoom(q, room)} />}
          <View wrap={!holdsLead(q)}>{lead}</View>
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
  const text = clip(splitOptions(q.parts.find((p) => p.label === m.label)?.text ?? "").ask, 420);
  const length = [text, ...m.guidance, ...(m.levels ?? []).map((l) => l.descriptor + " ".repeat(40))].join("").length;
  return { text, held: length < 1500 && !m.listings?.length };
}

export function Crest({ src, size }: { src?: string; size: number }) {
  return src ? <PdfImage src={src} style={{ width: size, height: size, objectFit: "contain" }} /> : null;
}

export const numeric = (cell: string) => /^[£€$+\-−(]?\s?[\d][\d,.\s]*\s?[%)a-zA-Z°/²³⁻¹Ω]{0,8}$/.test(cell.trim()) || cell.trim() === "";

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

export function Tables({ of, look, columns = 5, room = 74 }: { of: Exhibits; look: TableLook; columns?: number; room?: number }) {
  const limit = columns >= 5 && narrowEnough(of, room) ? 12 : columns;
  const tables = printTables(of, limit).map((table, index) => {
    const weights = columnWeights(table);
    const right = table.columns.map((_, i) => i > 0 && table.rows.every((row) => numeric(row[i] ?? "")));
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
      <FigureViews of={of} caption={look.caption} size={Number(look.cell.fontSize ?? 9)} outer={look.outer} />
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

export function QuestionFlow({ c, lead, part, tail, space, after = 0, room }: {
  c: DesignContext;
  lead: (q: PrintQuestion) => ReactNode;
  part: (p: PrintPart, q: PrintQuestion, first: boolean) => ReactNode;
  tail: (p: PrintPart, q: PrintQuestion) => ReactNode;
  space: number;
  after?: number;
  room?: number;
}) {
  const questions = c.content.questions.map(printQuestion);
  return questions.map((q, n) => (
    <Fragment key={q.number}>
      {q.parts.map((p, i) => {
        const closes = i === q.parts.length - 1;
        const ends = closes && n === questions.length - 1;
        return (
          <Fragment key={p.label}>
            {i ? part(p, q, false) : <OpenTogether q={q} lead={lead(q)} room={room}>{part(p, q, true)}</OpenTogether>}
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
