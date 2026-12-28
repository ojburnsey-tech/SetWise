import { View } from "@react-pdf/renderer";
import { Text } from "@/lib/export/text";
import { Crest, Gap, Hold, Ruled, fit, plainLabel, shortPart, type DesignContext, type PrintPart, heldLines } from "../kit";
import { Lines, pageDesign, subjectLine } from "../page-design";
import { Choices, Fields, Picture, spokenMarks, type Head, type PageLook } from "../page-parts";
import { crossword as laid } from "./art";
import { gridWords } from "../words";

const INK = "#111111";
const GREY = "#555555";
const LINE = "#9B9B9B";
const PALE = "#F0F0F0";
const SIDE = 50;
const WIDE = 595.28 - SIDE * 2;
const LABEL = 28;
const HELD = 3;
const bold = { fontWeight: "bold" as const };

const Clue = ({ q, k }: { q: Head; k: number }) => (
  <View wrap={false} style={{ flexDirection: "row", alignItems: "center", marginBottom: 11 }}>
    <View style={{ flexDirection: "row", backgroundColor: INK, padding: 1.4 }}>
      <View style={{ width: 9, height: 34 }} />
      <View style={{ width: 34, height: 34, backgroundColor: "#FFFFFF", alignItems: "center", justifyContent: "center" }}><Text style={{ ...bold, fontSize: 21, lineHeight: 1 }}>{q.number}</Text></View>
      <View style={{ width: 9, height: 34 }} />
    </View>
    <View style={{ flex: 1, borderTopWidth: 1.4, borderBottomWidth: 1.4, borderRightWidth: 1.4, borderColor: INK, minHeight: 36.8, flexDirection: "row", alignItems: "center", paddingHorizontal: 11, paddingVertical: 4 }}>
      <Text style={{ flex: 1, ...bold, fontSize: 13.6 * k, lineHeight: 1.2 }}>{q.topic}</Text>
      <Text style={{ fontSize: 10 * k, lineHeight: 1.3 }}>{spokenMarks(q.marks)}</Text>
    </View>
  </View>
);

function look(c: DesignContext): PageLook {
  const { k } = c;
  return {
    label: LABEL,
    marks: 56 * k,
    small: { fontSize: 10 * k, lineHeight: 1.42 },
    strong: bold,
    table: {
      outer: { marginTop: 7, marginBottom: 12 },
      caption: { ...bold, fontSize: 10.2 * k, marginBottom: 5 },
      frame: { borderWidth: 1.2, borderColor: INK },
      headRow: { backgroundColor: INK },
      headCell: { ...bold, color: "#FFFFFF", fontSize: 9.4 * k, lineHeight: 1.22, paddingVertical: 5.4, paddingHorizontal: 9 },
      row: { borderTopWidth: 0.8, borderColor: INK },
      cell: { fontSize: 10 * k, lineHeight: 1.22, paddingVertical: 5, paddingHorizontal: 9 },
      divider: { borderLeftWidth: 0.8, borderColor: INK },
    },
    code: { size: 8.4 * k, title: { ...bold, fontSize: 10.2 * k, marginBottom: 4 }, frame: { backgroundColor: PALE, paddingVertical: 7 }, gutter: { color: GREY } },
    head: (q) => <Clue q={q} k={k} />,
    name: (label) => <View style={{ width: 17 * k, height: 17 * k, borderWidth: 1.2, borderColor: INK, alignItems: "center", justifyContent: "center" }}><Text style={{ ...bold, fontSize: 10 * k, lineHeight: 1, marginTop: -1 }}>{label}</Text></View>,
    worth: (marks) => <Text style={{ ...bold, fontSize: 10 * k, lineHeight: 1.42 }}>{spokenMarks(marks)}</Text>,
    level: { borderTopWidth: 0.8, borderColor: INK },
    model: { borderWidth: 1.2, borderColor: INK, paddingHorizontal: 14, paddingTop: 10, paddingBottom: 6 },
  };
}

