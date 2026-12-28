import { Fragment } from "react";
import { Page, Path, Svg, View } from "@react-pdf/renderer";
import { Text } from "@/lib/export/text";
import { bulk, A4, Crest, EndMark, Flow, Gap, Hold, Listings, NeedsRoom, QuestionFlow, Ruled, SchemeFlow, Tables, clip, face, fit, markWord, passages, plainLabel, shortPart, splitCredit, type Design, type DesignContext, type PrintPart, type PrintQuestion, heldLines, leadHeight, openingHeight } from "../kit";
import { figureArt, figuresOf } from "@/lib/figures";
import { tablesFor } from "@/lib/papers/types";

const INK = "#2A1A14";
const ORANGE = "#C73E14";
const PEACH = "#FDE8DD";
const LINE = "#C9A190";
const SIDE = 30;
const WIDTH = A4.height - SIDE * 2;
const GAP = 24;
const ASK = 352;
const REPLY = WIDTH - ASK - GAP;

const table = (k: number) => ({
  outer: { marginTop: 7, marginBottom: 9 },
  caption: { fontWeight: "bold" as const, fontSize: 9.6 * k, marginBottom: 4 },
  frame: { borderRadius: 8, borderWidth: 1.4, borderColor: ORANGE },
  headCell: { fontWeight: "bold" as const, color: ORANGE, fontSize: 9.4 * k, lineHeight: 1.25, paddingVertical: 5, paddingHorizontal: 8 },
  row: { borderTopWidth: 0.7, borderColor: LINE },
  cell: { fontSize: 9.8 * k, lineHeight: 1.3, paddingVertical: 4, paddingHorizontal: 8 },
});

function Code({ of, k }: { of: Parameters<typeof Listings>[0]["of"]; k: number }) {
  return <Listings of={of} size={8.4 * k} title={{ fontWeight: "bold", fontSize: 9.6 * k, marginBottom: 3 }} frame={{ backgroundColor: PEACH, borderRadius: 8, paddingVertical: 7 }} gutter={{ color: ORANGE }} />;
}

function Tail({ side, fill, stroke, at = 20 }: { side: "right" | "left" | "down"; fill: string; stroke?: string; at?: number }) {
  const down = side === "down";
  const right = side === "right";
  const box = down ? { left: at, bottom: -12.4 } : { top: at, [side]: -11.4 };
  return (
    <View style={{ position: "absolute", ...box }}>
      <Svg width={down ? 22 : 13} height={down ? 14 : 18}>
        <Path d={down ? "M 0 0 L 22 0 L 3 13 Z" : right ? "M 0 0 L 12 5 L 0 17 Z" : "M 13 0 L 1 5 L 13 17 Z"} fill={fill} />
        {stroke ? <Path d={down ? "M 0 1 L 3 13 L 22 1" : right ? "M 0 0 L 12 5 L 0 17" : "M 13 0 L 1 5 L 13 17"} fill="none" stroke={stroke} strokeWidth={1.5} /> : null}
      </Svg>
    </View>
  );
}

function Foot({ label, end }: { label: string; end?: boolean }) {
  return (
    <>
      <View fixed style={{ position: "absolute", left: SIDE, right: SIDE, bottom: 18, flexDirection: "row", justifyContent: "space-between" }}>
        <Text style={{ fontSize: 8.6 }}>{clip(label, 80)}</Text>
        <Text style={{ fontSize: 8.6, fontWeight: "bold", color: ORANGE }} render={({ pageNumber, totalPages }) => `${pageNumber} / ${totalPages}`} />
      </View>
      {end ? <EndMark style={{ left: SIDE + WIDTH / 2, width: 160, bottom: 18, fontSize: 8.6 }} /> : null}
    </>
  );
}

