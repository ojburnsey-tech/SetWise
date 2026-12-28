import { Image as PdfImage, View } from "@react-pdf/renderer";
import { Text } from "@/lib/export/text";
import type { Style } from "@react-pdf/stylesheet";
import { A4, fit } from "@/lib/designs/kit";
import { unitCode } from "@/lib/papers/unit";
import type { PdfOptions } from "./pdf";

export const INK = "#111111";
export const LINE = 1.1;
export const FRAME = { edge: 30, foot: 54, pad: 12, gutter: 10 };
export const NAME_BOXES = 19;
export const CLASS_BOXES = 5;
export const DATE_BOXES = 6;

export const railWidth = (scale: number) => (scale > 1 ? 62 : 48);

export type Type = { scale: number; body: Style; strong: Style; head: Style; narrow: boolean; accent: string };

const bright = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16));
  return (r * 299 + g * 587 + b * 114) / 1000 > 150;
};

export const inkOn = (accent: string) => (bright(accent) ? INK : "#FFFFFF");

export const titleSize = (title: string, narrow: boolean) => fit(title, narrow ? [[60, 19], [90, 17], [130, 15]] : [[46, 15.5], [80, 14], [130, 12.5]], narrow ? 13 : 11);

export function Frame({ t, total }: { t: Type; total: boolean }) {
  const rail = railWidth(t.scale);
  const { edge, foot } = FRAME;
  const box = 36 * Math.min(t.scale, 1.25);
  return (
    <>
      <View fixed style={{ position: "absolute", left: edge, right: edge, top: edge, bottom: foot, borderWidth: LINE, borderColor: INK }} />
      <View fixed style={{ position: "absolute", right: edge + rail, top: edge, bottom: foot, width: LINE, backgroundColor: INK }} />
      {total ? (
        <View fixed style={{ position: "absolute", right: edge + (rail - box) / 2, width: box, bottom: foot + 7 }}>
          <View style={{ height: 27 * Math.min(t.scale, 1.25), borderWidth: 1.6, borderColor: INK }} />
        </View>
      ) : null}
      {total ? <Text id="total" fixed style={{ position: "absolute", right: edge, width: rail, bottom: foot + 9 + 27 * Math.min(t.scale, 1.25), textAlign: "center", fontSize: 8 * t.scale }}>This page</Text> : null}
    </>
  );
}

export function RailMark({ t, marks, given }: { t: Type; marks: number; given?: boolean }) {
  const rail = railWidth(t.scale);
  const width = 36 * Math.min(t.scale, 1.3);
  return (
    <View id="mark" style={{ position: "absolute", top: 0, right: -FRAME.gutter - rail + (rail - width) / 2, width, height: 25 * Math.min(t.scale, 1.3), borderWidth: 0.9, borderColor: INK, justifyContent: given ? "center" : "flex-end", paddingRight: given ? 0 : 5, paddingBottom: given ? 0 : 2 }}>
      <Text style={{ ...t.strong, fontSize: 10 * t.scale, lineHeight: 1.2, textAlign: given ? "center" : "right" }}>{given ? `${marks}` : `/ ${marks}`}</Text>
    </View>
  );
}

function Boxes({ n, width, height }: { n: number; width: number; height: number }) {
  return (
    <View style={{ flexDirection: "row", height, borderWidth: 0.9, borderColor: INK }}>
      {Array.from({ length: n }, (_, i) => <View key={i} style={{ width, borderLeftWidth: i ? 0.7 : 0, borderColor: INK }} />)}
    </View>
  );
}

function Who({ t }: { t: Type }) {
  const large = t.scale > 1;
  const width = large ? 19.5 : 13.1;
  const field = (name: string, n: number) => (
    <View style={{ flexDirection: "row", alignItems: "center" }}>
      <Text style={{ fontSize: 10.5 * t.scale, lineHeight: 1.2, marginRight: 6, width: large && name !== "Date" ? 46 : undefined }}>{name}</Text>
      <Boxes n={n} width={width} height={large ? 27 : 21} />
    </View>
  );
  const row = { flexDirection: "row", justifyContent: "space-between", paddingHorizontal: FRAME.pad } as const;
  return (
    <View style={{ borderTopWidth: LINE, borderColor: INK, paddingVertical: 9 }}>
      {large ? (
        <>
          <View style={row}>{field("Name", 23)}</View>
          <View style={{ ...row, marginTop: 8, justifyContent: "flex-start" }}>{field("Class", CLASS_BOXES + 2)}<View style={{ width: 24 }} />{field("Date", DATE_BOXES)}</View>
        </>
      ) : <View style={row}>{field("Name", NAME_BOXES)}{field("Class", CLASS_BOXES)}{field("Date", DATE_BOXES)}</View>}
    </View>
  );
}

