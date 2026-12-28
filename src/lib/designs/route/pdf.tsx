import { Fragment } from "react";
import { Circle, Page, Path, Svg, View } from "@react-pdf/renderer";
import { Text } from "@/lib/export/text";
import { bulk, A4, Crest, Flow, Gap, Hold, Listings, Ruled, Tables, face, fit, NewPage, OpenTogether, schemeEntry, shortPart, markWord, paragraphs, passages, plainLabel, printQuestion, schedule, splitCredit, type Design, type DesignContext, type PrintPart, heldLines } from "../kit";

const INK = "#101418";
export const LINES = ["#D3202F", "#0058A8", "#00823F", "#7B2A8C", "#B45309", "#0A7E8C"];
const FEINT = "#A5ABB2";
const X = 48;
const W = 7;
const GAP = 34;

const black = { fontFamily: face("OverpassBlack") };

export function lineColours(topics: string[]) {
  const seen = [...new Set(topics)];
  return topics.map((topic) => LINES[seen.indexOf(topic) % LINES.length]);
}

const table = (k: number, colour: string) => ({
  outer: { marginTop: 9, marginBottom: 11 },
  caption: { fontWeight: "bold" as const, fontSize: 11 * k, marginBottom: 4 },
  headRow: { backgroundColor: INK, borderTopLeftRadius: 5, borderTopRightRadius: 5 },
  headCell: { fontWeight: "bold" as const, color: "#FFFFFF", fontSize: 10 * k, lineHeight: 1.25, paddingVertical: 5, paddingHorizontal: 8 },
  row: { backgroundColor: "#FFFFFF" },
  altRow: { backgroundColor: "#EDEFF1" },
  lastRow: { borderBottomWidth: 3, borderColor: colour },
  cell: { fontSize: 10.6 * k, lineHeight: 1.3, paddingVertical: 5, paddingHorizontal: 8 },
  firstCell: { fontWeight: "bold" as const },
});

function Code({ of, k, colour }: { of: Parameters<typeof Listings>[0]["of"]; k: number; colour: string }) {
  return <Listings of={of} size={8.8 * k} title={{ fontWeight: "bold", fontSize: 11 * k, marginBottom: 4 }} frame={{ backgroundColor: "#EDEFF1", borderBottomWidth: 3, borderColor: colour, paddingVertical: 7 }} gutter={{ color: "#565D65" }} />;
}

const PAGE = { fontFamily: face("Overpass"), color: INK, paddingRight: 48, paddingTop: 44, paddingBottom: 58 };

function Foot({ label }: { label: string }) {
  return (
    <View fixed style={{ position: "absolute", left: X + GAP, right: 48, bottom: 26, flexDirection: "row", justifyContent: "space-between" }}>
      <Text style={{ fontSize: 9, maxWidth: 380, maxLines: 1, textOverflow: "ellipsis" }}>{label}</Text>
      <Text style={{ fontSize: 9, fontWeight: "bold" }} render={({ pageNumber, totalPages }) => `${pageNumber} / ${totalPages}`} />
    </View>
  );
}

function Track({ colour, children, style }: { colour: string; children?: React.ReactNode; style?: object }) {
  return <View style={{ marginLeft: X, marginTop: -0.6, paddingTop: 0.6, borderLeftWidth: W, borderColor: colour, paddingLeft: GAP - W, ...style }}>{children}</View>;
}

function Stop({ size, children, colour, top = 0 }: { size: number; children?: React.ReactNode; colour: string; top?: number }) {
  return (
    <View style={{ position: "absolute", left: -GAP + W / 2 - size / 2, top, width: size, height: size, borderRadius: size / 2, borderWidth: Math.max(2.4, size / 9), borderColor: colour, backgroundColor: "#FFFFFF", justifyContent: "center" }}>
      {children}
    </View>
  );
}

