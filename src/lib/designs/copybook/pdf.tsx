import { Fragment } from "react";
import { Circle, Page, Path, Svg, View } from "@react-pdf/renderer";
import { Text } from "@/lib/export/text";
import { bulk, A4, Crest, EndMark, Flow, Gap, Hold, Listings, Ruled, Tables, face, fit, NewPage, OpenTogether, schemeEntry, shortPart, markWord, paragraphs, passages, plainLabel, printQuestion, splitCredit, type Design, type DesignContext, type PrintPart, heldLines } from "../kit";
import { breakLines } from "../measure";

const INK = "#1A1917";
const COVER = "#F3B82E";
const RED = "#C8322B";
const FEINT = "#8FB3CF";
const MARGIN = 88;
const BODY = 102;
const RIGHT = 46;
const WIDTH = A4.width - BODY - RIGHT;

const slab = { fontFamily: face("BesleyBlack") };
const clarendon = { fontFamily: face("Besley") };

const table = (k: number) => ({
  outer: { marginTop: 9, marginBottom: 12 },
  caption: { ...clarendon, fontWeight: "bold" as const, fontSize: 10.5 * k, lineHeight: 1.3, marginBottom: 5 },
  headRow: { borderBottomWidth: 1.6, borderColor: RED },
  headCell: { ...clarendon, fontWeight: "bold" as const, fontSize: 9.6 * k, lineHeight: 1.3, paddingBottom: 4, paddingHorizontal: 6 },
  row: { borderBottomWidth: 0.8, borderColor: FEINT },
  cell: { fontSize: 10.4 * k, lineHeight: 1.35, paddingVertical: 4.5, paddingHorizontal: 6 },
  divider: { borderLeftWidth: 0.8, borderColor: FEINT },
});

function Code({ of, k }: { of: Parameters<typeof Listings>[0]["of"]; k: number }) {
  return <Listings of={of} size={8.6 * k} title={{ ...clarendon, fontWeight: "bold", fontSize: 10.5 * k, marginBottom: 4 }} frame={{ borderTopWidth: 1.6, borderBottomWidth: 0.8, borderColor: RED, paddingVertical: 6 }} gutter={{ color: RED }} />;
}

function pageStyle(k: number) {
  return { fontFamily: face("Literata"), fontSize: 11.2 * k, color: INK, paddingLeft: BODY, paddingRight: RIGHT, paddingTop: 78, paddingBottom: 62 };
}

function Leaf({ label, end }: { label: string; end?: boolean }) {
  return (
    <>
      <View fixed style={{ position: "absolute", top: 0, bottom: 0, left: MARGIN, width: 1.1, backgroundColor: RED }} />
      <View fixed style={{ position: "absolute", top: 54, left: 0, right: 0, height: 3, borderTopWidth: 0.8, borderBottomWidth: 0.8, borderColor: RED }} />
      <Text fixed style={{ ...clarendon, position: "absolute", top: 33, left: BODY, width: WIDTH, fontSize: 9.4, maxLines: 1, textOverflow: "ellipsis" }}>{label}</Text>
      <Text fixed style={{ ...slab, position: "absolute", bottom: 26, left: 0, width: MARGIN - 12, textAlign: "right", fontSize: 12 }} render={({ pageNumber }) => `${pageNumber}`} />
      {end ? <EndMark style={{ ...clarendon, bottom: 27, left: BODY, fontSize: 10 }}>The end</EndMark> : null}
    </>
  );
}

function Margin({ children, top = 0 }: { children: React.ReactNode; top?: number }) {
  return <View style={{ position: "absolute", left: -BODY + 14, top, width: MARGIN - 26, alignItems: "flex-end" }}>{children}</View>;
}

function notched(w: number, h: number, inset: number, r: number) {
  const a = inset;
  const x = w - inset;
  const y = h - inset;
  return `M${a + r} ${a}H${x - r}A${r} ${r} 0 0 0 ${x} ${a + r}V${y - r}A${r} ${r} 0 0 0 ${x - r} ${y}H${a + r}A${r} ${r} 0 0 0 ${a} ${y - r}V${a + r}A${r} ${r} 0 0 0 ${a + r} ${a}Z`;
}

