import { Fragment } from "react";
import { Line, Page, Path, Svg, View } from "@react-pdf/renderer";
import { Text } from "@/lib/export/text";
import { bulk, A4, Crest, EndMark, Flow, Gap, Hold, Listings, Ruled, Tables, face, fit, NeedsRoom, NewPage, OpenTogether, schemeEntry, shortPart, markWord, paragraphs, passages, plainLabel, printQuestion, splitCredit, type Design, type DesignContext, type PrintPart } from "../kit";

const INK = "#0E1B26";
const BLUE = "#14568C";
const GRID = "#A7C6DF";
const TINT = "#E8F0F7";
const EDGE = 20;
const BAND = 13;
const CELL = 14.173;
const COLS = 34;
const WIDTH = CELL * COLS;

const table = (k: number) => ({
  outer: { marginTop: 8, marginBottom: 10 },
  caption: { fontWeight: "bold" as const, fontSize: 9 * k, marginBottom: 4 },
  frame: { borderWidth: 1, borderColor: INK },
  headRow: { backgroundColor: TINT, borderBottomWidth: 1, borderColor: INK },
  headCell: { fontWeight: "bold" as const, fontSize: 8.8 * k, lineHeight: 1.3, padding: 5 },
  row: { borderBottomWidth: 0.5, borderColor: BLUE },
  lastRow: { borderBottomWidth: 0 },
  cell: { fontSize: 9.6 * k, lineHeight: 1.3, padding: 5 },
  divider: { borderLeftWidth: 0.5, borderColor: BLUE },
});

function Code({ of, k }: { of: Parameters<typeof Listings>[0]["of"]; k: number }) {
  return <Listings of={of} size={8.6 * k} title={{ fontWeight: "bold", fontSize: 9 * k, marginBottom: 4 }} frame={{ borderWidth: 1, borderColor: INK, paddingVertical: 6 }} gutter={{ color: BLUE }} />;
}

function Sheet({ c, label, end }: { c: DesignContext; label: string; end?: boolean }) {
  const w = A4.width - EDGE * 2;
  const h = A4.height - EDGE * 2;
  const across = 6;
  const down = 8;
  const cells = [
    { flex: 1, text: label },
    { width: 128, text: c.subject },
    { width: 62, text: `${c.content.totalMarks} marks` },
  ];
  return (
    <>
      <View fixed style={{ position: "absolute", top: EDGE, left: EDGE }}>
        <Svg width={w} height={h}>
          <Path d={`M0.5 0.5H${w - 0.5}V${h - 0.5}H0.5Z`} stroke={BLUE} strokeWidth={0.6} fill="none" />
          <Path d={`M${BAND} ${BAND}H${w - BAND}V${h - BAND}H${BAND}Z`} stroke={INK} strokeWidth={1.4} fill="none" />
          {Array.from({ length: across - 1 }, (_, i) => {
            const x = (w / across) * (i + 1);
            return [<Line key={`t${i}`} x1={x} x2={x} y1={0} y2={BAND} stroke={BLUE} strokeWidth={0.6} />, <Line key={`b${i}`} x1={x} x2={x} y1={h - BAND} y2={h} stroke={BLUE} strokeWidth={0.6} />];
          })}
          {Array.from({ length: down - 1 }, (_, i) => {
            const y = (h / down) * (i + 1);
            return [<Line key={`l${i}`} y1={y} y2={y} x1={0} x2={BAND} stroke={BLUE} strokeWidth={0.6} />, <Line key={`r${i}`} y1={y} y2={y} x1={w - BAND} x2={w} stroke={BLUE} strokeWidth={0.6} />];
          })}
        </Svg>
        {[0, h - BAND].flatMap((y) => Array.from({ length: across }, (_, i) => <Text key={`${y}n${i}`} style={{ position: "absolute", top: y + 3, left: (w / across) * i, width: w / across, textAlign: "center", fontSize: 6.4, color: BLUE }}>{i + 1}</Text>))}
        {[0, w - BAND].flatMap((x) => Array.from({ length: down }, (_, i) => <Text key={`${x}l${i}`} style={{ position: "absolute", left: x, width: BAND, top: (h / down) * (i + 0.5) - 4, textAlign: "center", fontSize: 6.4, color: BLUE }}>{"ABCDEFGH"[i]}</Text>))}
      </View>
      <View fixed style={{ position: "absolute", left: EDGE + BAND, right: EDGE + BAND, bottom: EDGE + BAND, height: 28, borderTopWidth: 1.4, borderColor: INK, flexDirection: "row" }}>
        {end ? <EndMark style={{ left: 0, top: -19, width: A4.width - (EDGE + BAND) * 2, textAlign: "center", fontSize: 8, fontWeight: "bold" }} /> : null}
        {cells.map((cell, i) => (
          <View key={i} style={{ flex: cell.flex, width: cell.width, borderRightWidth: 0.6, borderColor: INK, justifyContent: "center", paddingHorizontal: 8 }}>
            <Text style={{ fontSize: 8, maxLines: 2, textOverflow: "ellipsis" }}>{cell.text}</Text>
          </View>
        ))}
        <View style={{ width: 68, justifyContent: "center", paddingHorizontal: 8 }}>
          <Text style={{ fontSize: 8, fontWeight: "bold" }} render={({ pageNumber, totalPages }) => `Page ${pageNumber} / ${totalPages}`} />
        </View>
      </View>
    </>
  );
}