function RouteMap({ c }: { c: DesignContext }) {
  const stops = schedule(c.content);
  const colours = lineColours(stops.map((s) => s.topic));
  const width = A4.width - 96;
  const per = stops.length <= 3 ? stops.length : stops.length <= 8 ? 4 : 5;
  const step = width / per;
  const rowH = 104;
  const rows = Math.ceil(stops.length / per);
  const r = 20;
  const at = (i: number) => {
    const row = Math.floor(i / per);
    const col = i % per;
    return { x: step * ((row % 2 ? per - 1 - col : col) + 0.5), y: 16 + row * rowH, row };
  };
  const height = rows * rowH - 14;
  return (
    <View style={{ width, height }}>
      <Svg width={width} height={height} style={{ position: "absolute", top: 0, left: 0 }}>
        {stops.slice(1).map((_, i) => {
          const a = at(i);
          const b = at(i + 1);
          if (a.row === b.row) return <Path key={i} d={`M${a.x} ${a.y}L${b.x} ${b.y}`} stroke={colours[i]} strokeWidth={9} fill="none" strokeLinecap="butt" />;
          const side = a.row % 2 ? -1 : 1;
          const edge = a.x + side * (step / 2 - 6);
          return <Path key={i} d={`M${a.x} ${a.y}H${edge - side * r}Q${edge} ${a.y} ${edge} ${a.y + r}V${b.y - r}Q${edge} ${b.y} ${edge - side * r} ${b.y}H${b.x}`} stroke={colours[i]} strokeWidth={9} fill="none" />;
        })}
        {stops.map((_, i) => {
          const p = at(i);
          return <Circle key={i} cx={p.x} cy={p.y} r={12.5} stroke={INK} strokeWidth={3.4} fill="#FFFFFF" />;
        })}
      </Svg>
      {stops.map((s, i) => {
        const p = at(i);
        const edgeGap = 16;
        return (
          <View key={i} style={{ position: "absolute", left: p.x - step / 2 + edgeGap / 2, top: p.y - 7, width: step - edgeGap }}>
            <Text style={{ ...black, fontSize: 12, lineHeight: 1.2, textAlign: "center" }}>{s.number}</Text>
            <Text style={{ fontWeight: "bold", fontSize: per === 5 ? 8.6 : 9.6, lineHeight: 1.18, textAlign: "center", marginTop: 9, maxLines: 3, textOverflow: "ellipsis" }}>{s.topic}</Text>
            <Text style={{ fontSize: 9, lineHeight: 1.2, textAlign: "center", marginTop: 2 }}>{`${s.marks} ${markWord(s.marks)}, by ${s.by} min`}</Text>
          </View>
        );
      })}
    </View>
  );
}

function Banner({ c, scheme }: { c: DesignContext; scheme?: boolean }) {
  const title = c.content.title;
  return (
    <View style={{ backgroundColor: INK, marginTop: -44, marginRight: -48, paddingTop: 36, paddingBottom: 24, paddingLeft: 48, paddingRight: 48, marginBottom: 20 }}>
      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" }}>
        <View style={{ flex: 1, paddingRight: 20 }}>
          <Text style={{ color: "#FFFFFF", fontSize: 12.5, lineHeight: 1.25 }}>{scheme ? `${c.subject} mark scheme` : c.subject}</Text>
          <Text style={{ ...black, color: "#FFFFFF", fontSize: fit(title, [[24, 38], [44, 31], [80, 25]], 20), lineHeight: 1.06, marginTop: 8 }}>{title}</Text>
          <Text style={{ color: "#FFFFFF", fontSize: 10.5, lineHeight: 1.35, marginTop: 9 }}>{c.content.unitLabel}</Text>
        </View>
        {c.crest ? <View style={{ backgroundColor: "#FFFFFF", padding: 5, borderRadius: 5 }}><Crest src={c.crest} size={46} /></View> : null}
      </View>
      <View style={{ flexDirection: "row", marginTop: 16, alignItems: "center" }}>
        {[`${c.content.minutes} minutes`, `${c.content.totalMarks} ${markWord(c.content.totalMarks)}`].map((t) => (
          <View key={t} style={{ backgroundColor: "#FFFFFF", borderRadius: 11, paddingHorizontal: 12, height: 22, justifyContent: "center", marginRight: 8 }}>
            <Text style={{ fontWeight: "bold", fontSize: 11, lineHeight: 1.15, marginTop: 2 }}>{t}</Text>
          </View>
        ))}
        {c.school ? <Text style={{ color: "#FFFFFF", fontSize: 11, lineHeight: 1.2, marginLeft: 6, flex: 1 }}>{c.school}</Text> : null}
      </View>
    </View>
  );
}

