import { Fragment } from "react";
import { Page, View } from "@react-pdf/renderer";
import { Text } from "@/lib/export/text";
import { bulk, A4, Gap, Crest, EndMark, Flow, Hold, Listings, QuestionFlow, Ruled, SchemeFlow, Tables, clip, face, fit, markWord, passages, plainLabel, shortPart, splitCredit, topicShares, type Design, type DesignContext, type PrintPart, type PrintQuestion, heldLines } from "../kit";

const INK = "#000000";
const LINE = "#8A8A8A";
const SIDE = 40;
const WIDTH = A4.width - SIDE * 2;
const PANEL = 292;
const LABEL = 38;

const black = { fontFamily: face("ArchivoBlack") };

function Bar({ height }: { height: number }) {
  return <View style={{ height, backgroundColor: INK }} />;
}

const table = (k: number) => ({
  outer: { marginTop: 8, marginBottom: 12, borderWidth: 1.6, borderColor: INK, paddingHorizontal: 7, paddingBottom: 3 },
  caption: { ...black, fontSize: 12.5 * k, lineHeight: 1.2, paddingTop: 5, paddingBottom: 3 },
  frame: { borderTopWidth: 5, borderColor: INK },
  headCell: { fontWeight: "bold" as const, fontSize: 9 * k, lineHeight: 1.25, paddingVertical: 4, paddingRight: 6 },
  row: { borderTopWidth: 0.7, borderColor: INK },
  cell: { fontSize: 10 * k, lineHeight: 1.25, paddingVertical: 4, paddingRight: 6 },
  firstCell: { fontWeight: "bold" as const },
});

function Code({ of, k }: { of: Parameters<typeof Listings>[0]["of"]; k: number }) {
  return <Listings of={of} size={8.6 * k} title={{ ...black, fontSize: 11 * k, marginBottom: 4 }} frame={{ borderTopWidth: 5, borderBottomWidth: 1.6, borderColor: INK, paddingVertical: 6 }} gutter={{ color: "#555555" }} />;
}

function Foot({ label, end }: { label: string; end?: boolean }) {
  return (
    <>
      <View fixed style={{ position: "absolute", left: SIDE, right: SIDE, bottom: 24, flexDirection: "row", justifyContent: "space-between" }}>
        <Text style={{ fontSize: 8.8 }}>{clip(label, 74)}</Text>
        <Text style={{ fontSize: 8.8, fontWeight: "bold" }} render={({ pageNumber, totalPages }) => `${pageNumber} of ${totalPages}`} />
      </View>
      {end ? <EndMark style={{ left: SIDE, width: WIDTH, bottom: 40, fontSize: 8.8, fontWeight: "bold" }} /> : null}
    </>
  );
}

