import { Fragment } from "react";
import { Circle, Line, Page, Svg, View } from "@react-pdf/renderer";
import { Text } from "@/lib/export/text";
import { codeLines, listingTitle, type Listing } from "@/lib/papers/types";
import { bulk, A4, Gap, Crest, EndMark, Flow, Hold, QuestionFlow, SchemeFlow, Tables, clip, face, fit, markWord, passages, shortPart, splitCredit, type Design, type DesignContext, type PrintPart, type PrintQuestion, heldLines } from "../kit";

const INK = "#10241A";
const GREEN = "#0B6B3A";
const BAR = "#DDF0E4";
const EDGE = 31;
const SIDE = 46;
const WIDTH = A4.width - SIDE * 2;
const NUMBER = 40;

const mono = { fontFamily: face("SplineMono") };

function Paper({ c, label, end }: { c: DesignContext; label: string; end?: boolean }) {
  const holes = Array.from({ length: 20 }, (_, i) => 21 + i * 42.1);
  return (
    <>
      <View fixed style={{ position: "absolute", top: 0, left: 0 }}>
        <Svg width={A4.width} height={A4.height}>
          {[EDGE, A4.width - EDGE].map((x) => <Line key={x} x1={x} y1={0} x2={x} y2={A4.height} stroke={GREEN} strokeWidth={0.8} strokeDasharray="4 3" />)}
          {holes.flatMap((y) => [15.5, A4.width - 15.5].map((x) => <Circle key={`${x}-${y}`} cx={x} cy={y} r={5.6} fill="#FFFFFF" stroke={GREEN} strokeWidth={0.9} />))}
        </Svg>
      </View>
      <View fixed style={{ position: "absolute", left: SIDE, right: SIDE, bottom: 20, flexDirection: "row", justifyContent: "space-between" }}>
        <Text style={{ ...mono, fontSize: 8.4, color: GREEN }}>{clip(label, 58)}</Text>
        <Text style={{ ...mono, fontSize: 8.4, color: GREEN }} render={({ pageNumber, totalPages }) => `Page ${pageNumber} of ${totalPages}`} />
      </View>
      {end ? <EndMark style={{ left: SIDE, width: WIDTH, bottom: 36, fontSize: 8.4, textAlign: "center", ...mono }} >{`End of paper. ${c.content.totalMarks} ${markWord(c.content.totalMarks)} in total.`}</EndMark> : null}
    </>
  );
}

function Field({ name, value, on, bold }: { name: string; value?: string; on: boolean; bold?: boolean }) {
  return (
    <View style={{ flexDirection: "row", backgroundColor: on ? BAR : "#FFFFFF", paddingHorizontal: 9, minHeight: 23, alignItems: "center", paddingVertical: 4 }}>
      <Text style={{ ...mono, width: 78, fontSize: 9.6, lineHeight: 1.3, color: GREEN }}>{name}</Text>
      <Text style={{ ...mono, flex: 1, fontSize: 9.6, lineHeight: 1.3, fontWeight: bold ? "bold" : "normal" }}>{value ?? ""}</Text>
    </View>
  );
}

function Head({ c, scheme }: { c: DesignContext; scheme?: boolean }) {
  const { content } = c;
  const rows: [string, string?, boolean?][] = [
    ["Subject", scheme ? `${c.subject}, mark scheme` : c.subject],
    ["Unit", content.unitLabel],
    ["Marks", `${content.totalMarks}`, true],
    ["Time", `${content.minutes} minutes`, true],
    ...(c.school ? ([["School", c.school]] as [string, string][]) : []),
    ...(scheme ? [] : ([["Name"], ["Class"], ["Date"]] as [string][])),
  ];
  return (
    <View style={{ marginBottom: 18 }}>
      <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 14 }}>
        <Text style={{ ...mono, flex: 1, fontWeight: "bold", fontSize: fit(content.title, [[22, 34], [44, 27], [80, 21]], 17), lineHeight: 1.12 }}>{content.title}</Text>
        {c.crest ? <Crest src={c.crest} size={48} /> : null}
      </View>
      <View style={{ borderTopWidth: 1.6, borderBottomWidth: 1.6, borderColor: INK }}>
        {rows.map(([name, value, bold], i) => <Field key={name} name={name} value={value} on={i % 2 === 0} bold={bold} />)}
      </View>
      {scheme ? null : (
        <View style={{ marginTop: 11 }}>
          {content.instructions.map((t, i) => <Text key={i} style={{ fontSize: 10.4 * c.k, lineHeight: 1.45 }}>{t}</Text>)}
        </View>
      )}
    </View>
  );
}