function Fields() {
  return (
    <View style={{ flexDirection: "row", marginBottom: 20 }}>
      {[["Name", 2.6], ["Class", 1], ["Date", 1]].map(([label, flex], i) => (
        <View key={label} style={{ flex: flex as number, flexDirection: "row", alignItems: "flex-end", marginLeft: i ? 16 : 0 }}>
          <Text style={{ fontWeight: "bold", fontSize: 11, lineHeight: 1.2, marginRight: 6 }}>{label}</Text>
          <View style={{ flex: 1, height: 20, borderBottomWidth: 1.2, borderColor: INK }} />
        </View>
      ))}
    </View>
  );
}

function Sources({ c }: { c: DesignContext }) {
  const k = c.k;
  return c.content.caseStudies.map((cs, i) => (
    <Fragment key={i}>
      <View style={{ marginLeft: 48, borderWidth: 2, borderColor: INK, borderRadius: 9, paddingHorizontal: 18, paddingTop: 15, paddingBottom: 8 }}>
        <Text style={{ ...black, fontSize: 17 * k, lineHeight: 1.15, marginBottom: 8 }} minPresenceAhead={70}>{cs.title}</Text>
        {cs.body.flatMap(passages).map((p, j) => <Text key={j} style={{ fontSize: 11.4 * k, marginTop: j ? 8 : 0 }} orphans={2} widows={2}>{p}</Text>)}
        <Tables of={cs} look={table(k, INK)} columns={c.large ? 4 : 5} />
      </View>
      <Gap size={20} />
    </Fragment>
  ));
}

function Pill({ marks, colour, k }: { marks: number; colour: string; k: number }) {
  return (
    <View wrap={false} style={{ height: 19 * k, borderRadius: 10 * k, backgroundColor: colour, paddingHorizontal: 9 * k, justifyContent: "center", marginLeft: 12 }}>
      <Text style={{ color: "#FFFFFF", fontWeight: "bold", fontSize: 10 * k, lineHeight: 1.15, marginTop: 1.6 }}>{`${marks} ${markWord(marks)}`}</Text>
    </View>
  );
}

function Part({ p, colour, k }: { p: PrintPart; colour: string; k: number }) {
  return (
      <Hold when={shortPart(p)}>
        <View style={{ flexDirection: "row", alignItems: "flex-start" }}>
          {p.label ? (
            <>
              <View style={{ position: "absolute", left: -GAP + W, top: 5.5 * k, width: 13, height: 5, backgroundColor: colour }} />
              <Text style={{ ...black, width: 18 * k, fontSize: 12 * k }}>{plainLabel(p.label)}</Text>
            </>
          ) : null}
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 11.6 * k }}>{p.ask}</Text>
            {p.options.map((o) => (
              <View key={o.letter} style={{ flexDirection: "row", alignItems: "center", marginTop: 6 }}>
                <View style={{ width: 19 * k, height: 19 * k, borderRadius: 10 * k, borderWidth: 1.6, borderColor: INK, justifyContent: "center", marginRight: 9 }}>
                  <Text style={{ fontWeight: "bold", fontSize: 10 * k, lineHeight: 1.1, textAlign: "center", marginTop: 1.6 }}>{o.letter}</Text>
                </View>
                <Text style={{ flex: 1, fontSize: 11.6 * k }}>{o.text}</Text>
              </View>
            ))}
          </View>
          <Pill marks={p.marks} colour={colour} k={k} />
        </View>
        <Ruled n={heldLines(p.lines, HELD)} height={23 * k} color={FEINT} weight={0.8} />
      </Hold>
  );
}