function Facts({ c }: { c: DesignContext }) {
  const { content } = c;
  const shares = topicShares(content);
  const shown = shares.slice(0, 9);
  const rest = shares.slice(9);
  const rows = rest.length ? [...shown, { topic: `${rest.length} more ${rest.length === 1 ? "topic" : "topics"}`, marks: rest.reduce((a, r) => a + r.marks, 0), share: rest.reduce((a, r) => a + r.share, 0) }] : shown;
  return (
    <View style={{ width: PANEL, borderWidth: 1.8, borderColor: INK, paddingHorizontal: 8, paddingTop: 5, paddingBottom: 6 }}>
      <Text style={{ ...black, fontSize: fit(content.title, [[16, 34], [36, 27], [70, 21]], 16.5), lineHeight: 1.04, paddingBottom: 6 }}>{content.title}</Text>
      <View style={{ borderTopWidth: 0.7, borderColor: INK, paddingTop: 4, paddingBottom: 5 }}>
        <Text style={{ fontSize: 10.4, lineHeight: 1.3, fontWeight: "bold" }}>{c.subject}</Text>
        <Text style={{ fontSize: 9.6, lineHeight: 1.3 }}>{content.unitLabel}</Text>
      </View>
      <Bar height={9} />
      <View style={{ flexDirection: "row", justifyContent: "space-between", paddingVertical: 4 }}>
        <Text style={{ fontWeight: "bold", fontSize: 11, lineHeight: 1.2 }}>Time</Text>
        <Text style={{ fontWeight: "bold", fontSize: 11, lineHeight: 1.2 }}>{`${content.minutes} minutes`}</Text>
      </View>
      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end", borderTopWidth: 0.7, borderColor: INK, paddingTop: 3, paddingBottom: 4 }}>
        <Text style={{ ...black, fontSize: 23, lineHeight: 1.1 }}>Marks</Text>
        <Text style={{ ...black, fontSize: 34, lineHeight: 1 }}>{content.totalMarks}</Text>
      </View>
      <Bar height={5} />
      <Text style={{ fontWeight: "bold", fontSize: 8.8, lineHeight: 1.2, textAlign: "right", paddingVertical: 3 }}>% of paper</Text>
      {rows.map((r) => (
        <View key={r.topic} style={{ flexDirection: "row", borderTopWidth: 0.7, borderColor: INK, paddingVertical: 3.4 }}>
          <Text style={{ flex: 1, fontSize: 9.8, lineHeight: 1.25, paddingRight: 8 }}><Text style={{ fontWeight: "bold" }}>{r.topic}</Text>{`  ${r.marks} ${markWord(r.marks)}`}</Text>
          <Text style={{ fontWeight: "bold", fontSize: 9.8, lineHeight: 1.25 }}>{`${r.share}%`}</Text>
        </View>
      ))}
      <Bar height={9} />
      <Text style={{ fontSize: 8.6, lineHeight: 1.35, paddingTop: 4 }}>Percentages are rounded, so they may not add up to 100.</Text>
    </View>
  );
}

function Opening({ c }: { c: DesignContext }) {
  return (
    <View style={{ flexDirection: "row", marginBottom: 20 }}>
      <Facts c={c} />
      <View style={{ flex: 1, marginLeft: 22 }}>
        {c.crest || c.school ? (
          <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 12 }}>
            {c.crest ? <View style={{ marginRight: 9 }}><Crest src={c.crest} size={38} /></View> : null}
            <Text style={{ flex: 1, fontWeight: "bold", fontSize: 10.4, lineHeight: 1.25 }}>{c.school ?? ""}</Text>
          </View>
        ) : null}
        {["Name", "Class", "Date"].map((label) => (
          <View key={label} style={{ borderBottomWidth: 1.2, borderColor: INK, height: 38, paddingTop: 5 }}>
            <Text style={{ fontWeight: "bold", fontSize: 9.4, lineHeight: 1.2 }}>{label}</Text>
          </View>
        ))}
        <View style={{ marginTop: 15 }}>
          {c.content.instructions.map((t, i) => <Text key={i} style={{ fontSize: 10.6 * Math.min(c.k, 1.25), lineHeight: 1.42, marginBottom: 4 }}>{t}</Text>)}
        </View>
      </View>
    </View>
  );
}

function SchemeHead({ c }: { c: DesignContext }) {
  return (
    <View style={{ marginBottom: 16 }}>
      <Text style={{ ...black, fontSize: fit(c.content.title, [[36, 28], [70, 22]], 17), lineHeight: 1.08, paddingBottom: 6 }}>{c.content.title}</Text>
      <View style={{ flexDirection: "row", justifyContent: "space-between", borderTopWidth: 0.7, borderColor: INK, paddingVertical: 5 }}>
        <Text style={{ flex: 1, fontWeight: "bold", fontSize: 10.4, lineHeight: 1.3 }}>{`${c.subject} mark scheme`}</Text>
        <Text style={{ fontWeight: "bold", fontSize: 10.4, lineHeight: 1.3 }}>{`${c.content.totalMarks} ${markWord(c.content.totalMarks)}, ${c.content.minutes} minutes`}</Text>
      </View>
      <Text style={{ fontSize: 10, lineHeight: 1.3 }}>{c.content.unitLabel}</Text>
    </View>
  );
}

