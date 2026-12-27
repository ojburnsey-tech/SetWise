import { Fragment, type ReactNode } from "react";
import { Image as PdfImage, Page, StyleSheet, Text, View } from "@react-pdf/renderer";
import { Fields } from "./fields";
import { FigureViews } from "@/lib/figures/print";
import { EndMark, Gap, NeedsRoom, NewPage, Ruled, bulk, clip, columnWeights, leadHeight, narrowEnough, numeric, openingHeight, paragraphs, printQuestion, schemeEntry, splitCredit, type PrintPart, type PrintQuestion } from "@/lib/designs/kit";
import { answerRoom, spaceHeight, takeSpace, type AnswerRoom } from "@/lib/papers/space";
import { NOT_OFFICIAL, codeLines, listingTitle, partTotal, printTables, type Exhibits, type Listing } from "@/lib/papers/types";
import type { TemplateStyle } from "@/lib/templates";
import type { PdfOptions } from "./pdf";

export type Setting = { tight: number; apart: boolean; trim: number };

const INK = "#111111";
const LINE_HEIGHT = [23, 21.5, 20];
const LEADING = [1.42, 1.36, 1.3];
const EASE = [1, 0.8, 0.65];
const MOST_HELD = 470;
const PAGE_ROOM = 600;
const LOOSE = 3;

const FAMILY: Partial<Record<TemplateStyle["bodyFont"], string>> = { Helvetica: "LiberationSans", "Times-Roman": "LiberationSerif" };

export function makeStyles(o: PdfOptions, tight = 0) {
  const s = o.enlarged ? 16 / 11 : 1;
  const ease = EASE[tight];
  const stack = (font: TemplateStyle["bodyFont"]) => [FAMILY[font] ?? font, "Symbols"];
  const body = stack(o.style.bodyFont);
  const head = { fontFamily: stack(o.style.headingFont), fontWeight: o.style.headingWeight } as const;
  const strong = { fontFamily: body, fontWeight: "bold" } as const;
  const accent = o.style.accent;
  const cell = { borderRightWidth: 0.9, borderBottomWidth: 0.9, borderColor: INK, paddingTop: 4.5, paddingBottom: 3.5, paddingHorizontal: 6, fontSize: 10 * s, lineHeight: 1.25 } as const;
  return {
    scale: s,
    ease,
    leading: LEADING[tight],
    lineHeight: LINE_HEIGHT[tight] * s,
    number: 24 * s,
    label: 25 * s,
    marks: 36 * s,
    strong,
    ...StyleSheet.create({
      page: { paddingTop: 46, paddingBottom: 66, paddingHorizontal: 54, fontFamily: body, fontSize: 11 * s, color: INK },
      flow: { fontSize: 11 * s, lineHeight: LEADING[tight] },
      school: { ...strong, fontSize: 10 * s, lineHeight: 1.3, marginBottom: 6 },
      kicker: { fontSize: 9 * s, lineHeight: 1.3, letterSpacing: 0.6, color: accent },
      title: { ...head, fontSize: 20 * s, lineHeight: 1.2, marginTop: 4, color: accent },
      unit: { ...head, fontSize: 13 * s, lineHeight: 1.3, marginTop: 2 },
      meta: { ...strong, fontSize: 10.5 * s, lineHeight: 1.3, marginTop: 6 },
      rule: { height: 1.5, backgroundColor: INK, marginTop: 10, marginBottom: 12 },
      box: { borderWidth: 0.9, borderColor: INK, paddingTop: 9, paddingBottom: 7, paddingHorizontal: 11, marginTop: 10 },
      boxHead: { ...strong, marginBottom: 3 },
      point: { flexDirection: "row", marginBottom: 2 },
      dot: { width: 12 * s },
      sourceTitle: { ...head, fontSize: 13 * s, lineHeight: 1.25, marginBottom: 6, color: accent },
      para: { marginBottom: 7 * ease },
      caption: { ...strong, fontSize: 10 * s, lineHeight: 1.3, marginBottom: 5 },
      table: { borderTopWidth: 0.9, borderLeftWidth: 0.9, borderColor: INK, marginBottom: 10 },
      row: { flexDirection: "row" },
      cell,
      headCell: { ...cell, ...strong },
      footer: { position: "absolute", left: 54, right: 54, fontSize: 8 * s, color: "#4A4F58" },
      listing: { borderWidth: 0.6, borderColor: "#999999", padding: 7, marginBottom: 8 },
      code: { fontFamily: "Code", fontSize: 8.5 * s, lineHeight: 1.35 },
      small: { fontSize: 10 * s, lineHeight: LEADING[tight] - 0.04 },
      level: { flexDirection: "row", borderBottomWidth: 0.5, borderColor: "#8A8F98", paddingVertical: 4 },
      levelHead: { flexDirection: "row", borderBottomWidth: 0.9, borderColor: INK, paddingBottom: 3 },
      model: { padding: 9, paddingBottom: 5, backgroundColor: "#F1F2F4" },
    }),
  };
}