function Opening({ c, scheme }: { c: DesignContext; scheme?: boolean }) {
  const { content } = c;
  return (
    <View style={{ flexDirection: "row", marginBottom: 26 }}>
      <View style={{ width: scheme ? WIDTH - 236 : ASK + 44, backgroundColor: ORANGE, borderRadius: 18, paddingHorizontal: 20, paddingVertical: 17, justifyContent: "center" }}>
        <Text style={{ color: "#FFFFFF", fontSize: 11, lineHeight: 1.3 }}>{scheme ? `${c.subject} mark scheme` : c.subject}</Text>
        <Text style={{ color: "#FFFFFF", fontWeight: "bold", fontSize: fit(content.title, [[24, 33], [46, 27], [80, 21]], 17), lineHeight: 1.1, marginTop: 3, marginBottom: 6 }}>{content.title}</Text>
        <Text style={{ color: "#FFFFFF", fontSize: 10, lineHeight: 1.35 }}>{content.unitLabel}</Text>
        <Tail side="down" fill={ORANGE} at={34} />
      </View>
      <View style={{ width: GAP }} />
      <View style={{ flex: 1, borderWidth: 1.6, borderColor: ORANGE, borderRadius: 18, paddingHorizontal: 18, paddingVertical: 12, justifyContent: "center" }}>
        {scheme ? null : ["Name", "Class", "Date"].map((label) => (
          <View key={label} style={{ flexDirection: "row", alignItems: "flex-end", height: 25 }}>
            <Text style={{ width: 42, fontSize: 10, lineHeight: 1.2, fontWeight: "bold" }}>{label}</Text>
            <View style={{ flex: 1, height: 16, borderBottomWidth: 1, borderColor: INK }} />
          </View>
        ))}
        <View style={{ flexDirection: "row", alignItems: "center", marginTop: scheme ? 0 : 11 }}>
          <Text style={{ flex: 1, fontWeight: "bold", fontSize: 12.4, lineHeight: 1.3, color: ORANGE }}>{`${content.totalMarks} ${markWord(content.totalMarks)}, ${content.minutes} minutes`}</Text>
          {c.crest && !scheme ? <Crest src={c.crest} size={28} /> : null}
        </View>
        {c.school && !scheme ? <Text style={{ fontSize: 9.6, lineHeight: 1.3, marginTop: 3 }}>{c.school}</Text> : null}
        <Tail side="down" fill="#FFFFFF" stroke={ORANGE} at={scheme ? 28 : 210} />
      </View>
    </View>
  );
}

function Sources({ c }: { c: DesignContext }) {
  const k = c.k;
  const main = WIDTH - 236;
  return c.content.caseStudies.map((cs, i) => {
    const rows = tablesFor(cs).reduce((sum, t) => sum + t.rows.length + 2, 0) * 24 * k + figuresOf(cs).reduce((sum, figure) => sum + figureArt(figure).height * 1.1 + 40, 0);
    const short = (bulk(cs.body.join("\n")) / (84 / k)) * 17.1 * k + cs.body.flatMap(passages).length * 18 * k + rows < 400;
    return (
      <Fragment key={i}>
        <View wrap={!short}>
          <Text style={{ fontWeight: "bold", fontSize: 16 * k, lineHeight: 1.2, color: ORANGE, marginBottom: 7 }} minPresenceAhead={225}>{cs.title}</Text>
          <View style={{ flexDirection: "row" }}>
            <View style={{ width: main }}>
              {cs.body.flatMap(passages).map((p, j) => <Text key={j} style={{ marginTop: j ? 8 : 0, fontSize: 11.4 * k, lineHeight: 1.5 }}>{p}</Text>)}
              <Tables of={cs} look={table(k)} columns={c.large ? 4 : 6} />
            </View>
            <View wrap={false} style={{ width: 212, height: 196, marginLeft: 24, borderWidth: 1.4, borderColor: ORANGE, borderStyle: "dashed", borderRadius: 14, paddingHorizontal: 14, paddingTop: 10 }}>
              <Text style={{ fontWeight: "bold", fontSize: 10, lineHeight: 1.3 }}>New words and notes</Text>
              <Ruled n={6} height={25} color={LINE} />
            </View>
          </View>
        </View>
        <Gap size={20} />
      </Fragment>
    );
  });
}

const beside = (p: PrintPart, k: number) => p.lines * k <= 13 && shortPart(p) && p.ask.length * k < 420;

