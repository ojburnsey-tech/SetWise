import "server-only";
import { Document, Page, View, renderToBuffer } from "@react-pdf/renderer";
import { Text } from "@/lib/export/text";
import type { PublicSample, SampleSide } from "@/lib/public-samples";
import { registerFonts } from "./pdf";

const ink = "#23439A";
const rule = "#9AA8BD";

export function samplePdf(sample: PublicSample, side: SampleSide) {
  registerFonts();
  const answers = side === "answers";
  const label = answers ? "Suggested answers" : "Pupil questions";
  return renderToBuffer(
    <Document title={sample.title + " · " + label} author="Setwise" language={sample.questionLanguage ?? "en-GB"}>
      <Page size="A4" style={{ fontFamily: ["Inter", "Symbols"], padding: 44, fontSize: 12, lineHeight: 1.45, color: "#15171C" }}>
        <View style={{ flexDirection: "row", justifyContent: "space-between", color: ink, fontWeight: "bold", borderBottom: "1.4pt solid " + ink, paddingBottom: 7 }}>
          <Text>Setwise</Text>
          <Text>{label}</Text>
        </View>
        <Text style={{ fontSize: 11, color: ink, fontWeight: "bold", marginTop: 19 }}>{sample.course}</Text>
        <Text style={{ fontSize: 22, lineHeight: 1.25, fontWeight: "bold", marginTop: 4 }}>{sample.title}</Text>
        <Text style={{ fontSize: 11, color: "#46546D", marginTop: 4 }}>{sample.unit}   ·   {sample.topic}</Text>
        <View style={{ marginTop: 18, padding: 14, backgroundColor: "#F1F4FB", borderLeft: "2pt solid " + ink }}>
          <Text>{sample.context}</Text>
        </View>
        {sample.questions.map(([prompt, answer], i) => (
          <View key={prompt} style={{ flexDirection: "row", marginTop: 24 }} wrap={false}>
            <Text style={{ width: 26, color: ink, fontWeight: "bold" }}>{i + 1}</Text>
            <View style={{ flex: 1 }}>
              <Text style={{ fontWeight: "bold" }}>{prompt}</Text>
              {answers ? <Text style={{ marginTop: 6 }}>{answer}</Text> :
                Array.from({ length: i === 0 ? 4 : 6 }, (_, line) =>
                  <View key={line} style={{ height: 25, borderBottom: "0.65pt solid " + rule }} />
                )}
            </View>
          </View>
        ))}
        {answers ? (
          <View wrap={false} style={{ marginTop: 26, paddingTop: 12, borderTop: "0.8pt solid " + rule }}>
            <Text style={{ color: ink, fontWeight: "bold", marginBottom: 4 }}>Follow up in class</Text>
            <Text>{sample.followUp}</Text>
          </View>
        ) : null}
        <Text style={{ position: "absolute", left: 44, bottom: 29, fontSize: 9, color: "#46546D" }}>
          Original Setwise practice   ·   Independent of CCEA   ·   {label}
        </Text>
      </Page>
    </Document>,
  );
}
