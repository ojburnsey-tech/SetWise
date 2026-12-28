import { Fragment } from "react";
import { Page, View } from "@react-pdf/renderer";
import { Text } from "@/lib/export/text";
import { bulk, A4, Gap, Crest, EndMark, Flow, Hold, Listings, QuestionFlow, Ruled, SchemeFlow, Tables, clip, face, fit, markWord, passages, plainLabel, shortPart, splitCredit, type Design, type DesignContext, type PrintPart, type PrintQuestion, heldLines } from "../kit";

const INK = "#1B1719";
const WINE = "#7B1E3A";
const GREY = "#6E676A";
const LINE = "#8E878A";
const LEFT = 36;
const MARGIN = 142;
const RIGHT = 44;
const MAIN = A4.width - LEFT - MARGIN - RIGHT;

const black = { fontFamily: face("SchibstedBlack") };

const table = (k: number) => ({
  outer: { marginTop: 10, marginBottom: 12 },
  caption: { fontWeight: "bold" as const, fontSize: 10.4 * k, marginBottom: 6 },
  headCell: { color: WINE, fontWeight: "bold" as const, fontSize: 9.4 * k, lineHeight: 1.25, paddingBottom: 5, paddingRight: 8 },
  row: { borderTopWidth: 0.6, borderColor: LINE },
  cell: { fontSize: 10.4 * k, lineHeight: 1.3, paddingVertical: 5.4, paddingRight: 8 },
});

function Code({ of, k }: { of: Parameters<typeof Listings>[0]["of"]; k: number }) {
  return <Listings of={of} size={8.2 * k} title={{ fontWeight: "bold", fontSize: 10.4 * k, marginBottom: 5 }} frame={{ backgroundColor: "#F4F1F2", paddingVertical: 8 }} gutter={{ color: WINE }} />;
}

function Figure({ n, style }: { n: number; style?: object }) {
  return <Text style={{ ...black, fontSize: n > 9 ? 62 : 86, lineHeight: 0.86, letterSpacing: n > 9 ? -3 : 0, color: WINE, marginTop: n > 9 ? -13 : -20, ...style }}>{n}</Text>;
}

function Foot({ label, end }: { label: string; end?: boolean }) {
  return (
    <>
      <Text fixed style={{ position: "absolute", left: LEFT, bottom: 28, fontSize: 9, fontWeight: "bold", color: WINE }} render={({ pageNumber }) => `${pageNumber}`} />
      <Text fixed style={{ position: "absolute", left: LEFT + MARGIN, bottom: 28, fontSize: 9, color: GREY }}>{clip(label, 62)}</Text>
      {end ? <EndMark style={{ right: RIGHT, width: 110, bottom: 28, fontSize: 9, textAlign: "right", color: GREY }} /> : null}
    </>
  );
}

function Opening({ c, scheme }: { c: DesignContext; scheme?: boolean }) {
  const { content } = c;
  return (
    <View style={{ flexDirection: "row", marginBottom: scheme ? 34 : 44 }}>
      <View style={{ width: MARGIN, paddingTop: 2 }}>
        {[[content.totalMarks, markWord(content.totalMarks)], [content.minutes, "minutes"]].map(([value, unit]) => (
          <View key={unit} style={{ marginBottom: 11 }}>
            <Text style={{ ...black, fontSize: 27, lineHeight: 1.12 }}>{value}</Text>
            <Text style={{ fontSize: 10, lineHeight: 1.3, color: GREY }}>{unit}</Text>
          </View>
        ))}
        {c.crest ? <View style={{ marginTop: 4, alignItems: "flex-start" }}><Crest src={c.crest} size={44} /></View> : null}
      </View>
      <View style={{ width: MAIN }}>
        <Text style={{ fontSize: 11.4, lineHeight: 1.3, color: WINE, fontWeight: "bold" }}>{scheme ? `${c.subject} mark scheme` : c.subject}</Text>
        <Text style={{ ...black, fontSize: fit(content.title, [[24, 42], [48, 34], [80, 26]], 20), lineHeight: 1.04, marginTop: 5, marginBottom: 9, letterSpacing: -0.4 }}>{content.title}</Text>
        <Text style={{ fontSize: 10.6, lineHeight: 1.4 }}>{content.unitLabel}</Text>
        {c.school ? <Text style={{ fontSize: 10.6, lineHeight: 1.4, fontWeight: "bold" }}>{c.school}</Text> : null}
        {scheme ? null : (
          <>
            <View style={{ flexDirection: "row", marginTop: 34 }}>
              {[["Name", 2.3], ["Class", 1], ["Date", 1]].map(([label, flex], i) => (
                <View key={label} style={{ flex: flex as number, marginLeft: i ? 14 : 0, borderTopWidth: 0.9, borderColor: INK, paddingTop: 4 }}>
                  <Text style={{ fontSize: 9, lineHeight: 1.2, color: GREY }}>{label}</Text>
                </View>
              ))}
            </View>
            <View style={{ marginTop: 20 }}>
              {content.instructions.map((t, i) => <Text key={i} style={{ fontSize: 11 * c.k, lineHeight: 1.45 }}>{t}</Text>)}
            </View>
          </>
        )}
      </View>
    </View>
  );
}