function pageStyle(k: number) {
  return { fontFamily: face("B612"), fontSize: 10 * k, color: INK, paddingHorizontal: (A4.width - WIDTH) / 2, paddingTop: 52, paddingBottom: 82 };
}

function Head({ c, scheme }: { c: DesignContext; scheme?: boolean }) {
  const cell = { borderLeftWidth: 0.6, borderColor: INK, paddingHorizontal: 9, paddingVertical: 7, justifyContent: "space-between" as const };
  const small = { fontSize: 8, lineHeight: 1.2, color: BLUE };
  return (
    <View style={{ borderWidth: 1.4, borderColor: INK, marginBottom: 14 }}>
      <View style={{ flexDirection: "row" }}>
        <View style={{ flex: 1, padding: 12, paddingBottom: 13 }}>
          <Text style={{ fontSize: 9, lineHeight: 1.3, color: BLUE, marginBottom: 7 }}>{scheme ? `${c.subject}, mark scheme` : c.subject}</Text>
          <Text style={{ fontSize: fit(c.content.title, [[30, 23], [56, 19], [90, 16]], 14), lineHeight: 1.2, fontWeight: "bold" }}>{c.content.title}</Text>
          <Text style={{ fontSize: 8.6, lineHeight: 1.4, marginTop: 8 }}>{c.content.unitLabel}</Text>
        </View>
        <View style={{ width: 104, borderLeftWidth: 1.4, borderColor: INK }}>
          <View style={{ flex: 1, ...cell, borderLeftWidth: 0 }}>
            <Text style={small}>Time</Text>
            <Text style={{ fontSize: 15, lineHeight: 1.2, fontWeight: "bold" }}>{`${c.content.minutes} min`}</Text>
          </View>
          <View style={{ flex: 1, ...cell, borderLeftWidth: 0, borderTopWidth: 0.6 }}>
            <Text style={small}>{scheme ? "Marks" : "Score"}</Text>
            <Text style={{ fontSize: 15, lineHeight: 1.2, fontWeight: "bold", textAlign: scheme ? "left" : "right" }}>{scheme ? c.content.totalMarks : `/ ${c.content.totalMarks}`}</Text>
          </View>
        </View>
      </View>
      {scheme ? null : (
        <View style={{ flexDirection: "row", borderTopWidth: 1.4, borderColor: INK, height: 38 }}>
          {[["Name", 2.4], ["Class", 1], ["Date", 1]].map(([label, flex], i) => (
            <View key={label} style={{ flex: flex as number, ...cell, borderLeftWidth: i ? 0.6 : 0 }}><Text style={small}>{label}</Text></View>
          ))}
          {c.school || c.crest ? (
            <View style={{ ...cell, flex: 1.6, flexDirection: "row", alignItems: "center", justifyContent: "flex-start", paddingVertical: 3 }}>
              {c.crest ? <View style={{ marginRight: 6 }}><Crest src={c.crest} size={28} /></View> : null}
              <Text style={{ fontSize: 8, lineHeight: 1.25, flex: 1, maxLines: 2 }}>{c.school ?? ""}</Text>
            </View>
          ) : null}
        </View>
      )}
    </View>
  );
}

