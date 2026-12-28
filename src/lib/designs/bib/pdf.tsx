import { Fragment } from "react";
import { Page, View } from "@react-pdf/renderer";
import { Text } from "@/lib/export/text";
import { bulk, A4, Crest, EndMark, Flow, Gap, Hold, Listings, QuestionFlow, Ruled, SchemeFlow, Tables, clip, face, fit, markWord, passages, plainLabel, printQuestion, shortPart, splitCredit, type Design, type DesignContext, type PrintPart, type PrintQuestion, heldLines } from "../kit";

const INK = "#121212";
const LIME = "#CBE600";
const TRACK = "#D9DBD0";
const GREY = "#5A5D52";
const LINE = "#8C8F84";
const SIDE = 38;
const WIDTH = A4.width - SIDE * 2;
const LABEL = 28;
const MARKS = 36;

const bold = { fontWeight: "bold" as const };
const heavy = { fontFamily: face("SairaBlack") };

const table = (k: number) => ({
  outer: { marginTop: 8, marginBottom: 12 },
  caption: { ...bold, fontSize: 11 * k, marginBottom: 5 },
  headRow: { backgroundColor: LIME },
  headCell: { ...bold, fontSize: 9.6 * k, lineHeight: 1.2, paddingVertical: 5, paddingHorizontal: 7 },
  row: { borderBottomWidth: 0.8, borderColor: INK },
  cell: { fontSize: 10.4 * k, lineHeight: 1.2, paddingVertical: 5, paddingHorizontal: 7 },
});

function Code({ of, k }: { of: Parameters<typeof Listings>[0]["of"]; k: number }) {
  return <Listings of={of} size={8.4 * k} title={{ ...bold, fontSize: 11 * k, marginBottom: 4 }} frame={{ backgroundColor: "#F1F2EA", paddingVertical: 7 }} gutter={{ color: GREY }} />;
}

function Pins({ inset, size, fill = "#FFFFFF" }: { inset: number; size: number; fill?: string }) {
  const hole = { position: "absolute" as const, width: size, height: size, borderRadius: size / 2, backgroundColor: fill, borderWidth: 0.8, borderColor: INK };
  return (
    <>
      <View style={{ ...hole, left: inset, top: inset }} />
      <View style={{ ...hole, right: inset, top: inset }} />
      <View style={{ ...hole, left: inset, bottom: inset }} />
      <View style={{ ...hole, right: inset, bottom: inset }} />
    </>
  );
}

function Foot({ label, end }: { label: string; end?: boolean }) {
  return (
    <>
      <Text fixed style={{ position: "absolute", left: SIDE, bottom: 26, fontSize: 9, color: GREY }}>{clip(label, 66)}</Text>
      <Text fixed style={{ position: "absolute", right: SIDE, width: 40, bottom: 26, textAlign: "right", fontSize: 11, ...bold }} render={({ pageNumber }) => `${pageNumber}`} />
      {end ? <EndMark style={{ left: SIDE, width: WIDTH, bottom: 39, fontSize: 9, ...bold }} /> : null}
    </>
  );
}