type S = ReturnType<typeof makeStyles>;

const TURN = "[Turn over";

function Footer({ s, label, more }: { s: S; label: string; more?: boolean }) {
  return (
    <>
      {more === undefined ? null : <EndMark style={{ ...s.footer, ...s.strong, bottom: 42, textAlign: "right", color: INK }} turn={TURN}>{more ? TURN : ""}</EndMark>}
      {more === false ? <EndMark style={{ ...s.footer, ...s.strong, bottom: 42, textAlign: "center", color: INK }}>THIS IS THE END OF THE QUESTION PAPER</EndMark> : null}
      <View style={{ ...s.footer, bottom: 26, flexDirection: "row" }} fixed>
        <Text style={{ flex: 1, paddingRight: 16 }}>{clip(label, s.scale > 1 ? 60 : 90)}</Text>
        <Text style={{ width: s.footer.fontSize * 9, textAlign: "right" }} render={({ pageNumber, totalPages }) => `Page ${pageNumber} of ${totalPages}`} />
      </View>
      <Text fixed style={{ ...s.footer, bottom: 13, fontSize: 7 * s.scale }}>{NOT_OFFICIAL}</Text>
    </>
  );
}

function Cover({ o, s, heading, pupil }: { o: PdfOptions; s: S; heading: string; pupil?: boolean }) {
  const c = o.content;
  const crest = o.branding?.crestOnPapers !== false && o.branding?.crest;
  return (
    <View>
      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" }}>
        <View style={{ flex: 1, paddingRight: crest ? 16 : 0 }}>
          {o.branding?.schoolName ? <Text style={s.school}>{o.branding.schoolName}</Text> : null}
          <Text style={s.kicker}>{`${o.levelLabel} ${o.subjectLabel}`.toUpperCase()}</Text>
          <Text style={s.unit}>{c.unitLabel}</Text>
          <Text style={s.title}>{heading}</Text>
          <Text style={s.meta}>{`Time: ${c.minutes} minutes      Total marks: ${c.totalMarks}`}</Text>
        </View>
        {crest ? <PdfImage style={{ width: 50, height: 50, objectFit: "contain" }} src={crest} /> : null}
      </View>
      <View style={s.rule} />
      {pupil ? <Fields total={c.totalMarks} scale={s.scale} strong={s.strong} /> : null}
    </View>
  );
}

function Points({ of, s }: { of: string[]; s: S }) {
  return of.map((t, i) => (
    <View key={i} style={s.point}>
      <Text style={s.dot}>•</Text>
      <Text style={{ flex: 1 }}>{t}</Text>
    </View>
  ));
}

const DOTS = "#777C85";
const BULLET = /^\s*•\s+/;

function Wording({ text, s }: { text: string; s: S }) {
  const lines = text.split("\n");
  if (!lines.some((line) => BULLET.test(line)) || takeSpace(text).placed) return <Text>{text}</Text>;
  const blocks = lines.reduce<{ point: boolean; text: string }[]>((out, line) => {
    const point = BULLET.test(line);
    const last = out.at(-1);
    if (!point && last && !last.point) last.text += `\n${line}`;
    else out.push({ point, text: line.replace(BULLET, "") });
    return out;
  }, []);
  return blocks.map((block, i) => (block.point ? <Points key={i} of={[block.text]} s={s} /> : <Text key={i} style={{ marginBottom: 2 }}>{block.text}</Text>));
}