function Lead({ q, c }: { q: PrintQuestion; c: DesignContext }) {
  const k = c.k;
  if (!q.stem && !q.hasExtras) return null;
  return (
    <View style={{ marginBottom: 12 }}>
      <View style={{ flexDirection: "row" }}>
        <Text style={{ width: 34, fontWeight: "bold", fontSize: 20, lineHeight: 1.05, color: ORANGE }}>{q.number}</Text>
        <Text style={{ flex: 1, paddingTop: 3 }}>{q.stem ?? ""}</Text>
      </View>
      <Tables of={q.source} look={table(k)} columns={c.large ? 5 : 8} shrink={0.8} />
      <Code of={q.source.listings} k={k} />
    </View>
  );
}

function Bubble({ p, q, k, width }: { p: PrintPart; q: PrintQuestion; k: number; width: number }) {
  return (
    <View style={{ width, backgroundColor: PEACH, borderRadius: 13, paddingLeft: 13, paddingRight: 15, paddingTop: 10, paddingBottom: 11 }}>
      <View style={{ flexDirection: "row" }}>
        <Text style={{ width: 34 * k, fontWeight: "bold", fontSize: 13.5 * k, lineHeight: 1.2, color: ORANGE }}>{`${q.number}${plainLabel(p.label)}`}</Text>
        <View style={{ flex: 1 }}>
          <Text>{p.ask}</Text>
          {p.options.map((o) => (
            <View key={o.letter} style={{ flexDirection: "row", alignItems: "center", marginTop: 6 }}>
              <View style={{ width: 18 * k, height: 18 * k, borderRadius: 9 * k, borderWidth: 1.4, borderColor: ORANGE, backgroundColor: "#FFFFFF", justifyContent: "center", marginRight: 8 }}>
                <Text style={{ textAlign: "center", fontWeight: "bold", fontSize: 9 * k, lineHeight: 1.1, color: ORANGE }}>{o.letter}</Text>
              </View>
              <Text style={{ flex: 1 }}>{o.text}</Text>
            </View>
          ))}
          <Text style={{ fontWeight: "bold", fontSize: 9.6 * k, lineHeight: 1.3, color: ORANGE, marginTop: 4 }}>{`${p.marks} ${markWord(p.marks)}`}</Text>
        </View>
      </View>
      {width === ASK ? <Tail side="right" fill={PEACH} at={11} /> : <Tail side="down" fill={PEACH} at={26} />}
    </View>
  );
}

const HELD = 3;
const PAGE = 500;

function holds(q: PrintQuestion, k: number) {
  const [p] = q.parts;
  const lead = leadHeight(q) * (figuresOf(q.source).length ? 0.85 : 1) + 34;
  return lead + (beside(p, k) ? Math.max(p.lines * 24 * k, openingHeight(q)) : openingHeight(q) + 40) <= PAGE;
}

function Part({ p, q, k }: { p: PrintPart; q: PrintQuestion; k: number }) {
  if (beside(p, k)) {
    return (
      <>
        <View wrap={false} style={{ flexDirection: "row", alignItems: "flex-start" }}>
          <Bubble p={p} q={q} k={k} width={ASK} />
          <View style={{ width: REPLY, marginLeft: GAP }}><Ruled n={p.lines} height={24 * k} color={LINE} weight={0.9} /></View>
        </View>
      </>
    );
  }
  return (
    <>
      <NeedsRoom height={150} />
      <Hold when={shortPart(p)}>
        <Bubble p={p} q={q} k={k} width={WIDTH} />
        <Gap size={8} />
        <Ruled n={heldLines(p.lines, HELD)} height={24 * k} color={LINE} weight={0.9} />
      </Hold>
    </>
  );
}

function More({ p, k }: { p: PrintPart; k: number }) {
  return beside(p, k) ? null : <Ruled n={p.lines - heldLines(p.lines, HELD)} height={24 * k} color={LINE} weight={0.9} />;
}

