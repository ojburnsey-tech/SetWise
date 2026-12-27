import type { Art, Letter, Shape } from "@/lib/designs/art";
import { box, circle, line } from "@/lib/designs/art";
import type { Axis, Chart, Graph } from "./types";
import { widthOf } from "./widths";

export const INK = "#111111";
const FAINT = "#D4D4D4";
const SOFT = "#A3A3A3";
export const TEXT = 9;
const HIGH = 190;
const BARS = 155;
const WIDE = 330;
const SIDE = 88;
const DASHES = [undefined, "6 3", "2 2.5", "8 3 2 3"];
const FILLS = ["#8C8C8C", "#FFFFFF", "#D9D9D9", "#4A4A4A"];

export type View = { minX: number; maxY: number; scale: number };
export type Sheet = { shapes: Shape[]; letters: Letter[]; view?: View; spots?: { x: number; y: number }[]; image?: Art["image"] };

export const letter = (text: string, x: number, y: number, extra: Partial<Letter> = {}): Letter => ({ text, x, y, size: TEXT, fill: INK, anchor: "middle", ...extra });

const tidy = (value: number) => Number(value.toPrecision(10));
export const steps = (axis: Axis) => Math.round((axis.max - axis.min) / axis.step);
export const ticks = (axis: Axis) => Array.from({ length: steps(axis) + 1 }, (_, i) => tidy(axis.min + i * axis.step));

export function ticklabel(value: number, axis: Axis) {
  const places = Math.min(6, Math.max(0, ...ticks(axis).map((tick) => (String(tick).split(".")[1] ?? "").length)));
  const fixed = Math.abs(value).toFixed(places);
  const [whole, part] = fixed.split(".");
  const grouped = whole.length > 4 ? whole.replace(/\B(?=(\d{3})+$)/g, " ") : whole;
  return `${value < 0 ? "−" : ""}${grouped}${part ? `.${part}` : ""}`;
}