function Code({ of, k, width = WIDTH }: { of?: Listing[]; k: number; width?: number }) {
  return (of ?? []).map((listing, n) => {
    const lines = codeLines(listing);
    const longest = Math.max(...lines.map((l) => l.length), 1);
    const size = Math.max(7 * k, Math.min(9.6 * k, (width - 46) / (longest * 0.603)));
    return (
      <View key={n} wrap={lines.length > 26} style={{ marginTop: 9, marginBottom: 12 }}>
        <Text style={{ ...mono, fontWeight: "bold", fontSize: 9.6 * k, marginBottom: 4 }} minPresenceAhead={50}>{listingTitle(listing)}</Text>
        <View style={{ borderTopWidth: 1.2, borderBottomWidth: 1.2, borderColor: INK }}>
          {lines.map((line, i) => (
            <View key={i} wrap={false} style={{ flexDirection: "row", backgroundColor: i % 2 ? "#FFFFFF" : BAR, paddingVertical: 1.6 }}>
              <Text style={{ width: 30, paddingRight: 9, textAlign: "right", fontFamily: "Code", fontSize: size * 0.84, lineHeight: 1.6, color: GREEN }}>{i + 1}</Text>
              <Text style={{ flex: 1, fontFamily: "Code", fontSize: size, lineHeight: 1.35 }}>{line}</Text>
            </View>
          ))}
        </View>
      </View>
    );
  });
}

const table = (k: number) => ({
  outer: { marginTop: 9, marginBottom: 12 },
  caption: { ...mono, fontWeight: "bold" as const, fontSize: 9.6 * k, marginBottom: 4 },
  frame: { borderTopWidth: 1.2, borderBottomWidth: 1.2, borderColor: INK },
  headRow: { borderBottomWidth: 0.8, borderColor: INK },
  headCell: { ...mono, fontWeight: "bold" as const, fontSize: 8.8 * k, lineHeight: 1.3, paddingVertical: 5, paddingHorizontal: 8 },
  row: { backgroundColor: BAR },
  altRow: { backgroundColor: "#FFFFFF" },
  cell: { ...mono, fontSize: 9.2 * k, lineHeight: 1.3, paddingVertical: 4.5, paddingHorizontal: 8 },
});

const HELD = 3;

function Bars({ from, to, k }: { from: number; to: number; k: number }) {
  return Array.from({ length: Math.max(0, to - from) }, (_, i) => {
    const n = from + i;
    return (
      <View key={n} style={{ height: 23.5 * k, backgroundColor: n % 2 ? "#FFFFFF" : BAR, justifyContent: "flex-end" }}>
        <Text style={{ ...mono, width: 24, textAlign: "right", fontSize: 7, lineHeight: 1.7, color: GREEN }}>{n + 1}</Text>
      </View>
    );
  });
}

function Lead({ q, c }: { q: PrintQuestion; c: DesignContext }) {
  if (!q.stem && !q.hasExtras) return null;
  return (
    <View style={{ marginBottom: 10 }}>
      <View style={{ flexDirection: "row" }}>
        <Text style={{ ...mono, width: NUMBER, fontWeight: "bold", fontSize: 13 * c.k, lineHeight: 1.2 }}>{q.number}</Text>
        <Text style={{ flex: 1 }}>{q.stem ?? ""}</Text>
      </View>
      <Tables of={q.source} look={table(c.k)} columns={c.large ? 4 : 6} />
      <Code of={q.source.listings} k={c.k} />
    </View>
  );
}

function Part({ p, q, k }: { p: PrintPart; q: PrintQuestion; k: number }) {
  return (
    <Hold when={shortPart(p)}>
      <View style={{ flexDirection: "row", marginBottom: 7 }}>
        <Text style={{ ...mono, width: NUMBER, fontWeight: "bold", fontSize: 11.4 * k, lineHeight: 1.38 }}>{`${q.number}${p.label.replace(/[()]/g, "")}`}</Text>
        <View style={{ flex: 1 }}>
          <Text>{p.ask}</Text>
          {p.options.map((o) => (
            <View key={o.letter} style={{ flexDirection: "row", marginTop: 6 }}>
              <Text style={{ ...mono, width: 46 * k, color: GREEN, fontSize: 10.8 * k }}>{`[ ] ${o.letter}`}</Text>
              <Text style={{ flex: 1 }}>{o.text}</Text>
            </View>
          ))}
        </View>
        <Text style={{ ...mono, width: 46 * k, textAlign: "right", fontWeight: "bold", fontSize: 10.6 * k }}>{`[${p.marks}]`}</Text>
      </View>
      <Bars from={0} to={heldLines(p.lines, HELD)} k={k} />
    </Hold>
  );
}

function Tail({ p, k }: { p: PrintPart; k: number }) {
  return p.lines > heldLines(p.lines, HELD) ? <Bars from={heldLines(p.lines, HELD)} to={p.lines} k={k} /> : null;
}

