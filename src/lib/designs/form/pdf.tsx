import { View } from "@react-pdf/renderer";
import { Text } from "@/lib/export/text";
import { Crest, Gap, Hold, fit, plainLabel, shortPart, type DesignContext, type PrintPart, heldLines } from "../kit";
import { pageDesign, subjectLine } from "../page-design";
import { Choices, spokenMarks, type Head, type PageLook } from "../page-parts";

const INK = "#12241F";
const GREEN = "#2F6B5E";
const TINT = "#E2EEEA";
const RULE = "#A9C4BC";
const GREY = "#48605A";
const SIDE = 40;
const WIDE = 595.28 - SIDE * 2;
const LABEL = 28;
const HELD = 3;
const bold = { fontWeight: "bold" as const };
const paper = { backgroundColor: "#FFFFFF", borderColor: GREEN };

function Comb({ n, breaks = [] }: { n: number; breaks?: number[] }) {
  return (
    <View style={{ flexDirection: "row" }}>
      {Array.from({ length: n }, (_, i) => <View key={i} style={{ width: 15.4, height: 21, ...paper, borderWidth: 0.9, marginLeft: i && !breaks.includes(i) ? -0.9 : breaks.includes(i) ? 5 : 0 }} />)}
    </View>
  );
}

function Bar({ q, k }: { q: Head; k: number }) {
  return (
    <View wrap={false} style={{ flexDirection: "row", alignItems: "center", backgroundColor: GREEN, paddingVertical: 7, paddingHorizontal: 11, marginBottom: 10 }}>
      <Text style={{ ...bold, color: "#FFFFFF", fontSize: 13 * k, lineHeight: 1.2, width: 24 * k }}>{q.number}</Text>
      <Text style={{ ...bold, color: "#FFFFFF", fontSize: 13 * k, lineHeight: 1.2, flex: 1 }}>{q.topic}</Text>
      <Text style={{ color: "#FFFFFF", fontSize: 10 * k, lineHeight: 1.2 }}>{spokenMarks(q.marks)}</Text>
    </View>
  );
}

function Marker({ n, k }: { n: number; k: number }) {
  return (
    <View style={{ width: 50 * k, height: 24 * k, ...paper, borderWidth: 1.2, flexDirection: "row", alignItems: "center", justifyContent: "flex-end", paddingRight: 6 }}>
      <Text style={{ ...bold, fontSize: 10.4 * k, lineHeight: 1.1 }}>{`/ ${n}`}</Text>
    </View>
  );
}

function look(c: DesignContext): PageLook {
  const { k } = c;
  return {
    label: LABEL,
    marks: 62 * k,
    small: { fontSize: 9.8 * k, lineHeight: 1.42 },
    strong: bold,
    table: {
      outer: { marginTop: 6, marginBottom: 12 },
      caption: { ...bold, fontSize: 10.2 * k, marginBottom: 5 },
      frame: { ...paper, borderWidth: 1.2 },
      headCell: { ...bold, color: GREEN, fontSize: 9.2 * k, lineHeight: 1.25, paddingVertical: 6, paddingHorizontal: 9 },
      row: { borderTopWidth: 0.8, borderColor: RULE },
      cell: { fontSize: 9.8 * k, lineHeight: 1.25, paddingVertical: 5, paddingHorizontal: 9 },
    },
    code: { size: 8.4 * k, title: { ...bold, fontSize: 10.2 * k, marginBottom: 4 }, frame: { ...paper, borderWidth: 1.2, paddingVertical: 7 }, gutter: { color: GREEN } },
    head: (q) => <Bar q={q} k={k} />,
    name: (label) => <View style={{ width: 17 * k, height: 17 * k, backgroundColor: GREEN, alignItems: "center", justifyContent: "center" }}><Text style={{ ...bold, color: "#FFFFFF", fontSize: 10 * k, lineHeight: 1, marginTop: -1 }}>{label}</Text></View>,
    worth: (marks) => <Marker n={marks} k={k} />,
    level: { borderTopWidth: 0.9, borderColor: GREEN },
    denied: { color: "#A12A1E" },
    model: { ...paper, borderWidth: 1.2, paddingHorizontal: 13, paddingTop: 10, paddingBottom: 6 },
  };
}