function Scheme({ c }: { c: DesignContext }) {
  const k = c.k;
  const small = { fontSize: 10 * k, lineHeight: 1.4 };
  return (
    <SchemeFlow
      c={c}
      room={110}
      entry={({ q, m, text, label }) => (
        <View style={{ flexDirection: "row", marginBottom: 13 }}>
          <View style={{ width: 290, backgroundColor: PEACH, borderRadius: 13, paddingLeft: 13, paddingRight: 14, paddingTop: 9, paddingBottom: 10, alignSelf: "flex-start", flexDirection: "row" }}>
            <Text style={{ width: 34 * k, fontWeight: "bold", fontSize: 13 * k, lineHeight: 1.2, color: ORANGE }}>{`${q.number}${label}`}</Text>
            <View style={{ flex: 1 }}>
              <Text style={small}>{text}</Text>
              <Text style={{ ...small, fontWeight: "bold", color: ORANGE, marginTop: 2 }}>{`${m.marks} ${markWord(m.marks)}`}</Text>
            </View>
            <Tail side="right" fill={PEACH} at={10} />
          </View>
          <View style={{ flex: 1, marginLeft: GAP, paddingTop: 7 }}>
            {(m.levels ?? []).map((l) => (
              <View key={l.level} wrap={bulk(l.descriptor) > 1000} style={{ flexDirection: "row", marginBottom: 5 }}>
                <Text style={{ width: 56 * k, fontWeight: "bold", ...small }}>{l.level}</Text>
                <Text style={{ width: 42 * k, fontWeight: "bold", color: ORANGE, ...small }}>{l.marks}</Text>
                <Text style={{ flex: 1, ...small }}>{l.descriptor}</Text>
              </View>
            ))}
            {m.guidance.map((g, i) => {
              const line = splitCredit(g);
              return (
                <View key={i} style={{ flexDirection: "row", marginBottom: 3 }}>
                  <Text style={{ width: 22 * k, fontWeight: "bold", color: ORANGE, ...small }}>{line.marks ?? ""}</Text>
                  <Text style={{ flex: 1, ...small, fontWeight: line.denied ? "bold" : "normal" }}>{line.text}</Text>
                </View>
              );
            })}
            <Code of={m.listings} k={k} />
          </View>
        </View>
      )}
      model={(q, text) => (
        <View style={{ borderWidth: 1.4, borderColor: ORANGE, borderRadius: 13, paddingHorizontal: 15, paddingTop: 10, paddingBottom: 7, marginBottom: 18 }}>
          <Text style={{ fontWeight: "bold", color: ORANGE, fontSize: 10.6 * k, marginBottom: 4 }} minPresenceAhead={40}>{`Model answer, question ${q.number}`}</Text>
          {text.map((p, i) => <Text key={i} style={{ ...small, marginBottom: 4 }}>{p}</Text>)}
        </View>
      )}
    />
  );
}

const page = (k: number) => ({ fontFamily: face("Rubik"), fontSize: 10.8 * k, color: INK, paddingHorizontal: SIDE, paddingTop: 28, paddingBottom: 42 });

export const phrasebook: Design = {
  paper: (c) => (
    <Page size="A4" orientation="landscape" style={page(c.k)}>
      <Foot label={c.content.title} end />
      <Flow size={10.8 * c.k} lineHeight={1.42}>
        <Opening c={c} />
        <View style={{ marginBottom: 16 }}>
          {c.content.instructions.map((t, i) => <Text key={i}>{t}</Text>)}
        </View>
        <Sources c={c} />
        <QuestionFlow c={c} space={17} after={6} holds={(q) => holds(q, c.k)} lead={(q) => <Lead q={q} c={c} />} part={(p, q) => <Part p={p} q={q} k={c.k} />} tail={(p) => <More p={p} k={c.k} />} />
      </Flow>
    </Page>
  ),
  scheme: (c) => (
    <Page size="A4" orientation="landscape" style={page(c.k)}>
      <Foot label={`Mark scheme: ${c.content.title}`} />
      <Flow size={10.8 * c.k} lineHeight={1.42}>
        <Opening c={c} scheme />
        <Scheme c={c} />
      </Flow>
    </Page>
  ),
};