function RaceBib({ c }: { c: DesignContext }) {
  const { content } = c;
  return (
    <View style={{ borderWidth: 2.4, borderColor: INK, borderRadius: 16, marginBottom: 22 }}>
      <View style={{ backgroundColor: LIME, borderTopLeftRadius: 13.6, borderTopRightRadius: 13.6, paddingHorizontal: 44, paddingTop: 11, paddingBottom: 17, alignItems: "center" }}>
        <Text style={{ ...heavy, textAlign: "center", fontSize: fit(content.title, [[22, 37], [44, 28], [80, 21]], 17), lineHeight: 1.08 }}>{content.title}</Text>
      </View>
      <View style={{ height: 176, flexDirection: "row", alignItems: "center", justifyContent: "center" }}>
        <Text style={{ ...heavy, fontSize: 176, lineHeight: 1, letterSpacing: -4, marginTop: -78 }}>{content.totalMarks}</Text>
        <View style={{ marginLeft: 20, marginTop: 40 }}>
          <Text style={{ ...bold, fontSize: 23, lineHeight: 1.1 }}>{markWord(content.totalMarks)}</Text>
          <Text style={{ fontSize: 23, lineHeight: 1.1 }}>{`in ${content.minutes} minutes`}</Text>
        </View>
        {c.crest ? <View style={{ position: "absolute", right: 40, top: 14 }}><Crest src={c.crest} size={44} /></View> : null}
      </View>
      <View style={{ backgroundColor: INK, borderBottomLeftRadius: 13.6, borderBottomRightRadius: 13.6, paddingHorizontal: 44, paddingTop: 11, paddingBottom: 13, alignItems: "center" }}>
        <Text style={{ textAlign: "center", color: "#FFFFFF", ...bold, fontSize: 14, lineHeight: 1.25 }}>{c.subject}</Text>
        <Text style={{ textAlign: "center", color: "#FFFFFF", fontSize: 10.4, lineHeight: 1.3 }}>{content.unitLabel}</Text>
        {c.school ? <Text style={{ textAlign: "center", color: LIME, fontSize: 10.4, lineHeight: 1.3, ...bold }}>{c.school}</Text> : null}
      </View>
      <Pins inset={14} size={12} />
    </View>
  );
}

function Opening({ c }: { c: DesignContext }) {
  return (
    <>
      <RaceBib c={c} />
      <View style={{ flexDirection: "row", marginBottom: 14 }}>
        {[["Name", 2.4], ["Class", 1], ["Date", 1]].map(([name, flex], i) => (
          <View key={name} style={{ flex: flex as number, marginLeft: i ? 10 : 0, borderWidth: 1.2, borderColor: INK, borderRadius: 6, height: 40, paddingHorizontal: 8, paddingTop: 4 }}>
            <Text style={{ fontSize: 9.4, lineHeight: 1.2, ...bold }}>{name}</Text>
          </View>
        ))}
      </View>
      {c.content.instructions.map((t, i) => <Text key={i} style={{ fontSize: 11 * c.k, lineHeight: 1.4 }}>{t}</Text>)}
      <Gap size={26} />
    </>
  );
}

function SchemeHead({ c }: { c: DesignContext }) {
  return (
    <View style={{ backgroundColor: LIME, borderWidth: 2, borderColor: INK, borderRadius: 12, paddingHorizontal: 34, paddingTop: 13, paddingBottom: 14, marginBottom: 20 }}>
      <Text style={{ ...bold, fontSize: 11.4, lineHeight: 1.25 }}>{`${c.subject} mark scheme`}</Text>
      <Text style={{ ...heavy, fontSize: fit(c.content.title, [[30, 29], [60, 22]], 17), lineHeight: 1.2, marginTop: 1, marginBottom: 6 }}>{c.content.title}</Text>
      <Text style={{ fontSize: 10.4, lineHeight: 1.3 }}>{c.content.unitLabel}</Text>
      <Text style={{ ...bold, fontSize: 10.4, lineHeight: 1.3 }}>{`${c.content.totalMarks} ${markWord(c.content.totalMarks)} in ${c.content.minutes} minutes`}</Text>
      <Pins inset={9} size={9} />
    </View>
  );
}

function Sources({ c }: { c: DesignContext }) {
  return c.content.caseStudies.map((cs, i) => (
    <Fragment key={i}>
      <View>
        <Text style={{ ...heavy, fontSize: 18 * c.k, lineHeight: 1.15, marginBottom: 6 }} minPresenceAhead={80}>{cs.title}</Text>
        {cs.body.flatMap(passages).map((p, j) => <Text key={j} style={{ marginBottom: 6 }}>{p}</Text>)}
        <Tables of={cs} look={table(c.k)} columns={c.large ? 4 : 6} />
      </View>
      <Gap size={18} />
    </Fragment>
  ));
}

type Leg = { number: number; topic: string; marks: number; from: number; total: number };

