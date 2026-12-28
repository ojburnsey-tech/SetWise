import { View } from "@react-pdf/renderer";
import { Text } from "@/lib/export/text";
import { A4, Crest, Gap, fit, outlineOf, type DesignContext } from "../kit";
import { Lines, pageDesign, subjectLine } from "../page-design";
import { Fields, Picture, spokenMarks, type Head, type PageLook } from "../page-parts";
import { INK, WOOD, stretch, wholeRuler } from "./art";

export const GREY = "#5B5B66";
export const LINE = "#A5A5AE";
export const PALE = "#FDF6DC";
const SIDE = 48;
const WIDE = 595.28 - SIDE * 2;
const bold = { fontWeight: "bold" as const };

const Measure = ({ q, c }: { q: Head; c: DesignContext }) => (
  <View wrap={false} style={{ marginBottom: 11 }}>
    <View style={{ flexDirection: "row", alignItems: "flex-end", marginBottom: 6 }}>
      <Text style={{ ...bold, fontSize: 26, lineHeight: 1, width: q.number > 9 ? 40 : 26 }}>{q.number}</Text>
      <Text style={{ flex: 1, ...bold, fontSize: 14.6 * c.k, lineHeight: 1.2, marginBottom: 1.5 }}>{q.topic}</Text>
      <Text style={{ width: 70 * c.k, textAlign: "right", fontSize: 10.2 * c.k, lineHeight: 1.3, color: GREY, marginBottom: 2 }}>{spokenMarks(q.marks)}</Text>
    </View>
    <Picture art={stretch(outlineOf(c.content), q.number, WIDE)} family="Plex" />
  </View>
);

function look(c: DesignContext): PageLook {
  const { k } = c;
  return {
    label: 26,
    marks: 56 * k,
    small: { fontSize: 10.2 * k, lineHeight: 1.4 },
    strong: bold,
    table: {
      outer: { marginTop: 7, marginBottom: 12 },
      caption: { ...bold, fontSize: 10.4 * k, marginBottom: 5 },
      headRow: { backgroundColor: WOOD },
      headCell: { ...bold, fontSize: 9.6 * k, lineHeight: 1.22, paddingVertical: 5.6, paddingHorizontal: 9 },
      row: { borderBottomWidth: 0.9, borderColor: INK },
      cell: { fontSize: 10.2 * k, lineHeight: 1.22, paddingVertical: 5, paddingHorizontal: 9 },
    },
    code: { size: 8.4 * k, title: { ...bold, fontSize: 10.4 * k, marginBottom: 4 }, frame: { backgroundColor: PALE, paddingVertical: 7 }, gutter: { color: GREY } },
    head: (q) => <Measure q={q} c={c} />,
    name: (label) => <Text style={{ ...bold, fontSize: 10.8 * k, lineHeight: 1.32 }}>{label}</Text>,
    worth: (marks) => <Text style={{ ...bold, fontSize: 10.2 * k, lineHeight: 1.4 }}>{spokenMarks(marks)}</Text>,
    level: { borderTopWidth: 0.9, borderColor: LINE },
    denied: { color: "#A8321D" },
    model: { backgroundColor: PALE, paddingHorizontal: 15, paddingTop: 10, paddingBottom: 6 },
  };
}

function opening(c: DesignContext, scheme: boolean) {
  const { content } = c;
  return (
    <>
      <View style={{ flexDirection: "row", marginTop: scheme ? 0 : 14 }}>
        <View style={{ flex: 1, paddingRight: 18 }}>
          <Text style={{ fontSize: 11.4, lineHeight: 1.35 }}>{subjectLine(c, scheme)}</Text>
          <Text style={{ ...bold, fontSize: fit(content.title, scheme ? [[30, 30], [54, 25]] : [[24, 44], [46, 34], [70, 27]], 21), lineHeight: 1.06, letterSpacing: -0.5, marginTop: 4, marginBottom: 7 }}>{content.title}</Text>
          <Text style={{ fontSize: 10.8, lineHeight: 1.38 }}>{[content.unitLabel, c.school].filter(Boolean).join("\n")}</Text>
        </View>
        {c.crest ? <View style={{ marginRight: 14 }}><Crest src={c.crest} size={42} /></View> : null}
        <Text style={{ ...bold, fontSize: 12.8, lineHeight: 1.38, textAlign: "right" }}>{`${spokenMarks(content.totalMarks)}\n${content.minutes} minutes`}</Text>
      </View>
      {scheme ? <Gap size={20} /> : (
        <>
          <View style={{ marginTop: 30, marginLeft: -SIDE, width: A4.width, marginBottom: 14 }}><Picture art={wholeRuler(outlineOf(content), A4.width + 1, SIDE)} family="Plex" /></View>
          <Fields line={{ borderBottomWidth: 1.2, borderColor: INK }} name={{ fontSize: 9.6, lineHeight: 1.25, marginBottom: 4, color: GREY }} height={31} />
          <View style={{ marginTop: 13 }}><Lines of={content.instructions} size={10.8 * c.k} leading={1.43} /></View>
          <Gap size={26} />
        </>
      )}
    </>
  );
}

export const ruler = pageDesign({
  font: "Plex", size: 10.8, leading: 1.42, ink: INK, left: SIDE, right: SIDE, top: 44, bottom: 62,
  rule: { color: LINE, weight: 0.8 },
  box: <View style={{ width: 13, height: 13, borderWidth: 1.2, borderColor: INK, marginRight: 10 }} />,
  foot: { bottom: 29, look: { fontSize: 9, color: GREY }, strong: { ...bold, color: INK } },
  source: { ...bold, fontSize: 14.6 },
  look,
  opening,
});
