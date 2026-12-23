import type { PaperContent } from "@/lib/papers/types";

type Column = { label: string; marks: number };
type Grid = { columns: Column[]; total: number | null };
export type MarkingPack = { title: string; unit: string; total: number; columns: Column[] };
export type MarkingPart = "both" | "marks" | "feedback";
export type Sheet = { kind: "marks" | "feedback"; heading: string; tables: Grid[] };
export const registerSize = 30;
export const prompts = ["What went well", "One thing to improve", "Try again · Question _____"] as const;

export function markingPack(paper: PaperContent, variant = "A"): MarkingPack {
  const columns: Column[] = [];
  const seen = new Set<number>();
  let total = 0;
  for (const q of paper.questions) {
    if (!Number.isSafeInteger(q.number) || q.number < 1 || seen.has(q.number) || !q.parts.length) throw new Error("Check question numbers.");
    seen.add(q.number);
    const short = q.parts.length === 1 && !q.stem && !q.tables?.length && !q.listings?.length;
    const labels = new Set<string>();
    for (const part of q.parts) {
      const suffix = short ? "" : part.label.trim();
      if (labels.has(suffix) || (!suffix && q.parts.length > 1) || !/^[a-z0-9().]{0,10}$/i.test(suffix)) throw new Error("Check question labels.");
      labels.add(suffix);
      if (!Number.isSafeInteger(part.marks) || part.marks < 1) throw new Error("Check question marks.");
      columns.push({ label: "Q" + q.number + suffix, marks: part.marks });
      total += part.marks;
    }
  }
  if (!columns.length || total !== paper.totalMarks || !Number.isSafeInteger(total)) throw new Error("Check the paper total.");
  const title = variant === "A" ? paper.title : "Version " + variant + " · " + paper.title;
  return { title, unit: paper.unitLabel, total, columns };
}

function groups<T>(items: T[], size: number) {
  return Array.from({ length: Math.ceil(items.length / size) }, (_, i) => items.slice(i * size, (i + 1) * size));
}

export function sheetsFor(pack: MarkingPack, part: MarkingPart): Sheet[] {
  const grids = groups(pack.columns, 6).map((columns, i, all) => ({
    columns, total: i === all.length - 1 ? pack.total : null,
  }));
  const pages = (kind: Sheet["kind"], label: string, count: number) =>
    groups(grids, count).map((tables, i, all) => ({
      kind, tables, heading: label + (all.length > 1 ? " · " + (i + 1) + " of " + all.length : ""),
    }));
  return [
    ...(part === "feedback" ? [] : pages("marks", "Mark sheet", 1)),
    ...(part === "marks" ? [] : pages("feedback", "Feedback sheet", 4)),
  ];
}

export function tableHead(grid: Grid) {
  return grid.total === null ? grid.columns : [...grid.columns, { label: "Total", marks: grid.total }];
}

export function tableRows(grid: Grid, kind: Sheet["kind"]) {
  const heads = tableHead(grid);
  const roster = kind === "marks";
  return [
    [roster ? "Pupil" : "Question", ...heads.map(c => c.label + "\n/" + c.marks)],
    ...Array.from({ length: roster ? registerSize : 1 }, (_, i) => [
      roster ? String(i + 1) : "Score", ...heads.map(() => ""),
    ]),
  ];
}

export function responseLines(sheet: Sheet) {
  return sheet.tables.length <= 2 ? [5, 5, 8] : [4, 4, 6];
}