function legs(c: DesignContext) {
  let from = 0;
  return new Map(c.content.questions.map(printQuestion).map((q) => {
    const leg: Leg = { number: q.number, topic: q.topic, marks: q.marks, from, total: c.content.totalMarks || 1 };
    from += q.marks;
    return [q.number, leg] as const;
  }));
}

function Head({ leg, k }: { leg: Leg; k: number }) {
  const at = (marks: number) => `${Math.min(100, (marks / leg.total) * 100)}%`;
  const last = leg.from + leg.marks;
  return (
    <View style={{ flexDirection: "row", marginBottom: 10 }}>
      <View style={{ width: 62, height: 46, backgroundColor: LIME, borderWidth: 1.6, borderColor: INK, borderRadius: 7, alignItems: "center", justifyContent: "center", marginRight: 13 }}>
        <Text style={{ ...heavy, fontSize: 29, lineHeight: 1, marginTop: -13 }}>{leg.number}</Text>
        <Pins inset={3.6} size={5} />
      </View>
      <View style={{ flex: 1 }}>
        <View style={{ flexDirection: "row", alignItems: "flex-end" }}>
          <Text style={{ flex: 1, ...heavy, fontSize: 15.4 * k, lineHeight: 1.15 }}>{leg.topic}</Text>
          <Text style={{ width: 66 * k, textAlign: "right", ...bold, fontSize: 11 * k, lineHeight: 1.3 }}>{`${leg.marks} ${markWord(leg.marks)}`}</Text>
        </View>
        <View style={{ height: 7, backgroundColor: TRACK, marginTop: 5 }}>
          <View style={{ position: "absolute", top: 0, left: 0, height: 7, width: at(leg.from), backgroundColor: LINE }} />
          <View style={{ position: "absolute", top: 0, left: at(leg.from), height: 7, width: at(leg.marks), backgroundColor: INK }} />
        </View>
        <Text style={{ fontSize: 8.8, lineHeight: 1.3, color: GREY, marginTop: 2 }}>{`Takes you to ${last} of ${leg.total} marks`}</Text>
      </View>
    </View>
  );
}

function Lead({ q, leg, c }: { q: PrintQuestion; leg: Leg; c: DesignContext }) {
  return (
    <View>
      <Head leg={leg} k={c.k} />
      {q.stem ? <Text style={{ marginBottom: 7 }}>{q.stem}</Text> : null}
      <Tables of={q.source} look={table(c.k)} columns={c.large ? 4 : 6} />
      <Code of={q.source.listings} k={c.k} />
    </View>
  );
}

const HELD = 3;

function Part({ p, k }: { p: PrintPart; k: number }) {
  return (
    <Hold when={shortPart(p)}>
      <View style={{ flexDirection: "row" }}>
        <Text style={{ width: LABEL, ...bold, fontSize: 13 * k, lineHeight: 1.18 }}>{plainLabel(p.label)}</Text>
        <View style={{ flex: 1 }}>
          <Text>{p.ask}</Text>
          {p.options.map((o) => (
            <View key={o.letter} style={{ flexDirection: "row", alignItems: "center", marginTop: 6 }}>
              <View style={{ width: 24, height: 17, borderWidth: 1.3, borderColor: INK, borderRadius: 4, marginRight: 9 }} />
              <Text style={{ width: 18 * k, ...bold }}>{o.letter}</Text>
              <Text style={{ flex: 1 }}>{o.text}</Text>
            </View>
          ))}
        </View>
        <Text style={{ width: MARKS * k, textAlign: "right", ...heavy, fontSize: 14 * k, lineHeight: 1.12 }}>{p.marks}</Text>
      </View>
      <Ruled n={heldLines(p.lines, HELD)} height={24.5 * k} color={LINE} weight={0.8} style={{ marginLeft: LABEL }} />
    </Hold>
  );
}