const HELD = 3;

function PartTail({ p, k }: { p: PrintPart; k: number }) {
  return (
    <>
      <Ruled n={p.lines - heldLines(p.lines, HELD)} height={23 * k} color={FEINT} weight={0.8} />
      <Gap size={17} />
    </>
  );
}

function QuestionHead({ number, topic, by, colour, k }: { number: number; topic: string; by?: number; colour: string; k: number }) {
  return (
    <View style={{ paddingTop: 16, paddingBottom: 11 }}>
      <Stop size={34} colour={INK} top={9}>
        <Text style={{ ...black, fontSize: number > 9 ? 14 : 17, lineHeight: 1.1, textAlign: "center", marginTop: 3 }}>{number}</Text>
      </Stop>
      <View style={{ flexDirection: "row", alignItems: "flex-end" }}>
        <Text style={{ ...black, flex: 1, fontSize: 15 * k, lineHeight: 1.2, color: colour }}>{topic}</Text>
        {by ? <Text style={{ fontSize: 10 * k, lineHeight: 1.2, marginLeft: 12 }}>{`Finish by ${by} min`}</Text> : null}
      </View>
    </View>
  );
}

function Terminus({ colour, children }: { colour: string; children: string }) {
  return (
    <View wrap={false} style={{ height: 1 }}>
      <View style={{ position: "absolute", left: X, top: 0, width: W, height: 8, backgroundColor: colour }} />
      <View style={{ position: "absolute", left: X + W / 2 - 15, top: 6, width: 30, height: W, backgroundColor: INK }} />
      <Text style={{ position: "absolute", left: X + GAP, top: 1, fontWeight: "bold", fontSize: 10.5, lineHeight: 1.3 }}>{children}</Text>
    </View>
  );
}

function Questions({ c }: { c: DesignContext }) {
  const k = c.k;
  const stops = schedule(c.content);
  const colours = lineColours(stops.map((s) => s.topic));
  return (
    <>
      {c.content.questions.map(printQuestion).map((q, i) => (
        <Fragment key={q.number}>
          {q.newPage ? <NewPage /> : null}
          <Track colour={colours[i]}>
          <OpenTogether q={q} lead={<>
            <QuestionHead number={q.number} topic={q.topic} by={stops[i].by} colour={colours[i]} k={k} />
            {q.stem || q.hasExtras ? (
              <View style={{ paddingBottom: 12 }}>
                {q.stem ? <Text style={{ fontSize: 11.6 * k }}>{q.stem}</Text> : null}
                <Tables of={q.source} look={table(k, colours[i])} columns={c.large ? 4 : 5} />
                <Code of={q.source.listings} k={k} colour={colours[i]} />
              </View>
            ) : null}
          </>}>
            <Part p={q.parts[0]} colour={colours[i]} k={k} />
          </OpenTogether>
          </Track>
          <Track colour={colours[i]}><PartTail p={q.parts[0]} k={k} /></Track>
          {q.parts.slice(1).map((p, j) => (
            <Fragment key={j}>
              <Track colour={colours[i]}><Part p={p} colour={colours[i]} k={k} /></Track>
              <Track colour={colours[i]}><PartTail p={p} k={k} /></Track>
            </Fragment>
          ))}
        </Fragment>
      ))}
      <Terminus colour={colours.at(-1) ?? INK}>End of the questions</Terminus>
    </>
  );
}