function Count({ t, n, name }: { t: Type; n: number; name: string }) {
  const large = t.scale > 1;
  return (
    <View style={{ width: large ? 78 : 66, borderLeftWidth: LINE, borderColor: INK, justifyContent: "center" }}>
      <Text style={{ ...t.head, fontSize: (t.narrow ? 30 : 22) * (large ? 1.15 : 1), lineHeight: 1, textAlign: "center" }}>{`${n}`}</Text>
      <Text style={{ fontSize: 10 * (large ? 1.3 : 1), lineHeight: 1.2, textAlign: "center", marginTop: 3 }}>{name}</Text>
    </View>
  );
}

export function Heading({ o, t, scheme }: { o: PdfOptions; t: Type; scheme?: boolean }) {
  const c = o.content;
  const rail = railWidth(t.scale);
  const { edge, pad, gutter } = FRAME;
  const unit = unitCode(c.unitLabel);
  const crest = o.branding?.crestOnPapers !== false && o.branding?.crest;
  const small = { fontSize: 10.5 * (t.scale > 1 ? 1.35 : 1), lineHeight: 1.3 };
  const grown = t.scale > 1 ? 1.2 : 1;
  const ink = inkOn(t.accent);
  const codeSize = (t.narrow ? fit(unit.code, [[2, 38], [4, 34]], 28) : fit(unit.code, [[2, 28], [4, 24]], 20)) * grown;
  return (
    <View wrap={false} style={{ marginTop: -pad - 2 + LINE, marginLeft: -pad + LINE, width: A4.width - 2 * edge - 2 * LINE, marginRight: -gutter - rail, backgroundColor: "#FFFFFF", borderBottomWidth: LINE, borderColor: INK }}>
      <View style={{ flexDirection: "row", minHeight: 78 * grown }}>
        {unit.code ? (
          <View style={{ width: 88 * grown, backgroundColor: t.accent, justifyContent: "center" }}>
            {unit.word ? <Text style={{ fontSize: 10.5 * grown, lineHeight: 1.2, textAlign: "center", color: ink }}>{unit.word}</Text> : null}
            <Text style={{ ...t.head, fontSize: codeSize, lineHeight: 1.05, textAlign: "center", color: ink }}>{unit.code}</Text>
          </View>
        ) : null}
        <View style={{ flex: 1, paddingHorizontal: 11, paddingVertical: 8, justifyContent: "center" }}>
          <Text style={{ ...t.head, fontSize: titleSize(c.title, t.narrow) * (t.scale > 1 ? 1.25 : 1), lineHeight: 1.12, marginBottom: 3 }}>{c.title}</Text>
          <Text style={small}><Text style={t.strong}>{`${o.levelLabel} ${o.subjectLabel}`.trim()}</Text>{unit.rest ? `, ${unit.rest}` : ""}</Text>
          {o.branding?.schoolName ? <Text style={small}>{o.branding.schoolName}</Text> : null}
        </View>
        {crest ? <View style={{ justifyContent: "center", paddingRight: 10 }}><PdfImage style={{ width: 48, height: 48, objectFit: "contain" }} src={crest} /></View> : null}
        <Count t={t} n={c.minutes} name="minutes" />
        <Count t={t} n={c.totalMarks} name="marks" />
      </View>
      {scheme ? (
        <View style={{ borderTopWidth: LINE, borderColor: INK, paddingHorizontal: pad, paddingVertical: 7 }}>
          <Text style={{ ...t.head, fontSize: (t.narrow ? 16 : 13) * grown, lineHeight: 1.2 }}>Mark scheme</Text>
        </View>
      ) : <Who t={t} />}
    </View>
  );
}

export function RailHeading({ t, children }: { t: Type; children: string }) {
  const rail = railWidth(t.scale);
  return (
    <View style={{ height: 12 }}>
      <Text style={{ ...t.strong, position: "absolute", right: -FRAME.gutter - rail, width: rail, top: 12, textAlign: "center", fontSize: 9 * t.scale, lineHeight: 1.3 }}>{children}</Text>
    </View>
  );
}