function Notes({ c }: { c: DesignContext }) {
  return (
    <View style={{ marginBottom: 12 }}>
      {c.content.instructions.map((line, i) => (
        <View key={i} style={{ flexDirection: "row", marginBottom: 2 }}>
          <Text style={{ width: 16, fontSize: 9 * c.k, color: BLUE }}>{i + 1}</Text>
          <Text style={{ flex: 1, fontSize: 9 * c.k }}>{line}</Text>
        </View>
      ))}
    </View>
  );
}

const CHUNK = 4;

function Squares({ from, to, count, marks }: { from: number; to: number; count: number; marks: number }) {
  const chunk = CHUNK;
  return Array.from({ length: Math.max(0, to - from) }, (_, n) => {
    const i = from + n;
    const h = chunk * CELL;
    const last = i === count - 1;
    return (
      <View key={i} wrap={false} style={{ width: WIDTH, height: h }}>
        <Svg width={WIDTH} height={h}>
          {Array.from({ length: COLS + 1 }, (_, x) => <Line key={`x${x}`} x1={x * CELL} x2={x * CELL} y1={0} y2={h} stroke={GRID} strokeWidth={0.5} />)}
          {Array.from({ length: chunk + 1 }, (_, y) => <Line key={`y${y}`} x1={0} x2={WIDTH} y1={y * CELL} y2={y * CELL} stroke={GRID} strokeWidth={0.5} />)}
          <Line x1={0.4} x2={0.4} y1={0} y2={h} stroke={BLUE} strokeWidth={0.8} />
          <Line x1={WIDTH - 0.4} x2={WIDTH - 0.4} y1={0} y2={h} stroke={BLUE} strokeWidth={0.8} />
          {i === 0 ? <Line x1={0} x2={WIDTH} y1={0.4} y2={0.4} stroke={BLUE} strokeWidth={0.8} /> : null}
          {last ? <Line x1={0} x2={WIDTH} y1={h - 0.4} y2={h - 0.4} stroke={BLUE} strokeWidth={0.8} /> : null}
        </Svg>
        {last ? <Score marks={marks} style={{ position: "absolute", right: 0, bottom: 0 }} /> : null}
      </View>
    );
  });
}

function Score({ marks, style }: { marks: number; style?: object }) {
  return (
    <View style={{ width: CELL * 4, height: CELL * 1.5, borderWidth: 0.8, borderColor: BLUE, backgroundColor: "#FFFFFF", justifyContent: "center", paddingRight: 6, ...style }}>
      <Text style={{ fontSize: 10, lineHeight: 1.1, fontWeight: "bold", textAlign: "right" }}>{`/ ${marks}`}</Text>
    </View>
  );
}

function Tag({ number, letter, k }: { number: number; letter: string; k: number }) {
  return (
    <View style={{ flexDirection: "row", width: 42 * k }}>
      <View style={{ height: 17 * k, minWidth: 19 * k, paddingHorizontal: 3, backgroundColor: letter ? "#FFFFFF" : INK, borderWidth: 1, borderColor: INK, justifyContent: "center" }}>
        <Text style={{ fontSize: 9.4 * k, lineHeight: 1.1, fontWeight: "bold", textAlign: "center", color: letter ? INK : "#FFFFFF" }}>{`${number}${letter}`}</Text>
      </View>
    </View>
  );
}

function answerPlan(p: PrintPart, k: number) {
  const grid = p.working && p.lines > 1;
  const count = Math.max(1, Math.ceil((p.lines * 22 * k) / CELL / CHUNK));
  const drawing = /\b(draw|sketch|plot|construct)\b/i.test(p.ask) && count <= 11;
  return { grid, count, drawing, first: drawing ? count : Math.min(2, count), height: CELL * 1.6 * k };
}

function PartTail({ p, k }: { p: PrintPart; k: number }) {
  const { grid, count, first, height } = answerPlan(p, k);
  if (grid) return <><Squares from={first} to={count} count={count} marks={p.marks} /><Gap size={15} /></>;
  if (p.lines <= 3) return null;
  return (
    <>
      <Ruled n={p.lines - 4} height={height} color={BLUE} weight={0.6} />
      <LastLine marks={p.marks} height={height} />
    </>
  );
}