function Scheme({ c }: { c: DesignContext }) {
  const k = c.k;
  const colours = lineColours(c.content.questions.map((q) => q.topic));
  return (
    <>
      {c.content.questions.map((q, i) => (
        <Track key={q.number} colour={colours[i]}>
          {q.markScheme.map((m, j) => (
            <View key={j} wrap={!schemeEntry(q, m).held} style={{ paddingBottom: 15 }}>
              {j ? null : <QuestionHead number={q.number} topic={q.topic} colour={colours[i]} k={k} />}
              <View style={{ flexDirection: "row", marginBottom: 5 }} minPresenceAhead={40}>
                {q.parts.length > 1 ? <Text style={{ ...black, width: 18 * k, fontSize: 12 * k }}>{plainLabel(m.label)}</Text> : null}
                <Text style={{ flex: 1, fontWeight: "bold", fontSize: 11 * k }}>{schemeEntry(q, m).text}</Text>
                <Pill marks={m.marks} colour={colours[i]} k={k} />
              </View>
              {(m.levels ?? []).map((l) => (
                <View key={l.level} wrap={bulk(l.descriptor) > 1000} style={{ flexDirection: "row", marginBottom: 4 }}>
                  <View style={{ width: 82 * k, backgroundColor: INK, borderTopLeftRadius: 5, borderBottomLeftRadius: 5, paddingHorizontal: 8, paddingVertical: 6 }}>
                    <Text style={{ color: "#FFFFFF", fontWeight: "bold", fontSize: 10.4 * k, lineHeight: 1.2 }}>{l.level}</Text>
                    <Text style={{ color: "#FFFFFF", fontSize: 10 * k, lineHeight: 1.25 }}>{`${l.marks} marks`}</Text>
                  </View>
                  <Text style={{ flex: 1, backgroundColor: "#EDEFF1", paddingHorizontal: 9, paddingVertical: 6, fontSize: 10.4 * k, lineHeight: 1.36 }}>{l.descriptor}</Text>
                </View>
              ))}
              {m.guidance.map((g, n) => {
                const line = splitCredit(g);
                return (
                  <View key={n} style={{ flexDirection: "row", marginTop: 3 }}>
                    <View style={{ width: 18 * k }}>
                      {line.marks !== undefined ? <Text style={{ ...black, fontSize: 11 * k, color: colours[i] }}>{line.marks}</Text> : null}
                    </View>
                    <Text style={{ flex: 1, fontSize: 10.8 * k, fontWeight: line.denied ? "bold" : "normal" }}>{line.text}</Text>
                  </View>
                );
              })}
              <Code of={m.listings} k={k} colour={colours[i]} />
            </View>
          ))}
          {q.modelAnswer ? (
            <View style={{ borderWidth: 1.4, borderColor: INK, borderRadius: 7, paddingHorizontal: 12, paddingTop: 9, paddingBottom: 5, marginBottom: 14 }}>
              <Text style={{ fontWeight: "bold", fontSize: 11 * k, marginBottom: 4 }} minPresenceAhead={40}>Model answer</Text>
              {paragraphs(q.modelAnswer).map((p, n) => <Text key={n} style={{ fontSize: 10.8 * k, marginBottom: 5 }}>{p}</Text>)}
            </View>
          ) : null}
        </Track>
      ))}
      <Terminus colour={colours.at(-1) ?? INK}>{`${c.content.totalMarks} marks in total`}</Terminus>
    </>
  );
}

export const route: Design = {
  paper: (c) => (
    <Page size="A4" style={PAGE}>
      <Flow size={11.6 * c.k} lineHeight={1.42}>
      <Banner c={c} />
      <View style={{ marginLeft: 48 }}>
        <Fields />
        {c.content.questions.length > 1 ? <RouteMap c={c} /> : null}
        <View style={{ marginTop: 14, marginBottom: 16 }}>
          {c.content.instructions.map((t, i) => <Text key={i} style={{ fontSize: 11 * c.k, lineHeight: 1.35, marginBottom: 3 }}>{t}</Text>)}
        </View>
      </View>
      <Sources c={c} />
      <Questions c={c} />
      </Flow>
      <Foot label={c.content.title} />
    </Page>
  ),
  scheme: (c) => (
    <Page size="A4" style={PAGE}>
      <Flow size={11 * c.k} lineHeight={1.42}>
        <Banner c={c} scheme />
        <Scheme c={c} />
      </Flow>
      <Foot label={`Mark scheme: ${c.content.title}`} />
    </Page>
  ),
};