function Sources({ c }: { c: DesignContext }) {
  const k = c.k;
  return c.content.caseStudies.map((cs, i) => (
    <Fragment key={i}>
      <View style={{ marginLeft: MARGIN }}>
        <Text style={{ ...black, fontSize: 19 * k, lineHeight: 1.12, marginBottom: 9 }} minPresenceAhead={80}>{cs.title}</Text>
        {cs.body.flatMap(passages).map((p, j) => <Text key={j} style={{ marginTop: j ? 8 : 0 }}>{p}</Text>)}
        <Tables of={cs} look={table(k)} columns={c.large ? 3 : 5} room={58} />
      </View>
      <Gap size={30} />
    </Fragment>
  ));
}

function Lead({ q, c }: { q: PrintQuestion; c: DesignContext }) {
  if (!q.stem && !q.hasExtras) return null;
  return (
    <View style={{ minHeight: 76, marginBottom: 8 }}>
      <Figure n={q.number} style={{ position: "absolute", left: 0, top: 0 }} />
      <View style={{ marginLeft: MARGIN }}>
        {q.stem ? <Text>{q.stem}</Text> : null}
        <Tables of={q.source} look={table(c.k)} columns={c.large ? 3 : 5} room={58} />
        <Code of={q.source.listings} k={c.k} />
      </View>
    </View>
  );
}

const HELD = 3;

function Part({ p, q, first, k }: { p: PrintPart; q: PrintQuestion; first: boolean; k: number }) {
  const opens = first && !q.stem && !q.hasExtras;
  return (
    <Hold when={shortPart(p)} style={{ minHeight: opens ? 88 : undefined }}>
      {opens ? <Figure n={q.number} style={{ position: "absolute", left: 0, top: 0 }} /> : null}
      <View style={{ flexDirection: "row" }}>
        <View style={{ width: MARGIN, paddingRight: 16, alignItems: "flex-end" }}>
          {p.label ? <Text style={{ fontWeight: "bold", fontSize: 11.4 * k }}>{plainLabel(p.label)}</Text> : null}
          <Text style={{ fontSize: Math.min(9.6 * k, 12), lineHeight: 1.3, color: GREY }}>{`${p.marks} ${markWord(p.marks)}`}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text>{p.ask}</Text>
          {p.options.map((o) => (
            <View key={o.letter} style={{ flexDirection: "row", alignItems: "center", marginTop: 7 }}>
              <View style={{ width: 13, height: 13, borderRadius: 6.5, borderWidth: 1, borderColor: INK, marginRight: 10 }} />
              <Text style={{ width: 18 * k, fontWeight: "bold" }}>{o.letter}</Text>
              <Text style={{ flex: 1 }}>{o.text}</Text>
            </View>
          ))}
        </View>
      </View>
      <Ruled n={heldLines(p.lines, HELD)} height={25 * k} color={LINE} weight={0.75} style={{ marginLeft: MARGIN }} />
    </Hold>
  );
}

