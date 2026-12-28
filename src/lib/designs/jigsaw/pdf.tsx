import { View } from "@react-pdf/renderer";
import { Text } from "@/lib/export/text";
import { Crest, Gap, fit, outlineOf, type DesignContext } from "../kit";
import { Lines, pageDesign, subjectLine } from "../page-design";
import { Fields, Picture, spokenMarks, type Head, type PageLook } from "../page-parts";
import { INK, onePiece, puzzle } from "./art";

export const BLUE = "#2A7DE1";
export const GREY = "#5A657C";
export const LINE = "#A4AEC2";
export const PALE = "#EDF4FD";
const SIDE = 50;
const WIDE = 595.28 - SIDE * 2;
const bold = { fontWeight: "bold" as const };

const Piece = ({ q, k }: { q: Head; k: number }) => (
  <View wrap={false} style={{ flexDirection: "row", alignItems: "center", marginBottom: 9, marginLeft: -9 }}>
    <Picture art={onePiece(q.number, 40)} family="Nunito" />
    <View style={{ flex: 1, marginLeft: 8 }}>
      <Text style={{ ...bold, fontSize: 16 * k, lineHeight: 1.18 }}>{q.topic}</Text>
      <Text style={{ fontSize: 10.4 * k, lineHeight: 1.3, color: GREY }}>{spokenMarks(q.marks)}</Text>
    </View>
  </View>
);

function look(c: DesignContext): PageLook {
  const { k } = c;
  const round = 9;
  return {
    label: 26,
    marks: 60 * k,
    small: { fontSize: 10.8 * k, lineHeight: 1.36 },
    strong: bold,
    table: {
      outer: { marginTop: 7, marginBottom: 12 },
      caption: { ...bold, fontSize: 11 * k, marginBottom: 5 },
      headRow: { backgroundColor: INK, borderTopLeftRadius: round, borderTopRightRadius: round },
      headCell: { ...bold, color: "#FFFFFF", fontSize: 10 * k, lineHeight: 1.2, paddingVertical: 6, paddingHorizontal: 11 },
      row: { backgroundColor: PALE, borderTopWidth: 1.6, borderColor: "#FFFFFF" },
      lastRow: { borderBottomLeftRadius: round, borderBottomRightRadius: round },
      cell: { fontSize: 10.8 * k, lineHeight: 1.2, paddingVertical: 5.4, paddingHorizontal: 11 },
    },
    code: { size: 8.4 * k, title: { ...bold, fontSize: 11 * k, marginBottom: 4 }, frame: { backgroundColor: PALE, borderRadius: round, paddingVertical: 8 }, gutter: { color: GREY } },
    head: (q) => <Piece q={q} k={k} />,
    name: (label) => <Text style={{ ...bold, fontSize: 11.6 * k, lineHeight: 1.28 }}>{label}</Text>,
    worth: (marks) => <Text style={{ ...bold, fontSize: 10.8 * k, lineHeight: 1.36 }}>{spokenMarks(marks)}</Text>,
    level: { borderTopWidth: 1, borderColor: LINE },
    denied: { color: "#C2362A" },
    model: { backgroundColor: PALE, borderRadius: 11, paddingHorizontal: 15, paddingTop: 11, paddingBottom: 7 },
  };
}

function opening(c: DesignContext, scheme: boolean) {
  const { content } = c;
  return (
    <>
      <View style={{ flexDirection: "row", marginBottom: scheme ? 4 : 15 }}>
        <View style={{ flex: 1, paddingRight: 18 }}>
          <Text style={{ ...bold, color: BLUE, fontSize: 12, lineHeight: 1.3 }}>{subjectLine(c, scheme)}</Text>
          <Text style={{ ...bold, fontSize: fit(content.title, [[26, 36], [52, 29]], 21), lineHeight: 1.06, marginTop: 3, marginBottom: 6 }}>{content.title}</Text>
          <Text style={{ fontSize: 11, lineHeight: 1.35 }}>{[content.unitLabel, c.school].filter(Boolean).join("\n")}</Text>
        </View>
        {c.crest ? <View style={{ marginRight: 14 }}><Crest src={c.crest} size={42} /></View> : null}
        <Text style={{ ...bold, fontSize: 13, lineHeight: 1.35, textAlign: "right" }}>{`${spokenMarks(content.totalMarks)}\n${content.minutes} minutes`}</Text>
      </View>
      {scheme ? <Gap size={12} /> : (
        <>
          <Picture art={puzzle(outlineOf(content), WIDE, content.questions.length <= 3 ? 128 : content.questions.length <= 10 ? 206 : 240)} family="Nunito" />
          <View style={{ marginTop: 6 }}><Fields line={{ borderBottomWidth: 1.4, borderColor: INK }} name={{ fontSize: 10, lineHeight: 1.25, marginBottom: 4, color: GREY }} height={32} /></View>
          <View style={{ marginTop: 13 }}><Lines of={content.instructions} size={11.6 * c.k} /></View>
          <Gap size={20} />
        </>
      )}
    </>
  );
}

export const jigsaw = pageDesign({
  font: "Nunito", size: 11.6, leading: 1.38, ink: INK, left: SIDE, right: SIDE, top: 44, bottom: 62,
  rule: { color: LINE, weight: 1 },
  box: <View style={{ width: 14, height: 14, borderRadius: 4, borderWidth: 1.5, borderColor: INK, marginRight: 10 }} />,
  foot: { bottom: 29, look: { fontSize: 9.4, color: GREY }, total: false, strong: { ...bold, color: INK } },
  source: { ...bold, fontSize: 16 },
  look,
  opening,
});
