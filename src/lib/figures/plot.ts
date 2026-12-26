import type { Letter, Shape } from "@/lib/designs/art";
import { box, line } from "@/lib/designs/art";
import type { Axis, Chart, Graph } from "./types";
import { widthOf } from "./widths";

export const INK = "#111111";
const FAINT = "#D4D4D4";
const SOFT = "#A3A3A3";
export const TEXT = 9;
const HIGH = 190;
const BARS = 155;
const WIDE = 330;
const DASHES = [undefined, "6 3", "2 2.5", "8 3 2 3"];
const FILLS = ["#8C8C8C", "#FFFFFF", "#D9D9D9", "#4A4A4A"];

export type Sheet = { shapes: Shape[]; letters: Letter[] };

export const letter = (text: string, x: number, y: number, extra: Partial<Letter> = {}): Letter => ({ text, x, y, size: TEXT, fill: INK, anchor: "middle", ...extra });

const tidy = (value: number) => Number(value.toPrecision(10));
export const steps = (axis: Axis) => Math.round((axis.max - axis.min) / axis.step);
const ticks = (axis: Axis) => Array.from({ length: steps(axis) + 1 }, (_, i) => tidy(axis.min + i * axis.step));

function ticklabel(value: number, axis: Axis) {
  const places = Math.min(6, Math.max(0, ...ticks(axis).map((tick) => (String(tick).split(".")[1] ?? "").length)));
  const fixed = Math.abs(value).toFixed(places);
  const [whole, part] = fixed.split(".");
  const grouped = whole.length > 4 ? whole.replace(/\B(?=(\d{3})+$)/g, " ") : whole;
  return `${value < 0 ? "−" : ""}${grouped}${part ? `.${part}` : ""}`;
}

function divisions(step: number, size: number) {
  const lead = Math.round(step / 10 ** Math.floor(Math.log10(step) + 1e-9) * 100) / 100;
  const parts = lead === 2 || lead === 4 ? 4 : lead === 3 || lead === 6 ? 3 : 5;
  return size / parts >= 3.4 ? parts : size / 2 >= 6 && parts === 4 ? 2 : 1;
}

function fold(text: string, width: number, size: number) {
  const out: string[] = [];
  for (const word of text.split(/\s+/).filter(Boolean)) {
    const next = out.length ? `${out[out.length - 1]} ${word}` : word;
    if (out.length && widthOf(next, size) <= width) out[out.length - 1] = next;
    else out.push(word);
  }
  return out;
}

export function groupLabel(text: string, width: number) {
  for (const size of [TEXT, 8, 7]) {
    const lines = fold(text, width, size);
    if (lines.length <= 3 && lines.every((l) => widthOf(l, size) <= width)) return { lines, size, fits: true };
  }
  return { lines: fold(text, width, 7), size: 7, fits: false };
}

function frame(y: Axis, high = HIGH) {
  const left = Math.max(...ticks(y).map((tick) => widthOf(ticklabel(tick, y), TEXT))) + 8;
  const top = y.label.trim() ? 16 : 6;
  const down = (value: number) => top + high - ((value - y.min) / (y.max - y.min)) * high;
  return { left, top, bottom: top + high, high, width: WIDE - left - 10, down };
}

export const groupWidth = (chart: Chart) => frame(chart.y, BARS).width / Math.max(1, chart.groups.length);

function sideAxis(sheet: Sheet, axis: Axis, f: ReturnType<typeof frame>) {
  const each = f.high / steps(axis);
  const skip = Math.ceil((TEXT + 1) / each);
  for (const [i, tick] of ticks(axis).entries()) {
    const at = f.down(tick);
    sheet.shapes.push({ d: line(f.left - 3, at, f.left, at), stroke: INK, width: 0.8 });
    if (i % skip === 0) sheet.letters.push(letter(ticklabel(tick, axis), f.left - 5, at + 3.2, { anchor: "end" }));
  }
  if (axis.label.trim()) sheet.letters.push(letter(axis.label.trim(), 0, 8, { anchor: "start", heavy: true }));
}

function key(sheet: Sheet, items: { name: string; mark: (x: number, y: number) => Shape[] }[], left: number, y: number) {
  let x = left;
  let row = y;
  for (const { name, mark } of items) {
    const width = 26 + widthOf(name, TEXT) + 16;
    if (x > left && x + width > WIDE) {
      x = left;
      row += 14;
    }
    sheet.shapes.push(...mark(x, row));
    sheet.letters.push(letter(name, x + 26, row, { anchor: "start" }));
    x += width;
  }
}