export function divisions(step: number, size: number) {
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

const tickRoom = (axis: Axis) => Math.max(...ticks(axis).map((tick) => widthOf(ticklabel(tick, axis), TEXT))) + 8;

function frame(y: Axis, high = HIGH, right?: Axis, plain = false) {
  const left = plain ? 8 : tickRoom(y);
  const top = y.label.trim() || right?.label.trim() ? 16 : 6;
  const heightOf = (axis: Axis) => (value: number) => top + high - ((value - axis.min) / (axis.max - axis.min)) * high;
  return { left, top, bottom: top + high, high, width: WIDE - left - (right && !plain ? tickRoom(right) : 10), down: heightOf(y), downRight: heightOf(right ?? y) };
}

export function graphFrame(graph: Graph) {
  const { x, y, right } = graph;
  const f = frame(y, HIGH, right, graph.plain);
  const across = (value: number) => f.left + ((value - x.min) / (x.max - x.min)) * f.width;
  const [fineX, fineY] = [divisions(x.step, f.width / steps(x)), divisions(y.step, HIGH / steps(y))];
  return { ...f, across, fineX, fineY };
}

export const groupWidth = (chart: Chart) => (chart.layout === "sideways" ? SIDE : frame(chart.y, BARS).width / Math.max(1, chart.groups.length));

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

function rightAxis(sheet: Sheet, axis: Axis, f: ReturnType<typeof frame>, plain: boolean) {
  const right = f.left + f.width;
  sheet.shapes.push({ d: line(right, f.top, right, f.bottom), stroke: INK, width: 1.2 });
  const skip = Math.ceil((TEXT + 1) / (f.high / steps(axis)));
  for (const [i, tick] of ticks(axis).entries()) {
    if (plain) break;
    const at = f.downRight(tick);
    sheet.shapes.push({ d: line(right, at, right + 3, at), stroke: INK, width: 0.8 });
    if (i % skip === 0) sheet.letters.push(letter(ticklabel(tick, axis), right + 5, at + 3.2, { anchor: "start" }));
  }
  if (axis.label.trim()) sheet.letters.push(letter(axis.label.trim(), WIDE, 8, { anchor: "end", heavy: true }));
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

export const cross = (x: number, y: number): Shape => ({ d: `${line(x - 3, y - 3, x + 3, y + 3)} ${line(x - 3, y + 3, x + 3, y - 3)}`, stroke: INK, width: 1.2 });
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

function stepped(points: Spot[]) {
  return points.flatMap((p, i) => (i ? [{ x: p.x, y: points[i - 1].y }, p] : [p]));
}

export function graphSheet(graph: Graph): Sheet {
  const sheet: Sheet = { shapes: [], letters: [] };
  const { x, y, grid: ruled, plain = false } = graph;
  const f = graphFrame(graph);
  const { across, fineX, fineY } = f;
  const right = f.left + f.width;
  const [cols, rows] = [steps(x), steps(y)];
  const clip = (value: number) => Math.min(right, Math.max(f.left, across(value)));
  for (const { from, to } of graph.bands ?? []) sheet.shapes.push({ d: box(Math.min(clip(from), clip(to)), f.top, Math.abs(clip(to) - clip(from)), HIGH), fill: "#E2E2E2" });
  const grid = (count: number, draw: (part: number) => string) => Array.from({ length: count + 1 }, (_, i) => draw(i / count)).join(" ");
  const upright = (part: number) => line(f.left + part * f.width, f.top, f.left + part * f.width, f.bottom);
  const level = (part: number) => line(f.left, f.top + part * HIGH, right, f.top + part * HIGH);
  if (!ruled) sheet.shapes.push({ d: `${grid(cols * (x.names ? 1 : fineX), upright)} ${grid(rows * fineY, level)}`, stroke: FAINT, width: 0.4 });
  if (ruled !== "none") sheet.shapes.push({ d: `${grid(cols, upright)} ${grid(rows, level)}`, stroke: SOFT, width: 0.6 });
  const [zeroX, zeroY] = [x.min < 0 && x.max > 0 ? across(0) : f.left, y.min < 0 && y.max > 0 ? f.down(0) : f.bottom];
  sheet.shapes.push({ d: `${line(zeroX, f.top, zeroX, f.bottom)} ${line(f.left, zeroY, right, zeroY)}`, stroke: INK, width: 1.2 });
  if (plain) {
    if (y.label.trim()) sheet.letters.push(letter(y.label.trim(), 0, 8, { anchor: "start", heavy: true }));
  } else sideAxis(sheet, y, f);
  if (graph.right) rightAxis(sheet, graph.right, f, plain);
  let deep = 0;
  if (x.names) {
    const each = f.width / cols;
    const widest = Math.max(1, ...x.names.map((name) => Math.min(widthOf(name, TEXT), 52)));
    const skip = Math.ceil((widest + 4) / each);
    for (const [i, tick] of ticks(x).entries()) {
      sheet.shapes.push({ d: line(across(tick), f.bottom, across(tick), f.bottom + 3), stroke: INK, width: 0.8 });
      if (i % skip || !x.names[i]?.trim()) continue;
      const { lines, size } = groupLabel(x.names[i], each * skip - 3);
      deep = Math.max(deep, lines.length - 1);
      lines.forEach((text, k) => sheet.letters.push(letter(text, across(tick), f.bottom + 13 + k * 10, { size })));
    }
  } else if (!plain) {
    const widest = Math.max(...ticks(x).map((tick) => widthOf(ticklabel(tick, x), TEXT))) + 5;
    const skip = Math.ceil(widest / (f.width / cols));
    for (const [i, tick] of ticks(x).entries()) {
      sheet.shapes.push({ d: line(across(tick), f.bottom, across(tick), f.bottom + 3), stroke: INK, width: 0.8 });
      if (i % skip === 0) sheet.letters.push(letter(ticklabel(tick, x), across(tick), f.bottom + 13));
    }
  }
  const under = f.bottom + (plain && !x.names ? 0 : 14) + deep * 10;
  const labelled = x.label.trim();
  if (labelled) sheet.letters.push(letter(labelled, right, under + 13, { anchor: "end", heavy: true }));
  for (const { axis, at, label } of graph.guides ?? []) {
    const upward = axis === "x";
    sheet.shapes.push({ d: upward ? line(across(at), f.top, across(at), f.bottom) : line(f.left, f.down(at), right, f.down(at)), stroke: INK, width: 1, dash: "4 3" });
    if (!label.trim()) continue;
    const late = upward && across(at) + widthOf(label, TEXT) + 6 > right;
    sheet.letters.push(upward ? letter(label.trim(), across(at) + (late ? -4 : 4), f.top + 10, { anchor: late ? "end" : "start" }) : letter(label.trim(), right - 3, f.down(at) - 4, { anchor: "end" }));
  }
  let [lines, clouds] = [0, 0];
  const entries: Parameters<typeof key>[1] = [];
  for (const { name, join, points, right: other } of graph.series) {
    const height = other && graph.right ? f.downRight : f.down;
    const spots = points.map((p) => ({ x: across(p.x), y: height(p.y) }));
    if (join === "points") {
      const mark = MARKS[clouds++ % MARKS.length];
      sheet.shapes.push(...spots.map((s) => mark(s.x, s.y)));
      entries.push({ name: name.trim(), mark: (kx, ky) => [mark(kx + 11, ky - 3)] });
    } else {
      const dash = DASHES[lines++ % DASHES.length];
      sheet.shapes.push({ d: path(join === "steps" ? stepped(spots) : spots, join.endsWith("curve"), f.top, f.bottom), stroke: INK, width: 1.5, dash });
      const mark = join.startsWith("plotted") ? MARKS[clouds++ % MARKS.length] : undefined;
      if (mark) sheet.shapes.push(...spots.map((s) => mark(s.x, s.y)));
      entries.push({ name: name.trim(), mark: (kx, ky) => [{ d: line(kx, ky - 3, kx + 21, ky - 3), stroke: INK, width: 1.5, dash }, ...(mark ? [mark(kx + 10.5, ky - 3)] : [])] });
    }
  }
  for (const { x: lx, y: ly, text, dot } of graph.labels ?? []) {
    const [cx, cy] = [across(lx), f.down(ly)];
    if (dot) sheet.shapes.push({ d: circle(cx, cy, 2.4), fill: INK });
    if (text.trim()) sheet.letters.push(letter(text.trim(), cx, cy + (dot ? -6 : 3.2), { heavy: true }));
  }
  const named = entries.filter((e) => e.name);
  if (named.length && graph.series.length > 1) key(sheet, named, f.left, under + (labelled ? 29 : 15));
  return sheet;
}

const barName = (value: number, axis: Axis) => ticklabel(value, { ...axis, min: 0, max: Math.abs(value) || 1, step: Math.abs(value) || 1 });

export function chartFrame(chart: Chart) {
  const { y, layout, groups, series } = chart;
  const stacked = layout === "stacked";
  const lanes = stacked ? 1 : Math.max(1, series.length);
  if (layout === "sideways") {
    const names = Math.min(SIDE, Math.max(...groups.map((g) => widthOf(g, TEXT)), 20)) + 8;
    const each = Math.max(24, lanes * 13 + 10);
    const width = WIDE - names - 14;
    const top = 4;
    const at = (value: number) => names + ((value - y.min) / (y.max - y.min)) * width;
    return { stacked, sideways: true, lanes, each, bar: (each - 8) / lanes, left: names, top, bottom: top + each * groups.length, width, at, f: undefined };
  }
  const f = frame(y, BARS);
  const each = f.width / Math.max(1, groups.length);
  return { stacked, sideways: false, lanes, each, bar: Math.min(38, (each * 0.7) / lanes), left: f.left, top: f.top, bottom: f.bottom, width: f.width, at: f.down, f };
}

export function chartBars(chart: Chart) {
  const c = chartFrame(chart);
  const { y } = chart;
  const zero = Math.min(y.max, Math.max(0, y.min));
  return chart.groups.flatMap((_, g) => {
    let [up, down] = [0, 0];
    return chart.series.map(({ values }, s) => {
      const value = values[g] ?? 0;
      const from = c.stacked ? (value < 0 ? down : up) : zero;
      const to = c.stacked ? from + value : value;
      if (value < 0) down = to;
      else up = to;
      const middle = (c.sideways ? c.top : c.left) + c.each * (g + 0.5);
      const start = middle + (c.stacked ? -0.5 : s - c.lanes / 2) * c.bar;
      return { g, s, value, from: c.at(from), to: c.at(to), start, middle: start + c.bar / 2 };
    });
  });
}

function barShapes(sheet: Sheet, chart: Chart) {
  const c = chartFrame(chart);
  for (const { s, value, from, to, start, middle } of chartBars(chart)) {
    const [low, size] = [Math.min(from, to), Math.abs(to - from)];
    if (size >= 0.01) sheet.shapes.push({ d: c.sideways ? box(low, start, size, c.bar) : box(start, low, c.bar, size), fill: FILLS[s % FILLS.length], stroke: INK, width: 0.9 });
    if (!chart.values || !value) continue;
    const text = barName(value, chart.y);
    if (c.stacked) {
      if (size > 11) sheet.letters.push(letter(text, middle, low + size / 2 + 3, { size: 8, fill: s % FILLS.length === 3 ? "#FFFFFF" : INK }));
    } else if (c.sideways) sheet.letters.push(letter(text, to + (value < 0 ? -3 : 3), middle + 3, { size: 8, anchor: value < 0 ? "end" : "start" }));
    else sheet.letters.push(letter(text, middle, value < 0 ? to + 9 : to - 3, { size: 8 }));
  }
}

const barKey = (chart: Chart): Parameters<typeof key>[1] => chart.series.map(({ name }, s) => ({ name: name.trim(), mark: (x, y) => [{ d: box(x + 8, y - 8, 12, 9), fill: FILLS[s % FILLS.length], stroke: INK, width: 0.9 }] }));

function sidewaysSheet(chart: Chart): Sheet {
  const sheet: Sheet = { shapes: [], letters: [] };
  const { y } = chart;
  const { left, top, bottom, width, each, at } = chartFrame(chart);
  const cols = steps(y);
  const fine = divisions(y.step, width / cols);
  const lines = (count: number) => Array.from({ length: count + 1 }, (_, i) => line(left + (i / count) * width, top, left + (i / count) * width, bottom)).join(" ");
  sheet.shapes.push({ d: lines(cols * fine), stroke: FAINT, width: 0.4 }, { d: lines(cols), stroke: SOFT, width: 0.6 });
  barShapes(sheet, chart);
  const base = at(Math.min(y.max, Math.max(0, y.min)));
  sheet.shapes.push({ d: `${line(base, top, base, bottom)} ${line(left, bottom, left + width, bottom)}`, stroke: INK, width: 1.2 });
  for (const [g, group] of chart.groups.entries()) {
    const { lines: words, size } = groupLabel(group, SIDE);
    words.forEach((text, i) => sheet.letters.push(letter(text, left - 5, top + each * (g + 0.5) + 3 + (i - (words.length - 1) / 2) * 9, { size, anchor: "end" })));
  }
  const skip = Math.ceil((Math.max(...ticks(y).map((tick) => widthOf(ticklabel(tick, y), TEXT))) + 5) / (width / cols));
  for (const [i, tick] of ticks(y).entries()) {
    sheet.shapes.push({ d: line(at(tick), bottom, at(tick), bottom + 3), stroke: INK, width: 0.8 });
    if (i % skip === 0) sheet.letters.push(letter(ticklabel(tick, y), at(tick), bottom + 13));
  }
  if (y.label.trim()) sheet.letters.push(letter(y.label.trim(), left + width, bottom + 27, { anchor: "end", heavy: true }));
  if (chart.xLabel.trim()) sheet.letters.push(letter(chart.xLabel.trim(), 0, top - 6, { anchor: "start", heavy: true }));
  if (chart.series.length > 1) key(sheet, barKey(chart), left, bottom + 43);
  return sheet;
}

export function chartSheet(chart: Chart): Sheet {
  if (chart.layout === "sideways") return sidewaysSheet(chart);
  const sheet: Sheet = { shapes: [], letters: [] };
  const { f, each } = chartFrame(chart);
  if (!f) return sheet;
  const right = f.left + f.width;
  const rows = steps(chart.y);
  const fine = divisions(chart.y.step, BARS / rows);
  const levels = (count: number) => Array.from({ length: count + 1 }, (_, i) => line(f.left, f.top + (i / count) * BARS, right, f.top + (i / count) * BARS)).join(" ");
  sheet.shapes.push({ d: levels(rows * fine), stroke: FAINT, width: 0.4 }, { d: levels(rows), stroke: SOFT, width: 0.6 });
  barShapes(sheet, chart);
  const base = f.down(Math.min(chart.y.max, Math.max(0, chart.y.min)));
  let deepest = 0;
  for (const [g, group] of chart.groups.entries()) {
    const { lines, size } = groupLabel(group, each - 4);
    deepest = Math.max(deepest, lines.length);
    lines.forEach((text, i) => sheet.letters.push(letter(text, f.left + each * (g + 0.5), f.bottom + 12 + i * 10, { size })));
  }
  sheet.shapes.push({ d: `${line(f.left, f.top, f.left, f.bottom)} ${line(f.left, base, right, base)}`, stroke: INK, width: 1.2 });
  sideAxis(sheet, chart.y, f);
  const under = f.bottom + 12 + (deepest - 1) * 10;
  if (chart.xLabel.trim()) sheet.letters.push(letter(chart.xLabel.trim(), right, under + 15, { anchor: "end", heavy: true }));
  if (chart.series.length > 1) key(sheet, barKey(chart), f.left, under + (chart.xLabel.trim() ? 31 : 17));
  return sheet;
}