function Sources({ c }: { c: DesignContext }) {
  return c.content.caseStudies.map((cs, i) => (
    <Fragment key={i}>
      <View>
        <View style={{ borderTopWidth: 9, borderColor: INK, paddingTop: 7, marginBottom: 6 }} minPresenceAhead={80}>
          <Text style={{ ...black, fontSize: 17 * c.k, lineHeight: 1.15 }}>{cs.title}</Text>
        </View>
        {cs.body.flatMap(passages).map((p, j) => <Text key={j} style={{ marginTop: j ? 7 : 0 }}>{p}</Text>)}
        <Tables of={cs} look={table(c.k)} columns={c.large ? 4 : 6} />
      </View>
      <Gap size={16} />
    </Fragment>
  ));
}

const HELD = 3;

function Head({ q, k }: { q: { number: number; topic: string; marks: number }; k: number }) {
  return (
    <>
      <Bar height={9} />
      <View style={{ flexDirection: "row", alignItems: "flex-end", paddingTop: 5, paddingBottom: 6 }}>
        <Text style={{ ...black, width: LABEL, fontSize: 21 * Math.min(k, 1.2), lineHeight: 1.05 }}>{q.number}</Text>
        <Text style={{ flex: 1, ...black, fontSize: 13 * k, lineHeight: 1.2 }}>{q.topic}</Text>
        <Text style={{ fontWeight: "bold", fontSize: 11 * k, lineHeight: 1.3 }}>{`${q.marks} ${markWord(q.marks)}`}</Text>
      </View>
    </>
  );
}

function Lead({ q, c }: { q: PrintQuestion; c: DesignContext }) {
  return (
    <View>
      <Head q={q} k={c.k} />
      {q.stem || q.hasExtras ? (
        <View style={{ borderTopWidth: 0.7, borderColor: INK, paddingTop: 7, paddingBottom: 6 }}>
          {q.stem ? <Text>{q.stem}</Text> : null}
          <Tables of={q.source} look={table(c.k)} columns={c.large ? 4 : 6} />
          <Code of={q.source.listings} k={c.k} />
        </View>
      ) : null}
    </View>
  );
}

function Part({ p, k }: { p: PrintPart; k: number }) {
  return (
    <Hold when={shortPart(p)}>
      <View style={{ flexDirection: "row", borderTopWidth: 0.7, borderColor: INK, paddingTop: 7, paddingBottom: 0 }}>
        <Text style={{ width: LABEL, fontWeight: "bold", fontSize: 12 * k }}>{plainLabel(p.label)}</Text>
        <View style={{ flex: 1 }}>
          <Text>{p.ask}</Text>
          {p.options.map((o) => (
            <View key={o.letter} style={{ flexDirection: "row", alignItems: "center", marginTop: 6 }}>
              <View style={{ width: 13, height: 13, borderWidth: 1.6, borderColor: INK, marginRight: 9 }} />
              <Text style={{ width: 18 * k, fontWeight: "bold" }}>{o.letter}</Text>
              <Text style={{ flex: 1 }}>{o.text}</Text>
            </View>
          ))}
        </View>
        <Text style={{ width: 40 * k, textAlign: "right", fontWeight: "bold", fontSize: 12 * k }}>{p.marks}</Text>
      </View>
      <Ruled n={heldLines(p.lines, HELD)} height={24 * k} color={LINE} style={{ marginLeft: LABEL }} />
    </Hold>
  );
}

function Tail({ p, k }: { p: PrintPart; k: number }) {
  return p.lines > heldLines(p.lines, HELD) ? <Ruled n={p.lines - heldLines(p.lines, HELD)} height={24 * k} color={LINE} style={{ marginLeft: LABEL }} /> : null;
}