const cross = (x: number, y: number): Shape => ({ d: `${line(x - 3, y - 3, x + 3, y + 3)} ${line(x - 3, y + 3, x + 3, y - 3)}`, stroke: INK, width: 1.2 });
const ring = (x: number, y: number): Shape => ({ d: `${line(x - 3.2, y, x, y - 3.2)} L${x + 3.2} ${y} L${x} ${y + 3.2} Z`, stroke: INK, fill: "#FFFFFF", width: 1.1 });
const MARKS = [cross, ring];

type Spot = { x: number; y: number };

export function slopes(points: Spot[]) {
  const gaps = points.slice(1).map((p, i) => (p.y - points[i].y) / (p.x - points[i].x));
  if (gaps.length < 2) return points.map(() => gaps[0] ?? 0);
  const inner = points.slice(1, -1).map((p, i) => {
    const [before, after] = [p.x - points[i].x, points[i + 2].x - p.x];
    const slope = (gaps[i] * after + gaps[i + 1] * before) / (before + after);
    const flat = (gaps[i] === 0 && (gaps[i - 1] ?? 0) === 0) || (gaps[i + 1] === 0 && (gaps[i + 2] ?? 0) === 0);
    if (flat) return 0;
    if (gaps[i] * gaps[i + 1] <= 0) return slope;
    const most = 3 * Math.min(Math.abs(gaps[i]), Math.abs(gaps[i + 1]));
    return Math.sign(slope) * Math.min(Math.abs(slope), most);
  });
  const end = (gap: number, next: number) => (gap === 0 ? 0 : (3 * gap - next) / 2);
  const limit = (value: number, gap: number) => (value * gap < 0 ? 0 : Math.sign(value) * Math.min(Math.abs(value), 3 * Math.abs(gap)));
  const last = gaps.length - 1;
  return [limit(end(gaps[0], inner[0]), gaps[0]), ...inner, limit(end(gaps[last], inner[inner.length - 1]), gaps[last])];
}

function path(points: Spot[], curved: boolean, top: number, bottom: number) {
  const at = (value: number) => Number(value.toFixed(2));
  const inside = (value: number) => at(Math.min(bottom, Math.max(top, value)));
  const slope = curved ? slopes(points) : [];
  return points.map((p, i) => {
    if (!i) return `M${at(p.x)} ${at(p.y)}`;
    if (!curved) return ` L${at(p.x)} ${at(p.y)}`;
    const from = points[i - 1];
    const third = (p.x - from.x) / 3;
    return ` C${at(from.x + third)} ${inside(from.y + slope[i - 1] * third)} ${at(p.x - third)} ${inside(p.y - slope[i] * third)} ${at(p.x)} ${at(p.y)}`;
  }).join("");
}