function Tail({ p, k }: { p: PrintPart; k: number }) {
  return p.lines > heldLines(p.lines, HELD) ? <Ruled n={p.lines - heldLines(p.lines, HELD)} height={25 * k} color={LINE} weight={0.75} style={{ marginLeft: MARGIN }} /> : null;
}

function Scheme({ c }: { c: DesignContext }) {
  const k = c.k;
  const small = { fontSize: 10.4 * k, lineHeight: 1.42 };
  return (
    <SchemeFlow
      c={c}
      entry={({ q, m, text, label, first }) => (
        <View style={{ minHeight: first ? 92 : undefined, marginBottom: 14, paddingTop: first ? 10 : 0 }}>
          {first ? <Figure n={q.number} style={{ position: "absolute", left: 0, top: 10 }} /> : null}
          <View style={{ flexDirection: "row", marginBottom: 5 }}>
            <View style={{ width: MARGIN, paddingRight: 16, alignItems: "flex-end" }}>
              {label ? <Text style={{ fontWeight: "bold", fontSize: 11.4 * k, lineHeight: 1.25 }}>{label}</Text> : null}
              <Text style={{ fontSize: Math.min(9.6 * k, 12), lineHeight: 1.3, color: GREY }}>{`${m.marks} ${markWord(m.marks)}`}</Text>
            </View>
            <Text style={{ flex: 1, ...small, fontWeight: "bold" }}>{text}</Text>
          </View>
          <View style={{ marginLeft: MARGIN }}>
            {(m.levels ?? []).map((l) => (
              <View key={l.level} wrap={bulk(l.descriptor) > 1000} style={{ borderTopWidth: 0.6, borderColor: LINE, paddingVertical: 5 }}>
                <Text style={{ ...small, fontWeight: "bold", color: WINE }}>{`${l.level}, ${l.marks} marks`}</Text>
                <Text style={small}>{l.descriptor}</Text>
              </View>
            ))}
            {m.guidance.map((g, i) => {
              const line = splitCredit(g);
              return (
                <View key={i} style={{ flexDirection: "row", marginBottom: 3 }}>
                  <Text style={{ flex: 1, ...small, color: line.denied ? WINE : INK }}>{line.text}</Text>
                  <Text style={{ width: 24, textAlign: "right", ...small, fontWeight: "bold" }}>{line.marks ?? ""}</Text>
                </View>
              );
            })}
            <Code of={m.listings} k={k} />
          </View>
        </View>
      )}
      model={(_, text) => (
        <View style={{ marginLeft: MARGIN, marginBottom: 20, backgroundColor: "#F4F1F2", paddingHorizontal: 13, paddingTop: 10, paddingBottom: 7 }}>
          <Text style={{ fontWeight: "bold", fontSize: 10.4 * k, marginBottom: 4 }} minPresenceAhead={40}>Model answer</Text>
          {text.map((p, i) => <Text key={i} style={{ ...small, marginBottom: 5 }}>{p}</Text>)}
        </View>
      )}
    />
  );
}

const page = (k: number) => ({ fontFamily: face("Schibsted"), fontSize: 11.2 * k, color: INK, paddingLeft: LEFT, paddingRight: RIGHT, paddingTop: 46, paddingBottom: 58 });

export const numeral: Design = {
  paper: (c) => (
    <Page size="A4" style={page(c.k)}>
      <Foot label={c.content.title} end />
      <Flow size={11.2 * c.k} lineHeight={1.45}>
        <Opening c={c} />
        <Sources c={c} />
        <QuestionFlow c={c} space={24} after={14} lead={(q) => <Lead q={q} c={c} />} part={(p, q, first) => <Part p={p} q={q} first={first} k={c.k} />} tail={(p) => <Tail p={p} k={c.k} />} />
      </Flow>
    </Page>
  ),
  scheme: (c) => (
    <Page size="A4" style={page(c.k)}>
      <Foot label={`Mark scheme: ${c.content.title}`} />
      <Flow size={11.2 * c.k} lineHeight={1.45}>
        <Opening c={c} scheme />
        <Scheme c={c} />
      </Flow>
    </Page>
  ),
};