function Tables({ of, s, columns }: { of: Exhibits; s: S; columns: number }) {
  const limit = columns >= 5 && narrowEnough(of, 74) ? 8 : columns;
  return (
    <>
      {printTables(of, limit).map((table, index) => {
        const weights = columnWeights(table);
        const centred = table.columns.map((_, i) => i > 0 && table.rows.every((row) => numeric(row[i] ?? "")));
        const blank = table.rows.some((row) => row.some((cell) => !cell.trim()));
        const place = (i: number) => ({ flexGrow: weights[i], flexShrink: 1, flexBasis: 0, textAlign: centred[i] ? "center" as const : "left" as const });
        return (
          <View key={index} wrap={table.rows.length > 12}>
            <NeedsRoom height={90} />
            {table.caption ? <Text style={s.caption}>{table.caption}</Text> : null}
            <View style={s.table}>
              {table.columns.some(Boolean) ? (
                <View wrap={false} style={s.row}>
                  {table.columns.map((head, i) => <Text key={i} style={{ ...s.headCell, ...place(i) }}>{head}</Text>)}
                </View>
              ) : null}
              {table.rows.map((row, r) => (
                <View key={r} wrap={false} style={{ ...s.row, minHeight: blank ? 24 * s.scale : 0 }}>
                  {table.columns.map((_, i) => <Text key={i} style={{ ...s.cell, ...place(i) }}>{row[i] ?? ""}</Text>)}
                </View>
              ))}
            </View>
          </View>
        );
      })}
      <FigureViews of={of} caption={s.caption} size={Number(s.cell.fontSize)} />
    </>
  );
}

function Listings({ of, s }: { of?: Listing[]; s: S }) {
  return (of ?? []).map((listing, index) => (
    <View key={index} wrap={codeLines(listing).length > 30} style={{ marginTop: 4 }}>
      <Text style={s.caption} minPresenceAhead={40}>{listingTitle(listing)}</Text>
      <View style={s.listing}>
        {codeLines(listing).map((line, k) => <Text key={k} style={s.code}>{line}</Text>)}
      </View>
    </View>
  ));
}

function Choices({ p, s }: { p: PrintPart; s: S }) {
  const size = 10 * s.scale;
  return p.options.map((option) => (
    <View key={option.letter} style={{ flexDirection: "row", marginTop: 5 }}>
      <View style={{ width: size, height: size, borderWidth: 0.9, borderColor: INK, marginTop: 2.5 * s.scale }} />
      <Text style={{ ...s.strong, width: 22 * s.scale, paddingLeft: 8 }}>{option.letter}</Text>
      <Text style={{ flex: 1, paddingLeft: 6 }}>{option.text}</Text>
    </View>
  ));
}

const opening = (lines: number) => (lines <= 3 ? lines : 2);

type Ask = PrintPart & { room: AnswerRoom };

const MOST_WORKING = 14;
const workingLines = (p: Ask) => Math.min(MOST_WORKING, Math.max(1, p.lines)) - (p.room === "working" ? 1 : 0);
const tailLines = (p: Ask) => (p.room === "lines" ? p.lines - opening(p.lines) : 0);

function Working({ p, s, inset, loose }: { p: Ask; s: S; inset: number; loose?: "start" | "rest" }) {
  const lines = workingLines(p);
  const room = loose === "start" ? LOOSE : loose === "rest" ? Math.max(0, lines - LOOSE) : lines;
  return (
    <View wrap={false} style={{ marginLeft: inset, paddingTop: room * s.lineHeight }}>
      {p.room === "working" && loose !== "start" ? (
        <View style={{ flexDirection: "row", justifyContent: "flex-end", alignItems: "flex-end", height: s.lineHeight }}>
          <Text style={{ marginBottom: -2 }}>Answer</Text>
          <View style={{ width: 170 * s.scale, marginLeft: 6, borderBottomWidth: 0.7, borderBottomStyle: "dotted", borderBottomColor: DOTS }} />
        </View>
      ) : null}
    </View>
  );
}

function Part({ p, s, number, loose }: { p: Ask; s: S; number?: number; loose?: boolean }) {
  const { text, placed } = takeSpace(p.ask);
  const inset = s.number + (p.label ? s.label : 0);
  const short = bulk(text) + p.options.reduce((sum, option) => sum + option.text.length + 60, 0) <= 1100 && (!placed || bulk(text) / 85 + spaceHeight(placed.space, placed.lines) / 16 < 28);
  return (
    <View wrap={!short}>
      <View style={{ flexDirection: "row" }}>
        <Text style={{ ...s.strong, width: s.number }}>{number ?? ""}</Text>
        {p.label ? <Text style={{ width: s.label }}>{p.label}</Text> : null}
        <View style={{ flex: 1 }}>
          <Wording text={p.ask} s={s} />
          <Choices p={p} s={s} />
        </View>
        <Text style={{ ...s.strong, width: s.marks, textAlign: "right", alignSelf: placed ? "flex-start" : "flex-end" }}>{`[${p.marks}]`}</Text>
      </View>
      {p.lines && p.room !== "lines" ? <Working p={p} s={s} inset={inset} loose={loose ? "start" : undefined} /> : <Lines n={opening(p.lines)} s={s} inset={inset} />}
    </View>
  );
}