export function graphSheet(graph: Graph): Sheet {
  const sheet: Sheet = { shapes: [], letters: [] };
  const f = frame(graph.y);
  const { x, y } = graph;
  const across = (value: number) => f.left + ((value - x.min) / (x.max - x.min)) * f.width;
  const right = f.left + f.width;
  const [cols, rows] = [steps(x), steps(y)];
  const [fineX, fineY] = [divisions(x.step, f.width / cols), divisions(y.step, HIGH / rows)];
  const grid = (count: number, draw: (part: number) => string) => Array.from({ length: count + 1 }, (_, i) => draw(i / count)).join(" ");
  const upright = (part: number) => line(f.left + part * f.width, f.top, f.left + part * f.width, f.bottom);
  const level = (part: number) => line(f.left, f.top + part * HIGH, right, f.top + part * HIGH);
  sheet.shapes.push(
    { d: `${grid(cols * fineX, upright)} ${grid(rows * fineY, level)}`, stroke: FAINT, width: 0.4 },
    { d: `${grid(cols, upright)} ${grid(rows, level)}`, stroke: SOFT, width: 0.6 },
  );
  const [zeroX, zeroY] = [x.min < 0 && x.max > 0 ? across(0) : f.left, y.min < 0 && y.max > 0 ? f.down(0) : f.bottom];
  sheet.shapes.push({ d: `${line(zeroX, f.top, zeroX, f.bottom)} ${line(f.left, zeroY, right, zeroY)}`, stroke: INK, width: 1.2 });
  sideAxis(sheet, y, f);
  const widest = Math.max(...ticks(x).map((tick) => widthOf(ticklabel(tick, x), TEXT))) + 5;
  const skip = Math.ceil(widest / (f.width / cols));
  for (const [i, tick] of ticks(x).entries()) {
    sheet.shapes.push({ d: line(across(tick), f.bottom, across(tick), f.bottom + 3), stroke: INK, width: 0.8 });
    if (i % skip === 0) sheet.letters.push(letter(ticklabel(tick, x), across(tick), f.bottom + 13));
  }
  const labelled = x.label.trim();
  if (labelled) sheet.letters.push(letter(labelled, right, f.bottom + 27, { anchor: "end", heavy: true }));
  let [lines, clouds] = [0, 0];
  const entries: Parameters<typeof key>[1] = [];
  for (const { name, join, points } of graph.series) {
    const spots = points.map((p) => ({ x: across(p.x), y: f.down(p.y) }));
    if (join === "points") {
      const mark = MARKS[clouds++ % MARKS.length];
      sheet.shapes.push(...spots.map((s) => mark(s.x, s.y)));
      entries.push({ name: name.trim(), mark: (kx, ky) => [mark(kx + 11, ky - 3)] });
    } else {
      const dash = DASHES[lines++ % DASHES.length];
      sheet.shapes.push({ d: path(spots, join.endsWith("curve"), f.top, f.bottom), stroke: INK, width: 1.5, dash });
      const mark = join.startsWith("plotted") ? MARKS[clouds++ % MARKS.length] : undefined;
      if (mark) sheet.shapes.push(...spots.map((s) => mark(s.x, s.y)));
      entries.push({ name: name.trim(), mark: (kx, ky) => [{ d: line(kx, ky - 3, kx + 21, ky - 3), stroke: INK, width: 1.5, dash }, ...(mark ? [mark(kx + 10.5, ky - 3)] : [])] });
    }
  }
  const named = entries.filter((e) => e.name);
  if (named.length && graph.series.length > 1) key(sheet, named, f.left, f.bottom + (labelled ? 43 : 29));
  return sheet;
}

export function chartSheet(chart: Chart): Sheet {
  const sheet: Sheet = { shapes: [], letters: [] };
  const f = frame(chart.y, BARS);
  const right = f.left + f.width;
  const rows = steps(chart.y);
  const fine = divisions(chart.y.step, BARS / rows);
  const levels = (count: number) => Array.from({ length: count + 1 }, (_, i) => line(f.left, f.top + (i / count) * BARS, right, f.top + (i / count) * BARS)).join(" ");
  sheet.shapes.push({ d: levels(rows * fine), stroke: FAINT, width: 0.4 }, { d: levels(rows), stroke: SOFT, width: 0.6 });
  const each = groupWidth(chart);
  const bar = Math.min(38, (each * 0.7) / Math.max(1, chart.series.length));
  const base = f.down(Math.min(chart.y.max, Math.max(0, chart.y.min)));
  let deepest = 0;
  for (const [g, group] of chart.groups.entries()) {
    const middle = f.left + each * (g + 0.5);
    for (const [s, series] of chart.series.entries()) {
      const top = f.down(series.values[g] ?? 0);
      if (Math.abs(top - base) < 0.01) continue;
      sheet.shapes.push({ d: box(middle + (s - chart.series.length / 2) * bar, Math.min(top, base), bar, Math.abs(base - top)), fill: FILLS[s % FILLS.length], stroke: INK, width: 0.9 });
    }
    const { lines, size } = groupLabel(group, each - 4);
    deepest = Math.max(deepest, lines.length);
    lines.forEach((text, i) => sheet.letters.push(letter(text, middle, f.bottom + 12 + i * 10, { size })));
  }
  sheet.shapes.push({ d: `${line(f.left, f.top, f.left, f.bottom)} ${line(f.left, base, right, base)}`, stroke: INK, width: 1.2 });
  sideAxis(sheet, chart.y, f);
  const under = f.bottom + 12 + (deepest - 1) * 10;
  if (chart.xLabel.trim()) sheet.letters.push(letter(chart.xLabel.trim(), right, under + 15, { anchor: "end", heavy: true }));
  if (chart.series.length > 1) key(sheet, chart.series.map(({ name }, s) => ({ name: name.trim(), mark: (x, y) => [{ d: box(x + 8, y - 8, 12, 9), fill: FILLS[s % FILLS.length], stroke: INK, width: 0.9 }] })), f.left, under + (chart.xLabel.trim() ? 31 : 17));
  return sheet;
}