function opening(c: DesignContext, scheme: boolean) {
  const { content } = c;
  const small = { fontSize: 9, lineHeight: 1.2, color: GREY, marginBottom: 4 };
  return (
    <>
      <View wrap={false} style={{ flexDirection: "row", alignItems: "flex-start", borderTopWidth: 6, borderColor: GREEN, paddingTop: 14 }}>
        <View style={{ flex: 1, paddingRight: 18 }}>
          <Text style={{ fontSize: 11, lineHeight: 1.3, ...bold, color: GREEN }}>{subjectLine(c, scheme)}</Text>
          <Text style={{ ...bold, fontSize: fit(content.title, [[34, 29], [60, 24]], 19), lineHeight: 1.12, marginTop: 5, marginBottom: 7 }}>{content.title}</Text>
          <Text style={{ fontSize: 10.4, lineHeight: 1.35 }}>{content.unitLabel}</Text>
          {c.school ? <Text style={{ fontSize: 10.4, lineHeight: 1.35 }}>{c.school}</Text> : null}
        </View>
        {c.crest ? <View style={{ marginRight: 14 }}><Crest src={c.crest} size={44} /></View> : null}
        <View style={{ width: 116 }}>
          <View style={{ ...paper, borderWidth: 1.2, height: 46, justifyContent: "flex-end", alignItems: "flex-end", padding: 7 }}>
            <Text style={{ ...bold, fontSize: 17, lineHeight: 1 }}>{`/ ${content.totalMarks}`}</Text>
          </View>
          <Text style={{ fontSize: 9.6, lineHeight: 1.3, textAlign: "right", marginTop: 5 }}>{`${content.minutes} minutes`}</Text>
        </View>
      </View>
      {scheme ? <Gap size={18} /> : (
        <>
          <View style={{ flexDirection: "row", justifyContent: "space-between", marginTop: 16 }}>
            <View><Text style={small}>Name</Text><Comb n={18} /></View>
            <View><Text style={small}>Class</Text><Comb n={4} /></View>
            <View><Text style={small}>Date</Text><Comb n={6} breaks={[2, 4]} /></View>
          </View>
          <View style={{ marginTop: 15, borderLeftWidth: 3, borderColor: GREEN, paddingLeft: 11 }}>
            <Text style={{ ...bold, fontSize: 10.6 * c.k, lineHeight: 1.4 }}>Before you start</Text>
            {content.instructions.map((t, i) => <Text key={i} style={{ fontSize: 10.6 * c.k, lineHeight: 1.42 }}>{t}</Text>)}
            <Text style={{ fontSize: 10.6 * c.k, lineHeight: 1.42 }}>Write inside the white boxes.</Text>
          </View>
          <Gap size={22} />
        </>
      )}
    </>
  );
}

const box = (n: number, k: number, end: boolean) => ({ marginLeft: LABEL, ...paper, borderLeftWidth: 1.2, borderRightWidth: 1.2, borderBottomWidth: end ? 1.2 : 0, width: WIDE - LABEL, height: n * 24 * k });

function Answer({ n, k, start, end }: { n: number; k: number; start?: boolean; end?: boolean }) {
  return Array.from({ length: n }, (_, i) => (
    <View key={i} wrap={false} style={{ ...box(1, k, Boolean(end) && i === n - 1), borderTopWidth: start && !i ? 1.2 : 0, paddingHorizontal: 9 }}>
      {i === n - 1 && end ? null : <View style={{ flex: 1, borderBottomWidth: 0.8, borderColor: RULE }} />}
    </View>
  ));
}

function Part({ p, k, look }: { p: PrintPart; k: number; look: PageLook }) {
  return (
    <Hold when={shortPart(p)}>
      <View style={{ flexDirection: "row", marginBottom: p.lines ? 8 : 0 }}>
        <View style={{ width: LABEL }}>{p.label ? look.name(plainLabel(p.label)) : null}</View>
        <View style={{ flex: 1, paddingRight: 10 }}>
          <Text>{p.ask}</Text>
          <Choices p={p} letter={{ width: 18 * k, ...bold }} box={<View style={{ width: 15, height: 15, ...paper, borderWidth: 1.2, marginRight: 9 }} />} />
        </View>
        <Marker n={p.marks} k={k} />
      </View>
      <Answer n={heldLines(p.lines, HELD)} k={k} start end={p.lines <= heldLines(p.lines, HELD)} />
    </Hold>
  );
}

export const form = pageDesign({
  font: "PublicSans", size: 10.6, leading: 1.42, ink: INK, paper: TINT, left: SIDE, right: SIDE, top: 34, bottom: 58,
  rule: { color: RULE, weight: 0.8 },
  box: null,
  foot: { bottom: 28, look: { fontSize: 8.8, color: GREY }, strong: { ...bold, color: INK } },
  source: { ...bold, fontSize: 13.4 },
  sourceFrame: { ...paper, borderWidth: 1.2, padding: 14, paddingBottom: 8 },
  after: 9,
  look,
  opening,
  part: (p, c, l) => <Part p={p} k={c.k} look={l} />,
  tail: (p, c) => (p.lines > heldLines(p.lines, HELD) ? <><Answer n={Math.max(0, p.lines - heldLines(p.lines, HELD) - 2)} k={c.k} /><View wrap={false}><Answer n={Math.min(2, p.lines - heldLines(p.lines, HELD))} k={c.k} end /></View></> : null),
});

