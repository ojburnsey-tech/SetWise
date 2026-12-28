import type { PaperContent } from "@/lib/papers/types";
import type { Setting } from "./standard";

export type LaidOut = { type?: string; props?: { id?: string; fixed?: boolean }; box?: { top: number; height: number }; style?: Record<string, unknown>; children?: LaidOut[] };
export type Sheet = { id?: string; filled: number; crowded?: boolean; stranded?: boolean };
export type Paged = { file: Buffer; sheets: Sheet[]; setting?: Setting };

const DRAWN = new Set(["TEXT", "IMAGE", "SVG"]);
const RULES = ["borderTopWidth", "borderBottomWidth", "borderLeftWidth", "borderRightWidth"];
const THIN = 0.2;
const HALF = 0.5;
const TRIMS = [0.1, 0.17];

const shows = (node: LaidOut) => DRAWN.has(node.type ?? "") || node.props?.id === "working" || Boolean(node.style?.backgroundColor) || RULES.some((side) => Number(node.style?.[side] ?? 0) > 0);

function lowest(node: LaidOut, from: number): number {
  if (node.props?.fixed || node.style?.position === "absolute") return 0;
  const top = from + (node.box?.top ?? 0);
  const own = shows(node) ? top + (node.box?.height ?? 0) : 0;
  return DRAWN.has(node.type ?? "") ? own : Math.max(own, ...(node.children ?? []).map((child) => lowest(child, top)));
}

function placed(node: LaidOut, id: string, from = 0): { top: number; foot: number }[] {
  const top = from + (node.box?.top ?? 0);
  const own = node.props?.id === id ? [{ top, foot: top + (node.box?.height ?? 0) }] : [];
  return [...own, ...(node.children ?? []).flatMap((child) => placed(child, id, top))];
}

function crowded(page: LaidOut) {
  const totals = (page.children ?? []).flatMap((child) => placed(child, "total"));
  const marks = (page.children ?? []).flatMap((child) => placed(child, "mark"));
  return totals.some((total) => marks.some((mark) => mark.foot > total.top));
}

function stranded(node: LaidOut): boolean {
  if (node.props?.id === "model") {
    const shown = (node.children ?? []).filter((child) => (child.box?.height ?? 0) > 0);
    return shown.length === 1 && shown[0].props?.id === "model-heading";
  }
  return (node.children ?? []).some(stranded);
}

export function measure(layout: LaidOut): Sheet[] {
  return (layout.children ?? []).map((page) => {
    const head = Number(page.style?.paddingTop ?? 0);
    const room = (page.box?.height ?? 842) - head - Number(page.style?.paddingBottom ?? 0);
    const foot = Math.max(0, ...(page.children ?? []).map((child) => lowest(child, 0)));
    return { id: page.props?.id, filled: Math.max(0, (foot - head) / room), crowded: crowded(page), stranded: stranded(page) };
  });
}

type Print = (setting: Setting) => Promise<Paged>;
type Settled = Paged & { setting: Setting };

export async function settle(print: Print, { sources, fit, tightest }: { sources: boolean; fit: boolean; tightest: number }): Promise<Settled> {
  let setting: Setting = { tight: fit ? tightest : 0, apart: sources && !fit, trim: 0 };
  let best = await print(setting);
  const sourceSheets = (paged: Paged) => paged.sheets.filter((sheet) => sheet.id === "sources");
  const wasteful = (paged: Paged) => (sourceSheets(paged).at(-1)?.filled ?? 1) < HALF;
  if (setting.apart && wasteful(best)) {
    const closer = { ...setting, tight: 1 };
    const tried = sourceSheets(best).length > 1 ? await print(closer) : best;
    if (tried !== best && !wasteful(tried)) [setting, best] = [closer, tried];
    else {
      setting = { ...setting, apart: false };
      best = await print(setting);
    }
  }
  return tighten(print, setting, { tightest, trims: TRIMS, first: best });
}

export async function tighten(print: Print, setting: Setting, { tightest, trims = [], first }: { tightest: number; trims?: number[]; first?: Paged }): Promise<Settled> {
  const start = first ?? await print(setting);
  if (start.sheets.length < 2 || start.sheets.at(-1)!.filled >= THIN) return { setting, ...start };
  const steps = [
    ...Array.from({ length: Math.max(0, tightest - setting.tight) }, (_, i) => ({ ...setting, tight: setting.tight + i + 1 })),
    ...trims.map((trim) => ({ ...setting, tight: tightest, trim })),
  ];
  for (const step of steps) {
    const tried = await print(step);
    if (tried.sheets.length < start.sheets.length) return { setting: step, ...tried };
  }
  return { setting, ...start };
}

export function trimmed(content: PaperContent, trim: number): PaperContent {
  if (!trim) return content;
  return {
    ...content,
    questions: content.questions.map((q) => ({
      ...q,
      parts: q.parts.map((p) => (p.space ? p : { ...p, answerLines: p.answerLines - Math.floor(p.answerLines * trim) })),
    })),
  };
}