function Scheme({ c }: { c: DesignContext }) {
  const k = c.k;
  const small = { fontSize: 10.2 * k, lineHeight: 1.38 };
  const row = { flexDirection: "row" as const, borderTopWidth: 0.7, borderColor: INK, paddingVertical: 4 };
  return (
    <SchemeFlow
      c={c}
      room={150}
      entry={({ q, m, text, label, first }) => (
        <View style={{ marginBottom: 6 }}>
          {first ? <Head q={{ number: q.number, topic: q.topic, marks: q.parts.reduce((a, p) => a + p.marks, 0) }} k={k} /> : null}
          <View style={{ ...row, borderTopWidth: first ? 0.7 : 4, paddingVertical: 6 }}>
            <Text style={{ width: LABEL, fontWeight: "bold", fontSize: 12 * k, lineHeight: 1.2 }}>{label}</Text>
            <Text style={{ flex: 1, fontWeight: "bold", ...small }}>{text}</Text>
            <Text style={{ width: 44 * k, textAlign: "right", ...black, fontSize: 13 * k, lineHeight: 1.1 }}>{m.marks}</Text>
          </View>
          {(m.levels ?? []).map((l) => (
            <View key={l.level} wrap={bulk(l.descriptor) > 1000} style={{ ...row, marginLeft: LABEL }}>
              <Text style={{ width: 58 * k, fontWeight: "bold", ...small }}>{l.level}</Text>
              <Text style={{ flex: 1, ...small }}>{l.descriptor}</Text>
              <Text style={{ width: 44 * k, textAlign: "right", fontWeight: "bold", ...small }}>{l.marks}</Text>
            </View>
          ))}
          {m.guidance.map((g, i) => {
            const line = splitCredit(g);
            return (
              <View key={i} wrap={bulk(g) > 1000} style={{ ...row, marginLeft: LABEL }}>
                <Text style={{ flex: 1, ...small, fontWeight: line.denied ? "bold" : "normal" }}>{line.text}</Text>
                <Text style={{ width: 44 * k, textAlign: "right", fontWeight: "bold", ...small }}>{line.marks ?? ""}</Text>
              </View>
            );
          })}
          <View style={{ marginLeft: LABEL }}><Code of={m.listings} k={k} /></View>
        </View>
      )}
      model={(q, text) => (
        <View style={{ borderWidth: 1.6, borderColor: INK, marginLeft: LABEL, paddingHorizontal: 9, paddingVertical: 7, marginBottom: 16 }}>
          <Text style={{ ...black, fontSize: 11 * k, marginBottom: 3 }} minPresenceAhead={40}>Model answer</Text>
          {text.map((p, i) => <Text key={i} style={{ ...small, marginBottom: 4 }}>{p}</Text>)}
        </View>
      )}
    />
  );
}

const page = (k: number) => ({ fontFamily: face("Archivo"), fontSize: 11 * k, color: INK, paddingHorizontal: SIDE, paddingTop: 38, paddingBottom: 54 });

export const label: Design = {
  paper: (c) => (
    <Page size="A4" style={page(c.k)}>
      <Foot label={c.content.title} end />
      <Flow size={11 * c.k} lineHeight={1.42}>
        <Opening c={c} />
        <Sources c={c} />
        <QuestionFlow c={c} space={14} room={240} after={8} lead={(q) => <Lead q={q} c={c} />} part={(p) => <Part p={p} k={c.k} />} tail={(p) => <Tail p={p} k={c.k} />} />
      </Flow>
    </Page>
  ),
  scheme: (c) => (
    <Page size="A4" style={page(c.k)}>
      <Foot label={`Mark scheme: ${c.content.title}`} />
      <Flow size={11 * c.k} lineHeight={1.42}>
        <SchemeHead c={c} />
        <Scheme c={c} />
      </Flow>
    </Page>
  ),
};
