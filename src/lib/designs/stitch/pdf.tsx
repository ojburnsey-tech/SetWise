import { View } from "@react-pdf/renderer";
import { Text } from "@/lib/export/text";
import { Crest, Gap, fit, type DesignContext } from "../kit";
import { Lines, pageDesign, subjectLine } from "../page-design";
import { Fields, Picture, spokenMarks, type Head, type PageLook } from "../page-parts";
import { gridWords } from "../words";
import { BLUE, CLOTH, RED, sampler, stitched } from "./art";

export const INK = "#22252B";
export const GREY = "#645F57";
export const THREAD = "#8FA3B8";
export const WEAVE = "#F1E9D6";
const SIDE = 52;
const WIDE = 595.28 - SIDE * 2;
const bold = { fontWeight: "bold" as const };
const dashed = { borderStyle: "dashed" as const };

const Sewn = ({ q, k }: { q: Head; k: number }) => (
  <View wrap={false} style={{ flexDirection: "row", alignItems: "center", marginBottom: 11 }}>
    <Picture art={stitched(q.number, 5)} family="Bitter" />
    <View style={{ flex: 1, marginLeft: 14 }}>
      <Text style={{ ...bold, fontSize: 14.6 * k, lineHeight: 1.2 }}>{q.topic}</Text>
      <Text style={{ fontSize: 9.8 * k, lineHeight: 1.35, color: GREY }}>{spokenMarks(q.marks)}</Text>
    </View>
  </View>
);

function look(c: DesignContext): PageLook {
  const { k } = c;
  return {
    label: 25,
    marks: 56 * k,
    small: { fontSize: 10 * k, lineHeight: 1.42 },
    strong: bold,
    table: {
      outer: { marginTop: 7, marginBottom: 12 },
      caption: { ...bold, fontSize: 10.4 * k, marginBottom: 5 },
      frame: { borderWidth: 1.5, borderColor: RED, ...dashed, padding: 3 },
      headRow: { backgroundColor: WEAVE },
      headCell: { ...bold, color: BLUE, fontSize: 9.4 * k, lineHeight: 1.25, paddingVertical: 5.6, paddingHorizontal: 7 },
      cell: { fontSize: 10 * k, lineHeight: 1.25, paddingVertical: 4.8, paddingHorizontal: 7 },
    },
    code: { size: 8.4 * k, title: { ...bold, fontSize: 10.4 * k, marginBottom: 4 }, frame: { backgroundColor: WEAVE, paddingVertical: 7 }, gutter: { color: GREY } },
    head: (q) => <Sewn q={q} k={k} />,
    name: (label) => <Text style={{ ...bold, color: BLUE, fontSize: 10.8 * k, lineHeight: 1.36 }}>{label}</Text>,
    worth: (marks) => <Text style={{ ...bold, fontSize: 10 * k, lineHeight: 1.42 }}>{spokenMarks(marks)}</Text>,
    level: { borderTopWidth: 1, borderColor: THREAD, ...dashed },
    denied: { color: RED },
    model: { borderWidth: 1.3, borderColor: BLUE, ...dashed, paddingHorizontal: 14, paddingTop: 10, paddingBottom: 6 },
  };
}

function opening(c: DesignContext, scheme: boolean) {
  const { content } = c;
  return (
    <>
      {scheme ? null : <View style={{ marginBottom: 18 }}><Picture art={sampler(gridWords(content.title), WIDE)} family="Bitter" /></View>}
      <View style={{ flexDirection: "row" }}>
        <View style={{ flex: 1, paddingRight: 18 }}>
          <Text style={{ ...bold, color: RED, fontSize: 11, lineHeight: 1.35 }}>{subjectLine(c, scheme)}</Text>
          <Text style={{ ...bold, fontSize: scheme ? fit(content.title, [[28, 30], [54, 24]], 19) : 17, lineHeight: 1.12, marginTop: 3, marginBottom: 5 }}>{content.title}</Text>
          <Text style={{ fontSize: 10.4, lineHeight: 1.4 }}>{[content.unitLabel, c.school].filter(Boolean).join("\n")}</Text>
        </View>
        {c.crest ? <View style={{ marginRight: 14 }}><Crest src={c.crest} size={40} /></View> : null}
        <Text style={{ ...bold, fontSize: 12.4, lineHeight: 1.4, textAlign: "right" }}>{`${spokenMarks(content.totalMarks)}\n${content.minutes} minutes`}</Text>
      </View>
      {scheme ? <Gap size={22} /> : (
        <>
          <View style={{ marginTop: 6 }}><Fields line={{ borderBottomWidth: 1.3, borderColor: BLUE, borderBottomStyle: "dashed" }} name={{ fontSize: 9.4, lineHeight: 1.25, marginBottom: 4, color: GREY }} height={31} /></View>
          <View style={{ marginTop: 13 }}><Lines of={content.instructions} size={10.6 * c.k} leading={1.46} /></View>
          <Gap size={24} />
        </>
      )}
    </>
  );
}

export const stitch = pageDesign({
  font: "Bitter", size: 10.6, leading: 1.46, ink: INK, paper: CLOTH, left: SIDE, right: SIDE, top: 42, bottom: 62,
  rule: { color: THREAD, weight: 1.1, dashed: true },
  box: <View style={{ width: 13, height: 13, borderWidth: 1.2, borderColor: BLUE, marginRight: 10 }} />,
  foot: { bottom: 29, look: { fontSize: 9, color: GREY }, strong: { ...bold, color: RED } },
  source: { ...bold, fontSize: 14.6 },
  look,
  opening,
});