function Label({ c, width, height, title, scheme }: { c: DesignContext; width: number; height: number; title: string; scheme?: boolean }) {
  const small = height < 260;
  return (
    <View style={{ width, height }}>
      <Svg width={width} height={height} style={{ position: "absolute", top: 0, left: 0 }}>
        <Path d={notched(width, height, 1.2, 20)} fill="#FFFFFF" stroke={INK} strokeWidth={2.4} />
        <Path d={notched(width, height, 7, 18)} fill="none" stroke={INK} strokeWidth={0.8} />
      </Svg>
      <View style={{ flex: 1, paddingHorizontal: 30, paddingTop: small ? 21 : 30, paddingBottom: small ? 18 : 27, alignItems: "center" }}>
        {c.crest && !small ? <View style={{ marginBottom: 7 }}><Crest src={c.crest} size={44} /></View> : null}
        {c.school ? <Text style={{ ...clarendon, fontWeight: "bold", fontSize: small ? 9.5 : 12, lineHeight: 1.3, marginBottom: small ? 4 : 10, textAlign: "center" }}>{c.school}</Text> : null}
        <Text style={{ ...slab, fontSize: small ? fit(title, [[34, 19], [70, 16]], 13) : fit(title, [[22, 34], [44, 27], [80, 21]], 17), lineHeight: 1.16, textAlign: "center" }}>{title}</Text>
        <Text style={{ ...clarendon, fontSize: small ? 10 : 13, lineHeight: 1.35, marginTop: small ? 5 : 10, textAlign: "center" }}>{scheme ? `${c.subject} mark scheme` : c.subject}</Text>
        <View style={{ flexGrow: 1 }} />
        {scheme ? null : (
          <View style={{ width: "100%", flexDirection: small ? "row" : "column" }}>
            {(small ? [["Name", 2.2], ["Class", 1], ["Date", 1]] : [["Name", 0], ["Class", 0], ["Date", 0]]).map(([label, flex], i) => (
              <View key={label} style={{ flexDirection: "row", alignItems: "flex-end", flex: small ? (flex as number) : undefined, marginLeft: small && i ? 10 : 0, height: small ? 22 : 30 }}>
                <Text style={{ ...clarendon, fontSize: small ? 9.6 : 12, lineHeight: 1.2, width: small ? undefined : 48, marginRight: 6 }}>{label}</Text>
                <View style={{ flex: 1, borderBottomWidth: 1, borderColor: INK, height: 16 }} />
              </View>
            ))}
          </View>
        )}
      </View>
    </View>
  );
}

function CoverPage({ c }: { c: DesignContext }) {
  const spine = 40;
  const w = A4.width - spine;
  return (
    <Page size="A4" style={{ fontFamily: face("Literata"), color: INK, backgroundColor: COVER, lineHeight: 1.4 }}>
      <View style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: spine, backgroundColor: INK }} />
      <View fixed style={{ position: "absolute", left: spine, top: 0 }}>
      <Svg width={w} height={A4.height}>
        <Path d={notched(w, A4.height, 24, 26)} fill="none" stroke={INK} strokeWidth={3} />
        <Path d={notched(w, A4.height, 31, 24)} fill="none" stroke={INK} strokeWidth={0.9} />
        {[[24, 24], [w - 24, 24], [24, A4.height - 24], [w - 24, A4.height - 24]].map(([x, y], i) => <Circle key={i} cx={x} cy={y} r={8} fill={INK} />)}
      </Svg>
      </View>
      <View style={{ position: "absolute", left: spine + (w - 394) / 2, top: 128 }}>
        <Label c={c} width={394} height={322} title={c.content.title} />
      </View>
      <View style={{ position: "absolute", left: spine + (w - 394) / 2, width: 394, top: 486 }}>
        <Text style={{ ...slab, fontSize: 21, lineHeight: 1.2, textAlign: "center" }}>{`${c.content.totalMarks} ${markWord(c.content.totalMarks)} in ${c.content.minutes} minutes`}</Text>
        <Text style={{ ...clarendon, fontSize: 10.5, lineHeight: 1.4, textAlign: "center", marginTop: 7 }}>{c.content.unitLabel}</Text>
      </View>
      <View style={{ position: "absolute", left: spine + (w - 394) / 2, width: 394, bottom: 66, borderTopWidth: 0.9, borderColor: INK, paddingTop: 13 }}>
        {c.content.instructions.map((t, i) => <Text key={i} style={{ fontSize: 11.2, lineHeight: 1.42, marginBottom: 4, textAlign: "center" }}>{t}</Text>)}
      </View>
    </Page>
  );
}

function SmallCover({ c, scheme }: { c: DesignContext; scheme?: boolean }) {
  return (
    <View style={{ marginLeft: -BODY, marginRight: -RIGHT, marginTop: -78, marginBottom: 20 }}>
      <View style={{ backgroundColor: COVER, paddingVertical: 24, alignItems: "center" }}>
        <View style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 26, backgroundColor: INK }} />
        <View style={{ marginLeft: 26 }}><Label c={c} width={452} height={(scheme ? (c.school ? 104 : 92) : 150) + (c.content.title.length > 70 ? 24 : 0)} title={c.content.title} scheme={scheme} /></View>
      </View>
      <View style={{ marginLeft: BODY, marginRight: RIGHT, marginTop: 14 }}>
        <Text style={{ ...slab, fontSize: 13, lineHeight: 1.3 }}>{`${c.content.totalMarks} ${markWord(c.content.totalMarks)} in ${c.content.minutes} minutes`}</Text>
        <Text style={{ ...clarendon, fontSize: 9.6, lineHeight: 1.4, marginTop: 2 }}>{c.content.unitLabel}</Text>
        {scheme ? null : c.content.instructions.map((t, i) => <Text key={i} style={{ fontSize: 10.6 * c.k, marginTop: i ? 2 : 8 }}>{t}</Text>)}
      </View>
    </View>
  );
}