function Tear() {
  return <View style={{ marginHorizontal: EDGE - SIDE, borderTopWidth: 0.8, borderStyle: "dashed", borderColor: GREEN, marginTop: 2, marginBottom: 14 }} />;
}

function Sources({ c }: { c: DesignContext }) {
  return c.content.caseStudies.map((cs, i) => (
    <Fragment key={i}>
      <View>
        <Text style={{ ...mono, fontWeight: "bold", fontSize: 14 * c.k, lineHeight: 1.25, marginBottom: 7 }} minPresenceAhead={70}>{cs.title}</Text>
        {cs.body.flatMap(passages).map((p, j) => <Text key={j} style={{ marginTop: j ? 7 : 0 }}>{p}</Text>)}
        <Tables of={cs} look={table(c.k)} columns={c.large ? 4 : 6} />
      </View>
      <Gap size={14} />
    </Fragment>
  ));
}

function Scheme({ c }: { c: DesignContext }) {
  const k = c.k;
  const cell = { fontSize: 9.8 * k, lineHeight: 1.4 };
  return (
    <SchemeFlow
      c={c}
      entry={({ q, m, text, label }) => {
        const rows = [...(m.levels ?? []).map((l) => ({ left: l.level, body: l.descriptor, right: l.marks, strong: false })), ...m.guidance.map((g) => {
          const line = splitCredit(g);
          return { left: "", body: line.text, right: line.marks === undefined ? "" : `[${line.marks}]`, strong: line.denied };
        })];
        return (
          <View style={{ marginBottom: 14 }}>
            <View wrap={false} style={{ flexDirection: "row", borderTopWidth: 1.6, borderColor: INK, paddingVertical: 6 }}>
              <Text style={{ ...mono, width: NUMBER, fontWeight: "bold", fontSize: 11 * k, lineHeight: 1.3 }}>{`${q.number}${label}`}</Text>
              <Text style={{ flex: 1, fontWeight: "bold", ...cell }}>{text}</Text>
              <Text style={{ ...mono, width: 50 * k, textAlign: "right", fontWeight: "bold", fontSize: 10.6 * k }}>{`[${m.marks}]`}</Text>
            </View>
            {rows.map((r, i) => (
              <View key={i} wrap={bulk(r.body) > 1000} style={{ flexDirection: "row", backgroundColor: i % 2 ? "#FFFFFF" : BAR, paddingVertical: 4 }}>
                <Text style={{ ...mono, width: r.left ? 66 * k : NUMBER, paddingLeft: r.left ? 6 : 0, fontSize: 9 * k, lineHeight: 1.5, color: GREEN }}>{r.left}</Text>
                <Text style={{ flex: 1, ...cell, fontWeight: r.strong ? "bold" : "normal" }}>{r.body}</Text>
                <Text style={{ ...mono, width: 50 * k, paddingRight: 6, textAlign: "right", fontWeight: "bold", fontSize: 9.4 * k, color: GREEN }}>{r.right}</Text>
              </View>
            ))}
            <Code of={m.listings} k={k} />
          </View>
        );
      }}
      model={(q, text) => (
        <View style={{ borderLeftWidth: 2.4, borderColor: GREEN, paddingLeft: 11, marginBottom: 18 }}>
          <Text style={{ ...mono, fontWeight: "bold", color: GREEN, fontSize: 9.6 * k, marginBottom: 4 }} minPresenceAhead={40}>{`Model answer, question ${q.number}`}</Text>
          {text.map((p, i) => <Text key={i} style={{ ...cell, marginBottom: 4 }}>{p}</Text>)}
        </View>
      )}
    />
  );
}

const page = (k: number) => ({ fontFamily: face("Spline"), fontSize: 11 * k, color: INK, paddingHorizontal: SIDE, paddingTop: 40, paddingBottom: 52 });

export const fanfold: Design = {
  paper: (c) => (
    <Page size="A4" style={page(c.k)}>
      <Paper c={c} label={c.content.title} end />
      <Flow size={11 * c.k} lineHeight={1.42}>
        <Head c={c} />
        <Sources c={c} />
        <QuestionFlow
          c={c}
          space={17}
          lead={(q) => <><Tear /><Lead q={q} c={c} /></>}
          part={(p, q) => <Part p={p} q={q} k={c.k} />}
          tail={(p) => <Tail p={p} k={c.k} />}
        />
      </Flow>
    </Page>
  ),
  scheme: (c) => (
    <Page size="A4" style={page(c.k)}>
      <Paper c={c} label={`Mark scheme: ${c.content.title}`} />
      <Flow size={11 * c.k} lineHeight={1.42}>
        <Head c={c} scheme />
        <Scheme c={c} />
        <Text style={{ ...mono, fontWeight: "bold", fontSize: 10 }}>{`Total ${c.content.totalMarks} ${markWord(c.content.totalMarks)}`}</Text>
      </Flow>
    </Page>
  ),
};
