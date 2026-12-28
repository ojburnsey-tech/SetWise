import type { DataTable, PaperContent } from "@/lib/papers/types";

const WHOLE: Record<string, string> = { "1/2": "½", "1/3": "⅓", "2/3": "⅔", "1/4": "¼", "3/4": "¾", "1/5": "⅕", "2/5": "⅖", "3/5": "⅗", "4/5": "⅘", "1/6": "⅙", "5/6": "⅚", "1/8": "⅛", "3/8": "⅜", "5/8": "⅝", "7/8": "⅞" };
const PLAIN = new Set(["24/7", "9/11", "7/7", "50/50", "20/20"]);
const FRACTION = /(?<![\p{L}\p{N}.,/:_^√-]|\^\(|\d\s)(\d{1,3})\/(\d{1,3})(?![\p{L}\p{N}/:_^]|[.,]\d|\s*(?:marks?|am|pm|time|metre|valves?|way|solenoid)\b)/gu;
const METRE = /(?:\b(?:is|are|was|were|written|played) in|\bsignatures?(?: is| of)?|\d\/\d or) $/;
const raised = (digits: string) => [...digits].map((d) => "⁰¹²³⁴⁵⁶⁷⁸⁹"[Number(d)]).join("");
const lowered = (digits: string) => [...digits].map((d) => "₀₁₂₃₄₅₆₇₈₉"[Number(d)]).join("");

const RAISED: Record<string, string> = Object.fromEntries([..."0123456789abcdefghijklmnoprstuvwxyz+−-()/."].map((c, i) => [c, [..."⁰¹²³⁴⁵⁶⁷⁸⁹ᵃᵇᶜᵈᵉᶠᵍʰⁱʲᵏˡᵐⁿᵒᵖʳˢᵗᵘᵛʷˣʸᶻ⁺⁻⁻⁽⁾⁄·"][i]]));
const THIN = "\u2009";
const EXPONENT = /(?<=[\p{L}\p{N})])\^\(((?:[^()]|\([^()]*\))+)\)/gu;

function exponent(found: string, inside: string) {
  const letters = [...inside.replace(/(?<=[\p{L}\p{N}]) +(?=\p{L})/gu, THIN).replaceAll(" ", "")].map((c) => (c === THIN ? c : RAISED[c]));
  return letters.every(Boolean) ? letters.join("") : found;
}

const UNIT = /(\d) (?=(?:°C|%|[kMGmµn]?(?:g|m|J|W|V|A|N|Pa|s|Ω|C|Hz|mol)|cm|dm|min|h|ml|l)(?:[²³/⁻]|(?![\p{L}\p{N}])))/gu;
const FRENCH = /(?<=«) (?=\S)|(?<=[\p{L}\p{N}).…]) (?=»)|(?<=[\p{L}»]) (?=[?!;:](?:\s|$))/gu;
const POWER = / (?=(?:kg|mol|dm|cm|[smAKCJN])⁻[¹²³])/g;

export function typeset(text: string) {
  return text.replace(EXPONENT, exponent).replace(UNIT, "$1\u00a0").replace(POWER, "\u00a0").replace(FRENCH, "\u00a0").replace(FRACTION, (found, top: string, bottom: string, at: number, whole: string) => {
    if (PLAIN.has(found) || Number(bottom) < 2 || top.startsWith("0") || bottom.startsWith("0") || METRE.test(whole.slice(Math.max(0, at - 24), at))) return found;
    return WHOLE[found] ?? `${raised(top)}⁄${lowered(bottom)}`;
  });
}

const tables = (list: DataTable[] | undefined) => list?.map((t) => ({ caption: typeset(t.caption), columns: t.columns.map(typeset), rows: t.rows.map((row) => row.map(typeset)) }));

export function typesetPaper(c: PaperContent): PaperContent {
  return {
    ...c,
    caseStudies: c.caseStudies.map((cs) => ({ ...cs, body: cs.body.map(typeset), data: tables(cs.data ? [cs.data] : undefined)?.[0], tables: tables(cs.tables) })),
    questions: c.questions.map((q) => ({
      ...q,
      stem: q.stem && typeset(q.stem),
      tables: tables(q.tables),
      parts: q.parts.map((p) => ({ ...p, text: typeset(p.text) })),
      markScheme: q.markScheme.map((m) => ({ ...m, guidance: m.guidance.map(typeset), levels: m.levels?.map((l) => ({ ...l, descriptor: typeset(l.descriptor) })) })),
      modelAnswer: q.modelAnswer && typeset(q.parts.length === 1 && q.modelAnswer.startsWith(q.parts[0].label) ? q.modelAnswer.slice(q.parts[0].label.length).trimStart() : q.modelAnswer),
    })),
  };
}