function Reading({ c }: { c: DesignContext }) {
  const k = c.k;
  const size = 11.4 * k;
  return c.content.caseStudies.map((cs, i) => {
    const lines: { text: string; last: boolean }[] = [];
    for (const p of cs.body.flatMap(passages)) {
      const broken = breakLines(p, "Literata-Regular", size, WIDTH - 6);
      broken.forEach((text, j) => lines.push({ text, last: j === broken.length - 1 }));
    }
    return (
      <Fragment key={i}>
        <View>
          <Text style={{ ...slab, fontSize: 20 * k, lineHeight: 1.2, marginBottom: 12 }} minPresenceAhead={90}>{cs.title}</Text>
          {lines.map((line, j) => (
            <View key={j} wrap={false} style={{ height: size * 1.62, marginBottom: line.last ? size * 0.62 : 0 }}>
              {(j + 1) % 5 === 0 ? <Margin><Text style={{ ...clarendon, fontSize: 9.4 * k, lineHeight: 1.9, color: RED }}>{j + 1}</Text></Margin> : null}
              <Text style={{ fontSize: size, lineHeight: 1.5, width: WIDTH + 30 }}>{line.text}</Text>
            </View>
          ))}
          <Tables of={cs} look={table(k)} columns={c.large ? 4 : 5} />
        </View>
        <Gap size={26} />
      </Fragment>
    );
  });
}

function Number({ children, k }: { children: string; k: number }) {
  return <Text style={{ ...slab, fontSize: 15 * k, lineHeight: 1.12 }}>{children}</Text>;
}

function Lines({ n, k }: { n: number; k: number }) {
  return <Ruled n={n} height={24 * k} color={FEINT} weight={0.9} style={{ marginLeft: -BODY, marginRight: -RIGHT }} />;
}

function Part({ p, number, k }: { p: PrintPart; number: number; k: number }) {
  return (
      <Hold when={shortPart(p)}>
        <View style={{ minHeight: 34 * k }}>
          <Margin top={-1}>
            <Number k={k}>{`${number}${plainLabel(p.label)}`}</Number>
            <Text style={{ ...clarendon, fontSize: Math.min(9.4 * k, 11), lineHeight: 1.3, color: RED, marginTop: 2 }}>{`${p.marks} ${markWord(p.marks)}`}</Text>
          </Margin>
          <Text>{p.ask}</Text>
          {p.options.map((o) => (
            <View key={o.letter} style={{ flexDirection: "row", marginTop: 5 }}>
              <Text style={{ ...clarendon, fontWeight: "bold", width: 22 * k }}>{o.letter}</Text>
              <Text style={{ flex: 1 }}>{o.text}</Text>
            </View>
          ))}
          {p.options.length ? (
            <View style={{ flexDirection: "row", alignItems: "center", marginTop: 9 }}>
              <Text style={{ ...clarendon, fontSize: 10 * k, marginRight: 8 }}>Answer</Text>
              <View style={{ width: 28 * k, height: 24 * k, borderWidth: 1.1, borderColor: INK }} />
            </View>
          ) : null}
        </View>
        <Lines n={heldLines(p.lines, HELD)} k={k} />
      </Hold>
  );
}

const HELD = 3;

function PartTail({ p, k }: { p: PrintPart; k: number }) {
  return (
    <>
      <Lines n={p.lines - heldLines(p.lines, HELD)} k={k} />
      <Gap size={20} />
    </>
  );
}