function Lines({ n, s, inset }: { n: number; s: S; inset: number }) {
  return <Ruled n={n} height={s.lineHeight} color={DOTS} weight={0.7} style={{ marginLeft: inset, borderBottomStyle: "dotted" }} />;
}

function Lead({ q, s, columns }: { q: PrintQuestion; s: S; columns: number }) {
  return (
    <View style={{ flexDirection: "row" }}>
      <Text style={{ ...s.strong, width: s.number }}>{q.number}</Text>
      <View style={{ flex: 1 }}>
        {q.stem ? <View style={{ marginBottom: 7 }}><Wording text={q.stem} s={s} /></View> : null}
        <Tables of={q.source} s={s} columns={columns} />
        <Listings of={q.source.listings} s={s} />
      </View>
    </View>
  );
}

function QuestionBlock({ q, s, columns, last, subject }: { q: PrintQuestion; s: S; columns: number; last: boolean; subject: string }) {
  const led = Boolean(q.stem || q.hasExtras);
  const lead = led ? leadHeight(q, s.scale) : 0;
  const parts: Ask[] = q.parts.map((p) => ({ ...p, room: answerRoom(subject, p.ask) }));
  const working = parts[0].lines && parts[0].room !== "lines" ? workingLines(parts[0]) * s.lineHeight : 0;
  const together = lead + openingHeight(q, s.scale);
  const joined = led && together <= MOST_HELD;
  const loose = joined && working > LOOSE * s.lineHeight && together + working > PAGE_ROOM;
  const held = lead <= PAGE_ROOM;
  return parts.map((p, i) => (
    <Fragment key={p.label}>
      {i || !led ? <Part p={p} s={s} number={i ? undefined : q.number} /> : joined ? (
        <View wrap={false}>
          <Lead q={q} s={s} columns={columns} />
          <Part p={p} s={s} loose={loose} />
        </View>
      ) : (
        <>
          {held ? null : <NeedsRoom height={170} />}
          <View wrap={!held}><Lead q={q} s={s} columns={columns} /></View>
          <Part p={p} s={s} />
        </>
      )}
      {!i && loose ? <Working p={p} s={s} inset={s.number + (p.label ? s.label : 0)} loose="rest" /> : null}
      <Lines n={tailLines(p)} s={s} inset={s.number + (p.label ? s.label : 0)} />
      {last && i === parts.length - 1 ? null : <Gap size={(i === parts.length - 1 ? 24 : 15) * s.ease} />}
    </Fragment>
  ));
}

export function PaperPages({ o, s, apart: wanted }: { o: PdfOptions; s: S; apart: boolean }) {
  const c = o.content;
  const columns = o.enlarged ? 4 : 5;
  const apart = wanted && c.caseStudies.length > 0;
  const questions = c.questions.map(printQuestion);
  const asked = questions.map((q, i) => (
    <Fragment key={q.number}>
      {q.newPage ? <NewPage /> : null}
      <QuestionBlock q={q} s={s} columns={columns} last={i === questions.length - 1} subject={o.subjectLabel} />
    </Fragment>
  ));
  return (
    <>
      <Page size="A4" id={apart ? "sources" : "questions"} style={s.page}>
        <Footer s={s} label={c.title} more={apart} />
        <View style={s.flow}>
          <Cover o={o} s={s} heading={c.title} pupil />
          <View style={s.box} wrap={false}>
            <Text style={s.boxHead}>Instructions to candidates</Text>
            <Points of={c.instructions} s={s} />
          </View>
          <Gap size={18 * s.ease} />
          {c.caseStudies.map((cs, i) => {
            const body = cs.body.flatMap(paragraphs);
            return (
              <Fragment key={i}>
                <View wrap={bulk(body[0] ?? "") > 900}>
                  <Text style={s.sourceTitle}>{cs.title}</Text>
                  {body.slice(0, 1).map((p) => <Text key={p} style={s.para}>{p}</Text>)}
                </View>
                {body.slice(1).map((p, j) => <Text key={j} style={s.para}>{p}</Text>)}
                <Gap size={2} />
                <Tables of={cs} s={s} columns={columns} />
                {apart && i === c.caseStudies.length - 1 ? null : <Gap size={14 * s.ease} />}
              </Fragment>
            );
          })}
          {apart ? null : asked}
        </View>
      </Page>
      {apart ? (
        <Page size="A4" id="questions" style={s.page}>
          <Footer s={s} label={c.title} more={false} />
          <View style={s.flow}>{asked}</View>
        </Page>
      ) : null}
    </>
  );
}

