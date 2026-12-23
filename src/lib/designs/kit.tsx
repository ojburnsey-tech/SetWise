import { Image as PdfImage, Text, View } from "@react-pdf/renderer";
import type { Style } from "@react-pdf/stylesheet";
import type { ReactNode } from "react";
import { codeLines, listingTitle, printTables, tablesFor, type DataTable, type Listing, type MarkPoint, type PaperContent, type Question } from "@/lib/papers/types";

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
};

export type PrintQuestion = {
  number: number;
  topic: string;
  stem?: string;
  source: Pick<Question, "tables" | "listings">;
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
    source: { tables: q.tables, listings: q.listings },
    hasExtras: Boolean(q.tables?.length || q.listings?.length),
    marks: q.parts.reduce((sum, p) => sum + p.marks, 0),
    parts: q.parts.map((p) => {
      const { ask, options } = splitOptions(p.text);
      return {
        label: q.parts.length === 1 ? "" : p.label,
        ask,
        options,
        marks: p.marks,
        lines: options.length ? 0 : Math.max(0, p.answerLines),
        working: WORKING.test(`${p.commandWord ?? ""} ${ask}`),
      };
    }),
  };
}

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

export function holdsLead(q: PrintQuestion) {
  const rows = (q.source.tables ?? []).reduce((sum, t) => sum + t.rows.length + 2, 0);
  const code = (q.source.listings ?? []).reduce((sum, l) => sum + codeRows(l), 0);
  return rows + code <= 26 && rows <= 16 && (q.stem?.length ?? 0) < 900;
}

export function EndMark({ style, children = "End of questions" }: { style: Style; children?: string }) {
  return <Text fixed style={{ position: "absolute", ...style }} render={({ subPageNumber, subPageTotalPages }) => (subPageNumber === subPageTotalPages ? children : "")} />;
}

export function Ruled({ n, height, color, weight = 0.7, style }: { n: number; height: number; color: string; weight?: number; style?: Style }) {
  return Array.from({ length: n }, (_, i) => <View key={i} style={{ height, borderBottomWidth: weight, borderBottomColor: color, ...style }} />);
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

export function OpenTogether({ q, first, lead, children }: { q: PrintQuestion; first?: boolean; lead: ReactNode; children: ReactNode }) {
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
          {holdsLead(q) ? null : <NeedsRoom height={170} />}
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

const numeric = (cell: string) => /^[£€$+\-−(]?\s?[\d][\d,.\s]*\s?[%)a-zA-Z°/²³⁻¹Ω]{0,8}$/.test(cell.trim()) || cell.trim() === "";

function columnWeights(table: DataTable) {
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

function narrowEnough(of: { data?: DataTable | null; tables?: DataTable[] }, room: number) {
  return tablesFor(of).every((table) => {
    const widths = table.columns.map((head, i) => Math.max(5, ...[head, ...table.rows.map((row) => row[i] ?? "")].flatMap((cell) => cell.split(/\s+/).map((word) => word.length + 2))));
    return widths.reduce((sum, width) => sum + width, 0) <= room;
  });
}

export function Tables({ of, look, columns = 5, room = 74 }: { of: { data?: DataTable | null; tables?: DataTable[] }; look: TableLook; columns?: number; room?: number }) {
  const limit = columns >= 5 && narrowEnough(of, room) ? 12 : columns;
  return printTables(of, limit).map((table, index) => {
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