function opening(c: DesignContext, scheme: boolean) {
  const { content } = c;
  return (
    <>
      {scheme ? <View style={{ height: 14, backgroundColor: INK, marginBottom: 16 }} /> : <View style={{ marginBottom: 16 }}><Picture art={laid(gridWords(content.title), WIDE, 252)} family="Franklin" /></View>}
      <View style={{ flexDirection: "row" }}>
        <View style={{ flex: 1, paddingRight: 18 }}>
          <Text style={{ fontSize: 11, lineHeight: 1.35 }}>{subjectLine(c, scheme)}</Text>
          <Text style={{ ...bold, fontSize: scheme ? fit(content.title, [[30, 30], [56, 24]], 19) : 17, lineHeight: 1.12, marginTop: 2, marginBottom: 4 }}>{content.title}</Text>
          <Text style={{ fontSize: 10.4, lineHeight: 1.35 }}>{[content.unitLabel, c.school].filter(Boolean).join("\n")}</Text>
        </View>
        {c.crest ? <View style={{ marginRight: 14 }}><Crest src={c.crest} size={40} /></View> : null}
        <Text style={{ ...bold, fontSize: 12.4, lineHeight: 1.35, textAlign: "right" }}>{`${spokenMarks(content.totalMarks)}\n${content.minutes} minutes`}</Text>
      </View>
      {scheme ? <Gap size={22} /> : (
        <>
          <View style={{ marginTop: 6 }}><Fields line={{ borderBottomWidth: 1.2, borderColor: INK }} name={{ fontSize: 9.4, lineHeight: 1.25, marginBottom: 4, color: GREY }} height={31} /></View>
          <View style={{ marginTop: 13 }}><Lines of={content.instructions} size={10.6 * c.k} leading={1.44} /></View>
          <Gap size={24} />
        </>
      )}
    </>
  );
}

function Cells({ k }: { k: number }) {
  const n = k > 1 ? 14 : 20;
  const size = (WIDE - LABEL) / n;
  return (
    <View style={{ flexDirection: "row", marginLeft: LABEL, marginTop: 9, borderWidth: 1.2, borderColor: INK, height: size }}>
      {Array.from({ length: n }, (_, i) => <View key={i} style={{ flex: 1, borderLeftWidth: i ? 0.8 : 0, borderColor: INK }} />)}
    </View>
  );
}

function Part({ p, k, look }: { p: PrintPart; k: number; look: PageLook }) {
  return (
    <Hold when={shortPart(p)}>
      <View style={{ flexDirection: "row" }}>
        <View style={{ width: LABEL }}>{p.label ? look.name(plainLabel(p.label)) : null}</View>
        <View style={{ flex: 1, paddingRight: 8 }}>
          <Text>{p.ask}</Text>
          <Choices p={p} letter={{ width: 18 * k, ...bold }} box={<View style={{ width: 14, height: 14, borderWidth: 1.2, borderColor: INK, marginRight: 9 }} />} />
        </View>
        <View style={{ width: look.marks, alignItems: "flex-end" }}>{look.worth(p.marks)}</View>
      </View>
      {p.lines === 1 && p.marks === 1 && !p.working ? <Cells k={k} /> : <Ruled n={heldLines(p.lines, HELD)} height={24.5 * k} color={LINE} weight={0.8} style={{ marginLeft: LABEL }} />}
    </Hold>
  );
}

export const crossword = pageDesign({
  font: "Franklin", size: 10.6, leading: 1.43, ink: INK, left: SIDE, right: SIDE, top: 44, bottom: 62,
  rule: { color: LINE, weight: 0.8 },
  box: null,
  foot: { bottom: 29, look: { fontSize: 9, color: GREY }, strong: { ...bold, color: INK } },
  source: { ...bold, fontSize: 14 },
  sourceFrame: { borderWidth: 1.4, borderColor: INK, padding: 15, paddingBottom: 8 },
  look,
  opening,
  part: (p, c, l) => <Part p={p} k={c.k} look={l} />,
});
