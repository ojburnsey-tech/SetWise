import { View } from "@react-pdf/renderer";
import { Text } from "@/lib/export/text";
import { A4, Crest, Gap, fit, type DesignContext } from "../kit";
import { Lines, pageDesign, subjectLine } from "../page-design";
import { Fields, Picture, spokenMarks, type Head, type PageLook } from "../page-parts";
import { marbled } from "./art";

export const INK = "#241A17";
export const CLARET = "#7A2331";
export const CREAM = "#FBF5E8";
export const GREY = "#6B5C55";
export const LINE = "#B3A399";
const SPINE = 24;
const LEFT = 68;
const RIGHT = 50;
const bold = { fontWeight: "bold" as const };

const Heading = ({ q, k }: { q: Head; k: number }) => (
  <View wrap={false} style={{ alignItems: "center", marginBottom: 11 }}>
    <View style={{ flexDirection: "row", alignItems: "center", alignSelf: "stretch" }}>
      <View style={{ flex: 1, borderTopWidth: 0.8, borderBottomWidth: 0.8, borderColor: CLARET, height: 3.4 }} />
      <Text style={{ ...bold, color: CLARET, fontSize: 25, lineHeight: 1, marginHorizontal: 15 }}>{q.number}</Text>
      <View style={{ flex: 1, borderTopWidth: 0.8, borderBottomWidth: 0.8, borderColor: CLARET, height: 3.4 }} />
    </View>
    <Text style={{ ...bold, fontSize: 16.5 * k, lineHeight: 1.15, textAlign: "center", marginTop: 5 }}>{q.topic}</Text>
    <Text style={{ fontSize: 11.4 * k, lineHeight: 1.25, color: GREY }}>{spokenMarks(q.marks)}</Text>
  </View>
);

function look(c: DesignContext): PageLook {
  const { k } = c;
  return {
    label: 24,
    marks: 58 * k,
    small: { fontSize: 11.8 * k, lineHeight: 1.32 },
    strong: bold,
    table: {
      outer: { marginTop: 6, marginBottom: 13, marginHorizontal: 24 },
      caption: { ...bold, fontSize: 12 * k, textAlign: "center", marginBottom: 5 },
      frame: { borderTopWidth: 1.2, borderBottomWidth: 1.2, borderColor: CLARET },
      headRow: { borderBottomWidth: 0.7, borderColor: CLARET },
      headCell: { ...bold, fontSize: 11.2 * k, lineHeight: 1.2, paddingVertical: 5, paddingHorizontal: 8 },
      cell: { fontSize: 11.8 * k, lineHeight: 1.2, paddingVertical: 4.2, paddingHorizontal: 8 },
    },
    code: { size: 8.4 * k, title: { ...bold, fontSize: 12 * k, marginBottom: 4 }, frame: { backgroundColor: CREAM, paddingVertical: 7 }, gutter: { color: CLARET } },
    head: (q) => <Heading q={q} k={k} />,
    name: (label) => <Text style={{ ...bold, color: CLARET, fontSize: 12.6 * k, lineHeight: 1.24 }}>{label}</Text>,
    worth: (marks) => <Text style={{ ...bold, fontSize: 11.8 * k, lineHeight: 1.32 }}>{spokenMarks(marks)}</Text>,
    level: { borderTopWidth: 0.7, borderColor: LINE },
    denied: { color: CLARET },
    model: { backgroundColor: CREAM, paddingHorizontal: 16, paddingTop: 10, paddingBottom: 6 },
  };
}

function opening(c: DesignContext, scheme: boolean) {
  const { content } = c;
  const tall = scheme ? 176 : 330;
  return (
    <>
      <View wrap={false} style={{ marginTop: -50, marginLeft: -LEFT, width: A4.width, height: tall, alignItems: "center", justifyContent: "center", marginBottom: scheme ? 24 : 18 }}>
        <View style={{ position: "absolute", left: 0, top: 0 }}><Picture art={marbled(A4.width, tall, 21, 7.6)} family="Crimson" /></View>
        <View style={{ width: scheme ? 390 : 330, backgroundColor: CREAM, borderWidth: 1, borderColor: CLARET, padding: 5 }}>
          <View style={{ borderWidth: 2.4, borderColor: CLARET, alignItems: "center", paddingHorizontal: 20, paddingTop: scheme ? 13 : 20, paddingBottom: scheme ? 13 : 19 }}>
            {c.crest && !scheme ? <View style={{ marginBottom: 7 }}><Crest src={c.crest} size={32} /></View> : null}
            <Text style={{ fontSize: 12.4, lineHeight: 1.25, textAlign: "center", color: CLARET, ...bold }}>{subjectLine(c, scheme)}</Text>
            <Text style={{ ...bold, fontSize: fit(content.title, [[24, 33], [50, 26]], 20), lineHeight: 1.06, textAlign: "center", marginTop: 5, marginBottom: 7 }}>{content.title}</Text>
            <Text style={{ fontSize: 12, lineHeight: 1.25, textAlign: "center" }}>{content.unitLabel}</Text>
            <Text style={{ fontSize: 12.6, lineHeight: 1.3, textAlign: "center", ...bold, marginTop: scheme ? 4 : 9 }}>{`${spokenMarks(content.totalMarks)}, ${content.minutes} minutes`}</Text>
          </View>
        </View>
      </View>
      {scheme ? null : (
        <>
          {c.school ? <Text style={{ fontSize: 12, lineHeight: 1.3, textAlign: "center", marginBottom: 2 }}>{c.school}</Text> : null}
          <Fields line={{ borderBottomWidth: 0.9, borderColor: INK }} name={{ fontSize: 11, lineHeight: 1.25, marginBottom: 3, color: GREY }} height={30} />
          <View style={{ marginTop: 13 }}><Lines of={content.instructions} size={12.4 * c.k} leading={1.34} /></View>
          <Gap size={24} />
        </>
      )}
    </>
  );
}

export const marble = pageDesign({
  font: "Crimson", size: 12.6, leading: 1.34, ink: INK, left: LEFT, right: RIGHT, top: 50, bottom: 64,
  rule: { color: LINE, weight: 0.8 },
  box: <View style={{ width: 12, height: 12, borderWidth: 1, borderColor: INK, marginRight: 10 }} />,
  foot: { bottom: 30, look: { fontSize: 10.4, color: GREY }, total: false, strong: { ...bold, color: CLARET } },
  source: { ...bold, fontSize: 16.5, textAlign: "center" },
  look,
  opening,
  backdrop: () => (
    <View fixed style={{ position: "absolute", left: 0, top: 0, height: A4.height, width: SPINE + 3, borderRightWidth: 3, borderColor: CLARET }}>
      <Picture art={marbled(SPINE, A4.height, 12, 7.6)} family="Crimson" />
    </View>
  ),
});