function LastLine({ marks, height }: { marks: number; height: number }) {
  return (
    <View wrap={false} style={{ flexDirection: "row", alignItems: "flex-end", height, marginBottom: 15 }}>
      <View style={{ flex: 1, height, borderBottomWidth: 0.6, borderColor: BLUE }} />
      <Score marks={marks} style={{ marginLeft: 8 }} />
    </View>
  );
}

function Part({ p, number, k }: { p: PrintPart; number: number; k: number }) {
  const { grid, count, first, height } = answerPlan(p, k);
  const narrow = k === 1 && p.options.every((o) => o.text.length < 34);
  return (
    <Hold when={shortPart(p)}>
      <View style={{ flexDirection: "row", marginBottom: p.lines ? 7 : 15 }}>
        <Tag number={number} letter={plainLabel(p.label)} k={k} />
        <View style={{ flex: 1 }}>
          <Text>{p.ask}</Text>
          {p.options.length ? (
            <View style={{ flexDirection: "row", flexWrap: "wrap", marginTop: 4 }}>
              {p.options.map((o) => (
                <View key={o.letter} style={{ flexDirection: "row", width: narrow ? "50%" : "100%", paddingRight: 10, marginTop: 5 }}>
                  <View style={{ width: 15 * k, height: 15 * k, borderWidth: 1, borderColor: BLUE, marginRight: 8, justifyContent: "center" }}>
                    <Text style={{ fontSize: 8.4 * k, lineHeight: 1.1, textAlign: "center", color: BLUE }}>{o.letter}</Text>
                  </View>
                  <Text style={{ flex: 1 }}>{o.text}</Text>
                </View>
              ))}
            </View>
          ) : null}
        </View>
        {p.lines ? null : <Score marks={p.marks} style={{ marginLeft: 8 }} />}
      </View>
      {grid ? <Squares from={0} to={first} count={count} marks={p.marks} /> : null}
      {!grid && p.lines ? <Ruled n={p.lines > 3 ? 3 : p.lines - 1} height={height} color={BLUE} weight={0.6} /> : null}
      {!grid && p.lines && p.lines <= 3 ? <LastLine marks={p.marks} height={height} /> : null}
    </Hold>
  );
}

function Sources({ c }: { c: DesignContext }) {
  const k = c.k;
  return c.content.caseStudies.map((cs, i) => (
    <Fragment key={i}>
      <View>
        <View style={{ backgroundColor: INK, paddingHorizontal: 9, paddingVertical: 5 }} minPresenceAhead={70}>
          <Text style={{ color: "#FFFFFF", fontWeight: "bold", fontSize: 11 * k, lineHeight: 1.3 }}>{cs.title}</Text>
        </View>
        <View style={{ borderWidth: 1, borderTopWidth: 0, borderColor: INK, padding: 11, paddingBottom: 5 }}>
          {cs.body.flatMap(passages).map((p, j) => <Text key={j} style={{ marginTop: j ? 7 : 0 }} orphans={2} widows={2}>{p}</Text>)}
          <Tables of={cs} look={table(k)} columns={c.large ? 4 : 6} />
        </View>
      </View>
      <Gap size={16} />
    </Fragment>
  ));
}

function Questions({ c }: { c: DesignContext }) {
  const k = c.k;
  return (
    <>
      {c.content.questions.map(printQuestion).map((q) => (
        <Fragment key={q.number}>
          {q.newPage ? <NewPage /> : null}
          <OpenTogether q={q} first={!answerPlan(q.parts[0], k).drawing} lead={q.stem || q.hasExtras ? (
            <View style={{ borderTopWidth: 1.4, borderColor: INK, paddingTop: 9, marginBottom: 8 }}>
              <View style={{ flexDirection: "row" }}>
                <Tag number={q.number} letter="" k={k} />
                <Text style={{ flex: 1 }}>{q.stem ?? ""}</Text>
              </View>
              <Tables of={q.source} look={table(k)} columns={c.large ? 4 : 6} />
              <Code of={q.source.listings} k={k} />
            </View>
          ) : <View style={{ borderTopWidth: 1.4, borderColor: INK, marginBottom: 9 }} />}>
            <Part p={q.parts[0]} number={q.number} k={k} />
          </OpenTogether>
          <PartTail p={q.parts[0]} k={k} />
          {q.parts.slice(1).map((p, i) => (
            <Fragment key={i}>
              <Part p={p} number={q.number} k={k} />
              <PartTail p={p} k={k} />
            </Fragment>
          ))}
        </Fragment>
      ))}
    </>
  );
}

