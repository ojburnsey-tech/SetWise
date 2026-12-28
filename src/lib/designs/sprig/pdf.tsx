import { View } from "@react-pdf/renderer";
import { Text } from "@/lib/export/text";
import { Crest, Gap, fit, outlineOf, type DesignContext } from "../kit";
import { Lines, pageDesign, subjectLine } from "../page-design";
import { Fields, Picture, spokenMarks, type Head, type PageLook } from "../page-parts";
import { LEAVES, STEM, branch } from "./art";

export const INK = "#1E2A22";
export const GREY = "#5D6B60";
export const LINE = "#A5B3A6";
export const PALE = "#F0F5EA";
const SIDE = 54;
const WIDE = 595.28 - SIDE * 2;
const bold = { fontWeight: "bold" as const };

const Growth = ({ q, c }: { q: Head; c: DesignContext }) => (
  <View wrap={false} style={{ marginBottom: 9 }}>
    <View style={{ flexDirection: "row", alignItems: "flex-end" }}>
      <Text style={{ ...bold, color: LEAVES[(q.number - 1) % LEAVES.length], fontSize: 32, lineHeight: 1, marginRight: 12 }}>{q.number}</Text>
      <Text style={{ flex: 1, ...bold, fontSize: 17 * c.k, lineHeight: 1.12, marginBottom: 3 }}>{q.topic}</Text>
      <Text style={{ width: 70 * c.k, textAlign: "right", fontSize: 11.4 * c.k, lineHeight: 1.25, color: GREY, marginBottom: 4 }}>{spokenMarks(q.marks)}</Text>
    </View>
    <Picture art={branch(outlineOf(c.content), WIDE, 30, q.number, 1.6)} family="Alegreya" />
  </View>
);

function look(c: DesignContext): PageLook {
  const { k } = c;
  return {
    label: 25,
    marks: 58 * k,
    small: { fontSize: 11.8 * k, lineHeight: 1.3 },
    strong: bold,
    table: {
      outer: { marginTop: 7, marginBottom: 12 },
      caption: { ...bold, fontSize: 12 * k, marginBottom: 5 },
      frame: { borderTopWidth: 1.8, borderBottomWidth: 1.8, borderColor: STEM },
      headCell: { ...bold, color: STEM, fontSize: 11 * k, lineHeight: 1.18, paddingVertical: 5, paddingHorizontal: 8 },
      row: { borderTopWidth: 0.8, borderColor: LINE },
      cell: { fontSize: 11.8 * k, lineHeight: 1.18, paddingVertical: 4.6, paddingHorizontal: 8 },
    },
    code: { size: 8.4 * k, title: { ...bold, fontSize: 12 * k, marginBottom: 4 }, frame: { backgroundColor: PALE, paddingVertical: 7 }, gutter: { color: STEM } },
    head: (q) => <Growth q={q} c={c} />,
    name: (label) => <Text style={{ ...bold, color: STEM, fontSize: 12.6 * k, lineHeight: 1.22 }}>{label}</Text>,
    worth: (marks) => <Text style={{ ...bold, fontSize: 11.8 * k, lineHeight: 1.3 }}>{spokenMarks(marks)}</Text>,
    level: { borderTopWidth: 0.8, borderColor: LINE },
    denied: { color: "#A03D2A" },
    model: { backgroundColor: PALE, paddingHorizontal: 15, paddingTop: 10, paddingBottom: 6 },
  };
}

function opening(c: DesignContext, scheme: boolean) {
  const { content } = c;
  return (
    <>
      <View style={{ flexDirection: "row" }}>
        <View style={{ flex: 1, paddingRight: 18 }}>
          <Text style={{ ...bold, color: STEM, fontSize: 13, lineHeight: 1.25 }}>{subjectLine(c, scheme)}</Text>
          <Text style={{ ...bold, fontSize: fit(content.title, scheme ? [[30, 32], [54, 27]] : [[28, 42], [52, 33], [74, 27]], 22), lineHeight: 1.02, marginTop: 2, marginBottom: 6 }}>{content.title}</Text>
          <Text style={{ fontSize: 12.2, lineHeight: 1.28 }}>{[content.unitLabel, c.school].filter(Boolean).join("\n")}</Text>
        </View>
        {c.crest ? <View style={{ marginRight: 14 }}><Crest src={c.crest} size={42} /></View> : null}
        <Text style={{ ...bold, fontSize: 14, lineHeight: 1.25, textAlign: "right" }}>{`${spokenMarks(content.totalMarks)}\n${content.minutes} minutes`}</Text>
      </View>
      {scheme ? <Gap size={18} /> : (
        <>
          <View style={{ marginTop: 12 }}><Picture art={branch(outlineOf(content), WIDE, 138, 0, 13)} family="Alegreya" /></View>
          <Fields line={{ borderBottomWidth: 1.2, borderColor: STEM }} name={{ fontSize: 11, lineHeight: 1.2, marginBottom: 3, color: GREY }} height={34} />
          <View style={{ marginTop: 13 }}><Lines of={[...content.instructions, "Each leaf is one mark."]} size={12.6 * c.k} leading={1.32} /></View>
          <Gap size={22} />
        </>
      )}
    </>
  );
}

export const sprig = pageDesign({
  font: "Alegreya", size: 12.6, leading: 1.32, ink: INK, left: SIDE, right: SIDE, top: 46, bottom: 62,
  rule: { color: LINE, weight: 0.8 },
  box: <View style={{ width: 13, height: 13, borderTopLeftRadius: 9, borderBottomRightRadius: 9, borderWidth: 1.2, borderColor: STEM, marginRight: 10 }} />,
  foot: { bottom: 29, look: { fontSize: 10.4, color: GREY }, strong: { ...bold, color: STEM } },
  source: { ...bold, fontSize: 17 },
  look,
  opening,
});
