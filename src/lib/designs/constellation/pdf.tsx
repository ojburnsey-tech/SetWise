import { View } from "@react-pdf/renderer";
import { Text } from "@/lib/export/text";
import { A4, Crest, Gap, fit, outlineOf, type DesignContext } from "../kit";
import { Lines, pageDesign, subjectLine } from "../page-design";
import { Fields, Picture, spokenMarks, type Head, type PageLook } from "../page-parts";
import { GOLD, NIGHT, chart, sky } from "./art";

export const INK = "#171A33";
export const GREY = "#5C6188";
export const LINE = "#A3A8C9";
export const HAZE = "#EDEFFA";
const SIDE = 52;
const bold = { fontWeight: "bold" as const };

const Sighting = ({ q, c }: { q: Head; c: DesignContext }) => (
  <View wrap={false} style={{ flexDirection: "row", alignItems: "center", marginBottom: 11 }}>
    <Picture art={chart(outlineOf(c.content), q.number, 92, 42)} family="Spectral" />
    <Text style={{ ...bold, color: NIGHT, fontSize: 30, lineHeight: 1, marginLeft: 14, marginTop: -4 }}>{q.number}</Text>
    <View style={{ flex: 1, marginLeft: 13 }}>
      <Text style={{ ...bold, fontSize: 15 * c.k, lineHeight: 1.2 }}>{q.topic}</Text>
      <Text style={{ fontSize: 10 * c.k, lineHeight: 1.3, color: GREY }}>{spokenMarks(q.marks)}</Text>
    </View>
  </View>
);

function look(c: DesignContext): PageLook {
  const { k } = c;
  return {
    label: 24,
    marks: 56 * k,
    small: { fontSize: 10.4 * k, lineHeight: 1.42 },
    strong: bold,
    table: {
      outer: { marginTop: 7, marginBottom: 12 },
      caption: { ...bold, fontSize: 10.6 * k, marginBottom: 5 },
      frame: { borderBottomWidth: 1.6, borderColor: NIGHT },
      headRow: { borderTopWidth: 1.6, borderBottomWidth: 0.8, borderColor: NIGHT },
      headCell: { ...bold, color: NIGHT, fontSize: 9.8 * k, lineHeight: 1.25, paddingVertical: 5.6, paddingHorizontal: 8 },
      altRow: { backgroundColor: HAZE },
      cell: { fontSize: 10.4 * k, lineHeight: 1.25, paddingVertical: 4.8, paddingHorizontal: 8 },
    },
    code: { size: 8.4 * k, title: { ...bold, fontSize: 10.6 * k, marginBottom: 4 }, frame: { backgroundColor: HAZE, paddingVertical: 7 }, gutter: { color: GREY } },
    head: (q) => <Sighting q={q} c={c} />,
    name: (label) => <Text style={{ ...bold, fontSize: 11 * k, lineHeight: 1.34 }}>{label}</Text>,
    worth: (marks) => <Text style={{ ...bold, fontSize: 10.4 * k, lineHeight: 1.42 }}>{spokenMarks(marks)}</Text>,
    level: { borderTopWidth: 0.8, borderColor: LINE },
    denied: { color: "#A3283F" },
    model: { backgroundColor: HAZE, paddingHorizontal: 15, paddingTop: 10, paddingBottom: 6 },
  };
}

function opening(c: DesignContext, scheme: boolean) {
  const { content } = c;
  const tall = scheme ? 150 : 378;
  return (
    <>
      <View wrap={false} style={{ marginTop: -48, marginLeft: -SIDE, width: A4.width + 1, height: tall, marginBottom: scheme ? 24 : 14 }}>
        <View style={{ position: "absolute", left: 0, top: 0 }}><Picture art={sky(scheme ? { ...outlineOf(content), questions: [] } : outlineOf(content), A4.width + 1, tall, 190)} family="Spectral" /></View>
        <View style={{ flexDirection: "row", paddingTop: 36, paddingHorizontal: SIDE }}>
          <View style={{ flex: 1, paddingRight: 20 }}>
            <Text style={{ ...bold, color: GOLD, fontSize: 11.6, lineHeight: 1.3 }}>{subjectLine(c, scheme)}</Text>
            <Text style={{ ...bold, color: "#FFFFFF", fontSize: fit(content.title, [[24, 35], [48, 28]], 21), lineHeight: 1.12, marginTop: 3, marginBottom: 6 }}>{content.title}</Text>
            <Text style={{ color: "#FFFFFF", fontSize: 10.6, lineHeight: 1.4 }}>{[content.unitLabel, c.school].filter(Boolean).join("\n")}</Text>
          </View>
          <View style={{ alignItems: "flex-end" }}>
            <Text style={{ ...bold, color: "#FFFFFF", fontSize: 12.6, lineHeight: 1.4, textAlign: "right" }}>{`${spokenMarks(content.totalMarks)}\n${content.minutes} minutes`}</Text>
            {c.crest ? <View style={{ marginTop: 6, backgroundColor: "#FFFFFF", padding: 3 }}><Crest src={c.crest} size={36} /></View> : null}
          </View>
        </View>
      </View>
      {scheme ? null : (
        <>
          <Fields line={{ borderBottomWidth: 1, borderColor: INK }} name={{ fontSize: 9.6, lineHeight: 1.25, marginBottom: 4, color: GREY }} height={30} />
          <View style={{ marginTop: 12 }}><Lines of={content.instructions} size={11 * c.k} leading={1.44} /></View>
          <Gap size={24} />
        </>
      )}
    </>
  );
}

export const constellation = pageDesign({
  font: "Spectral", size: 11, leading: 1.44, ink: INK, left: SIDE, right: SIDE, top: 48, bottom: 62,
  rule: { color: LINE, weight: 0.8 },
  box: <View style={{ width: 13, height: 13, borderRadius: 6.5, borderWidth: 1.1, borderColor: INK, marginRight: 10 }} />,
  foot: { bottom: 29, look: { fontSize: 9.2, color: GREY }, total: false, strong: { ...bold, color: NIGHT } },
  source: { ...bold, fontSize: 15 },
  look,
  opening,
});