function Tail({ p, k }: { p: PrintPart; k: number }) {
  return p.lines > heldLines(p.lines, HELD) ? <Ruled n={p.lines - heldLines(p.lines, HELD)} height={24.5 * k} color={LINE} weight={0.8} style={{ marginLeft: LABEL }} /> : null;
}

function Scheme({ c }: { c: DesignContext }) {
  const k = c.k;
  const small = { fontSize: 10.4 * k, lineHeight: 1.35 };
  const all = legs(c);
  return (
    <SchemeFlow
      c={c}
      entry={({ q, m, text, label, first }) => (
        <View style={{ marginBottom: 12, paddingTop: first ? 8 : 0 }}>
          {first ? <Head leg={all.get(q.number)!} k={k} /> : null}
          <View style={{ flexDirection: "row", marginBottom: 5 }}>
            <Text style={{ width: LABEL, ...bold, fontSize: 13 * k, lineHeight: 1.08 }}>{label}</Text>
            <Text style={{ flex: 1, ...small, ...bold }}>{text}</Text>
            <Text style={{ width: MARKS * k, textAlign: "right", ...heavy, fontSize: 14 * k, lineHeight: 1 }}>{m.marks}</Text>
          </View>
          <View style={{ marginLeft: LABEL }}>
            {(m.levels ?? []).map((l) => (
              <View key={l.level} wrap={bulk(l.descriptor) > 1000} style={{ flexDirection: "row", alignItems: "flex-start", borderTopWidth: 0.8, borderColor: INK, paddingVertical: 5 }}>
                <View style={{ backgroundColor: LIME, borderRadius: 4, paddingHorizontal: 6, width: 52 * k, marginRight: 10 }}><Text style={{ ...small, ...bold, textAlign: "center" }}>{l.marks}</Text></View>
                <Text style={{ flex: 1, ...small }}><Text style={bold}>{`${l.level}. `}</Text>{l.descriptor}</Text>
              </View>
            ))}
            {m.guidance.map((g, i) => {
              const line = splitCredit(g);
              return (
                <View key={i} style={{ flexDirection: "row", marginBottom: 2.5 }}>
                  <Text style={{ flex: 1, ...small, ...(line.denied ? bold : {}) }}>{line.text}</Text>
                  <Text style={{ width: 30, textAlign: "right", ...small, ...bold }}>{line.marks ?? ""}</Text>
                </View>
              );
            })}
            <Code of={m.listings} k={k} />
          </View>
        </View>
      )}
      model={(_, text) => (
        <View style={{ marginLeft: LABEL, marginBottom: 18, borderWidth: 1.6, borderColor: INK, borderRadius: 9, paddingHorizontal: 13, paddingTop: 10, paddingBottom: 6 }}>
          <Text style={{ ...small, ...bold, marginBottom: 3 }} minPresenceAhead={40}>Model answer</Text>
          {text.map((p, i) => <Text key={i} style={{ ...small, marginBottom: 5 }}>{p}</Text>)}
        </View>
      )}
    />
  );
}

const page = (k: number) => ({ fontFamily: face("Saira"), fontSize: 11 * k, color: INK, paddingHorizontal: SIDE, paddingTop: 38, paddingBottom: 58 });

export const bib: Design = {
  paper: (c) => {
    const all = legs(c);
    return (
      <Page size="A4" style={page(c.k)}>
        <Foot label={c.content.title} end />
        <Flow size={11 * c.k} lineHeight={1.4}>
          <Opening c={c} />
          <Sources c={c} />
          <QuestionFlow c={c} space={16} after={12} lead={(q) => <Lead q={q} leg={all.get(q.number)!} c={c} />} part={(p) => <Part p={p} k={c.k} />} tail={(p) => <Tail p={p} k={c.k} />} />
        </Flow>
      </Page>
    );
  },
  scheme: (c) => (
    <Page size="A4" style={page(c.k)}>
      <Foot label={`Mark scheme: ${c.content.title}`} />
      <Flow size={11 * c.k} lineHeight={1.4}>
        <SchemeHead c={c} />
        <Scheme c={c} />
      </Flow>
    </Page>
  ),
};