function Questions({ c }: { c: DesignContext }) {
  const k = c.k;
  return (
    <>
      {c.content.questions.map(printQuestion).map((q) => (
        <Fragment key={q.number}>
          {q.newPage ? <NewPage /> : null}
          <OpenTogether q={q} lead={q.stem || q.hasExtras ? (
            <View style={{ marginBottom: 14 }}>
              <Margin top={-1}><Number k={k}>{`${q.number}`}</Number></Margin>
              <Text>{q.stem ?? q.topic}</Text>
              <Tables of={q.source} look={table(k)} columns={c.large ? 4 : 5} />
              <Code of={q.source.listings} k={k} />
            </View>
          ) : null}>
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

function Tick({ marks, k }: { marks: number; k: number }) {
  return (
    <View style={{ flexDirection: "row", alignItems: "center" }}>
      <Svg width={14 * k} height={12 * k} viewBox="0 0 14 12"><Path d="M1.2 6.6L4.8 10.4L12.8 1.2" stroke={RED} strokeWidth={2} fill="none" strokeLinecap="round" strokeLinejoin="round" /></Svg>
      <Text style={{ ...clarendon, fontWeight: "bold", color: RED, fontSize: 11 * k, lineHeight: 1.2, marginLeft: 5 }}>{marks}</Text>
    </View>
  );
}

function Scheme({ c }: { c: DesignContext }) {
  const k = c.k;
  return c.content.questions.map((q) => (
    <View key={q.number} style={{ marginBottom: 14 }}>
      {q.markScheme.map((m, i) => (
        <View key={i} wrap={!schemeEntry(q, m).held} style={{ marginBottom: 15 }}>
          <View style={{ minHeight: 32 * k, marginBottom: 5 }} minPresenceAhead={40}>
            <Margin top={-1}>
              <Number k={k}>{`${q.number}${q.parts.length > 1 ? plainLabel(m.label) : ""}`}</Number>
              <Text style={{ ...clarendon, fontSize: Math.min(9.4 * k, 11), lineHeight: 1.3, color: RED, marginTop: 2 }}>{`${m.marks} ${markWord(m.marks)}`}</Text>
            </Margin>
            <Text style={{ fontWeight: "bold", fontSize: 10.8 * k }}>{schemeEntry(q, m).text}</Text>
          </View>
          {(m.levels ?? []).map((l) => (
            <View key={l.level} wrap={bulk(l.descriptor) > 1000} style={{ marginBottom: 7 }}>
              <Margin top={1}><Text style={{ ...clarendon, fontWeight: "bold", fontSize: 10.5 * k, lineHeight: 1.3, color: RED }}>{l.marks}</Text></Margin>
              <Text style={{ fontSize: 10.6 * k }}><Text style={{ ...clarendon, fontWeight: "bold" }}>{`${l.level}  `}</Text>{l.descriptor}</Text>
            </View>
          ))}
          {m.guidance.map((g, j) => {
            const line = splitCredit(g);
            return (
              <View key={j} style={{ marginBottom: 4 }}>
                {line.marks !== undefined ? <Margin top={2}><Tick marks={line.marks} k={k} /></Margin> : null}
                <Text style={{ fontSize: 10.8 * k, color: line.denied ? RED : INK }}>{line.text}</Text>
              </View>
            );
          })}
          <Code of={m.listings} k={k} />
        </View>
      ))}
      {q.modelAnswer ? (
        <View style={{ marginBottom: 14 }}>
          <Text style={{ ...clarendon, fontWeight: "bold", fontSize: 11 * k, marginBottom: 2 }} minPresenceAhead={40}>Model answer</Text>
          {paragraphs(q.modelAnswer).map((p, n) => (
            <View key={n} style={{ marginBottom: 7 }}>
              {breakLines(p, "Literata-Regular", 10.8 * k, WIDTH - 6).map((line, j) => (
                <View key={j} wrap={false} style={{ height: 20 * k, borderBottomWidth: 0.7, borderColor: FEINT, justifyContent: "flex-end" }}>
                  <Text style={{ fontSize: 10.8 * k, lineHeight: 1.3, width: WIDTH + 30 }}>{line}</Text>
                </View>
              ))}
            </View>
          ))}
        </View>
      ) : null}
    </View>
  ));
}

export const copybook: Design = {
  paper: (c) => {
    const compact = c.content.totalMarks <= 20 && c.content.questions.length <= 8;
    const apart = !compact && c.content.caseStudies.length > 0 && c.apart;
    return (
      <>
        {compact ? null : <CoverPage c={c} />}
        <Page size="A4" id={apart ? "sources" : "questions"} style={pageStyle(c.k)}>
          <Leaf label={compact ? "" : c.content.title} end={!apart} />
          <Flow size={11.2 * c.k} lineHeight={1.5}>
            {compact ? <SmallCover c={c} /> : null}
            <Reading c={c} />
            {!apart ? <Questions c={c} /> : null}
          </Flow>
        </Page>
        {apart ? (
          <Page size="A4" style={pageStyle(c.k)}>
            <Leaf label={c.content.title} end />
            <Flow size={11.2 * c.k} lineHeight={1.5}><Questions c={c} /></Flow>
          </Page>
        ) : null}
      </>
    );
  },
  scheme: (c) => (
    <Page size="A4" style={pageStyle(c.k)}>
      <Leaf label={`Mark scheme: ${c.content.title}`} />
      <Flow size={11.2 * c.k} lineHeight={1.5}>
        <SmallCover c={c} scheme />
        <Scheme c={c} />
      </Flow>
    </Page>
  ),
};