function Scheme({ c }: { c: DesignContext }) {
  const k = c.k;
  const mark = { width: 46, borderLeftWidth: 0.6, borderColor: BLUE, textAlign: "center" as const, fontWeight: "bold" as const, paddingVertical: 4 };
  return c.content.questions.map((q) => (
    <View key={q.number} style={{ marginBottom: 14 }}>
      {q.markScheme.map((m, i) => (
        <Fragment key={i}>
        <NeedsRoom height={150} />
        <View wrap={!schemeEntry(q, m).held} style={{ marginBottom: 10, borderWidth: 1, borderColor: INK }}>
          <View style={{ flexDirection: "row", backgroundColor: TINT }} wrap={false}>
            <Text style={{ width: 40, padding: 6, fontWeight: "bold", fontSize: 10 * k, lineHeight: 1.35 }}>{`${q.number}${q.parts.length > 1 ? plainLabel(m.label) : ""}`}</Text>
            <Text style={{ flex: 1, padding: 6, paddingLeft: 0, fontSize: 9 * k, lineHeight: 1.4, fontWeight: "bold" }}>{schemeEntry(q, m).text}</Text>
            <Text style={{ ...mark, fontSize: 11 * k, paddingVertical: 6, lineHeight: 1.3 }}>{m.marks}</Text>
          </View>
          {(m.levels ?? []).map((l) => (
            <View key={l.level} wrap={bulk(l.descriptor) > 1000} style={{ flexDirection: "row", borderTopWidth: 0.6, borderColor: BLUE }}>
              <Text style={{ width: 62 * k, padding: 6, fontSize: 9 * k, lineHeight: 1.35, fontWeight: "bold" }}>{l.level}</Text>
              <Text style={{ flex: 1, padding: 6, paddingLeft: 0, fontSize: 9 * k, lineHeight: 1.45 }}>{l.descriptor}</Text>
              <Text style={{ ...mark, fontSize: 9 * k }}>{l.marks}</Text>
            </View>
          ))}
          {m.guidance.map((g, j) => {
            const line = splitCredit(g);
            return (
              <View key={j} style={{ flexDirection: "row", borderTopWidth: 0.6, borderColor: BLUE }} wrap={bulk(g) > 1000}>
                <Text style={{ flex: 1, paddingVertical: 4, paddingHorizontal: 6, marginLeft: 40, paddingLeft: 0, fontSize: 9 * k, lineHeight: 1.45, color: line.denied ? BLUE : INK }}>{line.text}</Text>
                <Text style={{ ...mark, fontSize: 9 * k }}>{line.marks ?? ""}</Text>
              </View>
            );
          })}
          {m.listings?.length ? <View style={{ paddingHorizontal: 8 }}><Code of={m.listings} k={k} /></View> : null}
        </View>
        </Fragment>
      ))}
      {q.modelAnswer ? (
        <View style={{ marginBottom: 6 }}>
          <Text style={{ fontWeight: "bold", color: BLUE, fontSize: 9.4 * k, marginBottom: 3 }} minPresenceAhead={40}>{`Model answer, question ${q.number}`}</Text>
          {paragraphs(q.modelAnswer).map((p, i) => <Text key={i} style={{ fontSize: 9.4 * k, marginBottom: 4 }}>{p}</Text>)}
        </View>
      ) : null}
    </View>
  ));
}

export const datum: Design = {
  paper: (c) => (
    <>
      <Page size="A4" style={pageStyle(c.k)}>
        <Sheet c={c} label={c.content.title} end />
        <Flow size={10 * c.k} lineHeight={1.5}>
          <Head c={c} />
          <Notes c={c} />
          <Sources c={c} />
          <Questions c={c} />
        </Flow>
      </Page>
    </>
  ),
  scheme: (c) => (
    <Page size="A4" style={pageStyle(c.k)}>
      <Sheet c={c} label={`Mark scheme: ${c.content.title}`} />
      <Flow size={10 * c.k} lineHeight={1.5}>
        <Head c={c} scheme />
        <Scheme c={c} />
        <Text style={{ fontWeight: "bold" }}>{`Total: ${c.content.totalMarks} ${markWord(c.content.totalMarks)}`}</Text>
      </Flow>
    </Page>
  ),
};