function SchemeRow({ s, name, marks, children }: { s: S; name?: string; marks?: string; children: ReactNode }) {
  return (
    <View style={{ flexDirection: "row" }}>
      <Text style={{ ...s.strong, width: s.number + s.label }}>{name ?? ""}</Text>
      <View style={{ flex: 1 }}>{children}</View>
      <Text style={{ ...s.strong, width: s.marks, textAlign: "right" }}>{marks ?? ""}</Text>
    </View>
  );
}

export function MarkSchemePages({ o, s }: { o: PdfOptions; s: S }) {
  const c = o.content;
  const inset = s.number + s.label;
  return (
    <Page size="A4" id="scheme" style={{ ...s.page, paddingBottom: 56 }}>
      <Footer s={s} label={`Mark scheme: ${c.title}`} />
      <View style={s.flow}>
        <Cover o={o} s={s} heading={`Mark scheme: ${c.title}`} />
        {c.questions.map((q) => (
          <Fragment key={q.number}>
            {q.markScheme.map((m) => {
              const { text, held } = schemeEntry(q, m);
              const levelled = Boolean(m.levels?.length);
              return (
                <Fragment key={m.label}>
                  <NeedsRoom height={levelled ? 170 : 110} />
                  <View wrap={levelled || !held}>
                    <SchemeRow s={s} name={`${q.number}${q.parts.length > 1 ? ` ${m.label}` : ""}`} marks={`[${m.marks}]`}>
                      <Text style={s.strong}>{text}</Text>
                    </SchemeRow>
                    <View style={{ marginLeft: inset, marginTop: 5 }}>
                      {m.levels && levelled ? (
                        <View style={{ marginBottom: 9 }}>
                          <View style={s.levelHead}>
                            {["Level", "Marks", "What the answer shows"].map((head, i) => <Text key={head} style={{ ...s.small, ...s.strong, ...(i > 1 ? { flex: 1 } : { width: 50 * s.scale }) }}>{head}</Text>)}
                          </View>
                          {m.levels.map((level) => (
                            <View key={level.level} wrap={bulk(level.descriptor) > 1000} style={s.level}>
                              <Text style={{ ...s.small, ...s.strong, width: 50 * s.scale }}>{level.level}</Text>
                              <Text style={{ ...s.small, width: 50 * s.scale }}>{level.marks}</Text>
                              <Text style={{ ...s.small, flex: 1 }}>{level.descriptor}</Text>
                            </View>
                          ))}
                        </View>
                      ) : null}
                      {levelled && m.guidance.length ? <><NeedsRoom height={62 * s.scale} /><Text style={{ ...s.small, ...s.strong, marginBottom: 3 }}>Points the answer may include</Text></> : null}
                      {m.guidance.map((line, i) => {
                        const credit = splitCredit(line);
                        return (
                          <View key={i} style={{ flexDirection: "row", marginBottom: 3 }}>
                            <Text style={{ ...s.small, width: 12 * s.scale }}>•</Text>
                            <Text style={{ ...s.small, flex: 1 }}>{credit.text}</Text>
                            <Text style={{ ...s.small, width: s.marks, textAlign: "right" }}>{credit.marks === undefined ? "" : `[${credit.marks}]`}</Text>
                          </View>
                        );
                      })}
                      <Listings of={m.listings} s={s} />
                    </View>
                  </View>
                  <Gap size={11 * s.ease} />
                </Fragment>
              );
            })}
            {q.modelAnswer ? (
              <View style={{ ...s.model, marginLeft: inset }} wrap={bulk(q.modelAnswer) > 1600}>
                <Text style={{ ...s.small, ...s.strong, marginBottom: 3 }} minPresenceAhead={40}>Model answer</Text>
                {paragraphs(q.modelAnswer).map((p, i) => <Text key={i} style={{ ...s.small, marginBottom: 4 }}>{p}</Text>)}
              </View>
            ) : null}
            <Gap size={18 * s.ease} />
          </Fragment>
        ))}
        <Text style={{ ...s.strong, textAlign: "right" }}>{`Total: ${c.questions.reduce((sum, q) => sum + partTotal(q), 0)} marks`}</Text>
      </View>
    </Page>
  );
}
