import { box, circle, line, point, wedge } from "@/lib/designs/art";
import { INK, groupLabel, letter, ticklabel, ticks, type Sheet } from "../plot";
import type { Axis } from "../types";
import { widthOf } from "../widths";
import type { BoxPlot, Extra, Gantt, Grip, Histogram, NumberLine, Pictogram, Pie, Pyramid, StemLeaf } from "./types";

export type Drawn = { sheet: Sheet; grips: Grip[] };

const WIDE = 330;
const GRID = { stroke: "#CFCFCF", width: 0.5 };
const EDGE = { stroke: INK, width: 1.1 };
export const tidy = (value: number) => Number(value.toPrecision(10));
export const swap = <T,>(list: T[], index: number, item: Partial<T>) => list.map((old, i) => (i === index ? { ...old, ...item } : old));
const blank = (): Drawn => ({ sheet: { shapes: [], letters: [] }, grips: [] });
const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));

export function along(axis: Axis, left: number, width: number, fine = 5) {
  const span = axis.max - axis.min;
  const x = (value: number) => left + ((value - axis.min) / span) * width;
  const unit = axis.step / (width / (span / axis.step) >= 24 ? fine : 2);
  const read = (at: number) => tidy(clamp(Math.round((((at - left) / width) * span) / unit) * unit + axis.min, axis.min, axis.max));
  const push = (value: number, by: number) => tidy(clamp(value + by * unit, axis.min, axis.max));
  return { x, read, push };
}

function base(sheet: Sheet, axis: Axis, x: (value: number) => number, y: number, top: number | null, numbers = true) {
  const all = ticks(axis);
  const [first, second] = [x(all[0]), x(all[1])];
  const skip = Math.ceil((Math.max(...all.map((t) => widthOf(ticklabel(t, axis), 9))) + 5) / (second - first));
  if (top !== null) sheet.shapes.push({ d: all.map((t) => line(x(t), top, x(t), y)).join(" "), ...GRID });
  sheet.shapes.push({ d: line(first, y, x(all[all.length - 1]), y), ...EDGE });
  for (const [i, t] of all.entries()) {
    sheet.shapes.push({ d: line(x(t), top === null ? y - 4 : y, x(t), y + 4), stroke: INK, width: 0.8 });
    if (numbers && i % skip === 0) sheet.letters.push(letter(ticklabel(t, axis), x(t), y + 14));
  }
  if (axis.label.trim()) sheet.letters.push(letter(axis.label.trim(), x(all[all.length - 1]), y + (numbers ? 28 : 16), { anchor: "end", heavy: true }));
}

function names(sheet: Sheet, list: { name: string; y: number }[], most = 90) {
  const width = Math.min(most, Math.max(0, ...list.map(({ name }) => widthOf(name, 9))));
  for (const { name, y } of list) {
    const { lines, size } = groupLabel(name, most);
    lines.forEach((text, i) => sheet.letters.push(letter(text, width, y + 3.2 + (i - (lines.length - 1) / 2) * 9, { anchor: "end", size })));
  }
  return width ? width + 8 : 0;
}

export function pie(of: Pie): Drawn {
  const out = blank();
  const total = of.slices.reduce((sum, s) => sum + s.value, 0);
  const [cx, cy, r] = [165, 90, 78];
  let from = 0;
  for (const [i, slice] of of.slices.entries()) {
    const part = slice.value / total;
    if (!part) continue;
    out.sheet.shapes.push({ d: wedge(cx, cy, r, from, from + part), stroke: INK, width: 1, fill: "#FFFFFF" });
    const says = { none: "", value: String(slice.value), percent: `${Number((part * 100).toFixed(1))}%`, angle: `${Number((part * 360).toFixed(1))}°` }[of.show];
    const mid = from + part / 2;
    const all = [slice.name.trim(), says].filter(Boolean);
    const inside = part > 0.12 && all.every((t) => widthOf(t, 9) < (part > 0.3 ? 80 : 54));
    const [tx, ty] = point(cx, cy, inside ? r * 0.6 : r + 10, part > 0.999 ? 0.5 : mid);
    const side = inside ? "middle" : tx >= cx ? "start" : "end";
    all.forEach((t, k) => out.sheet.letters.push(letter(t, part > 0.999 ? cx : tx, (part > 0.999 ? cy : ty) + 3 + (k - (all.length - 1) / 2) * 11, { anchor: side })));
    from += part;
    const next = of.slices[i + 1];
    if (!next) continue;
    const [gx, gy] = point(cx, cy, r, from);
    const [start, both] = [from - part, slice.value + next.value];
    const share = (value: number): Extra => {
      const kept = clamp(value, 0, both);
      return { ...of, slices: swap(swap(of.slices, i, { value: tidy(kept) }), i + 1, { value: tidy(both - kept) }) };
    };
    const unit = [slice.value, next.value].every(Number.isInteger) ? 1 : 0.1;
    out.grips.push({
      id: `slices-${i}`, name: `Edge between ${slice.name || "one slice"} and ${next.name || "the next"}`, value: `${slice.value}, ${next.value}`, x: gx, y: gy,
      set: (to) => {
        const turn = (((Math.atan2(to.x - cx, cy - to.y) / (Math.PI * 2) - start) % 1) + 1) % 1;
        const width = both / total;
        return share(Math.round(((turn > (1 + width) / 2 ? 0 : Math.min(turn, width)) * total) / unit) * unit);
      },
      nudge: (dx, dy) => share(slice.value + (dx || dy) * unit),
    });
  }
  return out;
}

export function histogram(of: Histogram): Drawn {
  const out = blank();
  const side: Axis = { label: of.up, min: 0, max: of.top, step: of.rise };
  const left = Math.max(...ticks(side).map((t) => widthOf(ticklabel(t, side), 9))) + 8;
  const [top, high] = [16, 160];
  const floor = top + high;
  const a = along(of, left, WIDE - left - 10);
  const y = (value: number) => floor - (value / of.top) * high;
  const right = a.x(of.max);
  out.sheet.shapes.push({ d: ticks(side).map((t) => line(left, y(t), right, y(t))).join(" "), ...GRID });
  base(out.sheet, of, a.x, floor, top);
  const skip = Math.ceil(10 / (high / (of.top / of.rise)));
  ticks(side).forEach((t, i) => { if (i % skip === 0) out.sheet.letters.push(letter(ticklabel(t, side), left - 5, y(t) + 3.2, { anchor: "end" })); });
  out.sheet.shapes.push({ d: line(left, top, left, floor), ...EDGE });
  if (of.up.trim()) out.sheet.letters.push(letter(of.up.trim(), 0, 8, { anchor: "start", heavy: true }));
  const unit = of.rise / 5;
  for (const [i, bar] of of.bars.entries()) {
    if (bar.height) out.sheet.shapes.push({ d: box(a.x(bar.from), y(bar.height), a.x(bar.to) - a.x(bar.from), floor - y(bar.height)), fill: "#D9D9D9", ...EDGE });
    const set = (height: number): Extra => ({ ...of, bars: swap(of.bars, i, { height: tidy(clamp(Math.round(height / unit) * unit, 0, of.top)) }) });
    out.grips.push({ id: `bars-${i}`, name: `Bar from ${bar.from} to ${bar.to}`, value: String(bar.height), x: (a.x(bar.from) + a.x(bar.to)) / 2, y: y(bar.height), set: (to) => set(((floor - to.y) / high) * of.top), nudge: (dx, dy) => set(bar.height + dy * unit) });
  }
  return out;
}

const PARTS = ["low", "q1", "median", "q3", "high"] as const;
const PART_NAMES = { low: "Lowest", q1: "Lower quartile", median: "Median", q3: "Upper quartile", high: "Highest" };

export function boxPlot(of: BoxPlot): Drawn {
  const out = blank();
  const row = (i: number) => 22 + i * 40;
  const left = names(out.sheet, of.plots.map((p, i) => ({ name: p.name, y: row(i) }))) + 6;
  const a = along(of, left, WIDE - left - 10);
  const floor = Math.max(1, of.plots.length) * 40 + 8;
  base(out.sheet, of, a.x, floor, 0);
  for (const [i, p] of of.plots.entries()) {
    const y = row(i);
    const [low, q1, median, q3, high] = PARTS.map((k) => a.x(p[k]));
    out.sheet.shapes.push(
      { d: `${line(low, y, q1, y)} ${line(q3, y, high, y)} ${line(low, y - 6, low, y + 6)} ${line(high, y - 6, high, y + 6)}`, ...EDGE },
      { d: box(q1, y - 11, q3 - q1, 22), fill: "#FFFFFF", ...EDGE }, { d: line(median, y - 11, median, y + 11), stroke: INK, width: 1.6 },
    );
    PARTS.forEach((k, n) => {
      const set = (value: number): Extra => ({ ...of, plots: swap(of.plots, i, { [k]: clamp(value, n ? p[PARTS[n - 1]] : of.min, n < 4 ? p[PARTS[n + 1]] : of.max) }) });
      out.grips.push({ id: `plots-${i}-${k}`, name: `${PART_NAMES[k]}${p.name ? ` of ${p.name}` : ""}`, value: String(p[k]), x: a.x(p[k]), y, set: (to) => set(a.read(to.x)), nudge: (dx) => set(a.push(p[k], dx)) });
    });
  }
  return out;
}

export function pyramid(of: Pyramid): Drawn {
  const out = blank();
  const middle = Math.max(26, ...of.groups.map((g) => Math.min(70, widthOf(g.name, 8)))) + 10;
  const half = (WIDE - middle) / 2 - 8;
  const each = Math.min(20, Math.max(11, 200 / of.groups.length));
  const top = 16;
  const floor = top + each * of.groups.length;
  const [zeroL, zeroR] = [8 + half, 8 + half + middle];
  const axis: Axis = { label: "", min: 0, max: of.max, step: of.step };
  const a = along(axis, 0, half);
  const all = ticks(axis);
  const skip = Math.ceil((widthOf(ticklabel(of.max, axis), 8) + 5) / (half / (all.length - 1)));
  out.sheet.shapes.push({ d: all.map((t) => `${line(zeroL - a.x(t), top, zeroL - a.x(t), floor)} ${line(zeroR + a.x(t), top, zeroR + a.x(t), floor)}`).join(" "), ...GRID });
  all.forEach((t, i) => { if (i % skip === 0) for (const x of [zeroL - a.x(t), zeroR + a.x(t)]) out.sheet.letters.push(letter(ticklabel(t, axis), x, floor + 12, { size: 8 })); });
  out.sheet.letters.push(letter(of.left, zeroL - half / 2, 9, { heavy: true }), letter(of.right, zeroR + half / 2, 9, { heavy: true }));
  for (const [i, g] of of.groups.entries()) {
    const y = floor - each * (i + 1);
    const [l, r] = [a.x(g.left), a.x(g.right)];
    if (l) out.sheet.shapes.push({ d: box(zeroL - l, y + 1, l, each - 2), fill: "#B0B0B0", stroke: INK, width: 0.8 });
    if (r) out.sheet.shapes.push({ d: box(zeroR, y + 1, r, each - 2), fill: "#E6E6E6", stroke: INK, width: 0.8 });
    out.sheet.letters.push(letter(groupLabel(g.name, 70).lines[0] ?? "", (zeroL + zeroR) / 2, y + each / 2 + 3, { size: 8 }));
    for (const key of ["left", "right"] as const) {
      const sign = key === "left" ? -1 : 1;
      const zero = key === "left" ? zeroL : zeroR;
      const set = (value: number): Extra => ({ ...of, groups: swap(of.groups, i, { [key]: value }) });
      out.grips.push({ id: `groups-${i}-${key}`, name: `${of[key] || key}, ${g.name || `row ${i + 1}`}`, value: String(g[key]), x: zero + sign * a.x(g[key]), y: y + each / 2, set: (to) => set(a.read(sign * (to.x - zero))), nudge: (dx) => set(a.push(g[key], sign * dx)) });
    }
  }
  out.sheet.shapes.push({ d: `${line(zeroL, top, zeroL, floor)} ${line(zeroR, top, zeroR, floor)} ${line(8, floor, zeroL, floor)} ${line(zeroR, floor, zeroR + half, floor)}`, ...EDGE });
  if (of.label.trim()) out.sheet.letters.push(letter(of.label.trim(), WIDE / 2, floor + 26, { heavy: true }));
  return out;
}

const leavesOf = (text: string) => text.split(/[\s,]+/).filter(Boolean);

export function stem(of: StemLeaf): Drawn {
  const out = blank();
  const gap = Math.max(14, ...of.rows.flatMap((r) => [...leavesOf(r.before), ...leavesOf(r.leaves)]).map((t) => widthOf(t, 10) + 7));
  const back = of.rows.some((r) => r.before.trim()) || of.left.trim() !== "";
  const most = Math.max(3, ...of.rows.map((r) => leavesOf(r.before).length));
  const from = back ? most * gap + 8 : 0;
  const wide = Math.max(18, ...of.rows.map((r) => widthOf(r.stem, 10) + 12));
  const top = back || of.right.trim() ? 18 : 2;
  const floor = top + of.rows.length * 17;
  if (back && of.left.trim()) out.sheet.letters.push(letter(of.left.trim(), from - 6, 9, { anchor: "end", heavy: true }));
  if (of.right.trim()) out.sheet.letters.push(letter(of.right.trim(), from + wide + 6, 9, { anchor: "start", heavy: true }));
  out.sheet.shapes.push({ d: `${line(from + wide, top, from + wide, floor)}${back ? ` ${line(from, top, from, floor)}` : ""}`, ...EDGE });
  for (const [i, r] of of.rows.entries()) {
    const y = top + i * 17 + 12.5;
    out.sheet.letters.push(letter(r.stem, from + wide / 2, y, { size: 10 }));
    leavesOf(r.leaves).forEach((t, k) => out.sheet.letters.push(letter(t, from + wide + gap * (k + 0.6), y, { size: 10 })));
    leavesOf(r.before).reverse().forEach((t, k) => out.sheet.letters.push(letter(t, from - gap * (k + 0.6), y, { size: 10 })));
    out.grips.push({ id: `rows-${i}`, name: `Row ${r.stem || i + 1}`, value: "", x: from + wide / 2, y: y - 3.5 });
  }
  if (of.key.trim()) out.sheet.letters.push(letter(`Key: ${of.key.trim()}`, 0, floor + 20, { anchor: "start" }));
  return out;
}

export function numberLine(of: NumberLine): Drawn {
  const out = blank();
  const a = along(of, 14, WIDE - 28, of.step > 1 ? 10 : 2);
  const rows: { left: number; right: number; row: number }[] = [];
  const placed = of.marks.map((m) => {
    const { lines, size } = groupLabel(m.text.trim(), 84);
    const half = Math.max(4, ...lines.map((t) => widthOf(t, size))) / 2 + 3;
    const x = clamp(a.x(m.at), half - 4, WIDE - half + 4);
    let row = 0;
    if (lines.length) while (rows.some((r) => r.row === row && r.left < x + half && r.right > x - half)) row++;
    if (lines.length) rows.push({ left: x - half, right: x + half, row });
    return { m, x, lines, size, row };
  });
  const tall = Math.max(0, ...placed.map((p) => p.lines.length));
  const step = tall * 9 + 7;
  const y = (Math.max(-1, ...rows.map((r) => r.row)) + 1) * step + of.spans.length * 14 + 14;
  base(out.sheet, of, a.x, y, null, of.numbers);
  const dot = (x: number, at: number, open: boolean) => ({ d: circle(x, at, 3.4), fill: open ? "#FFFFFF" : INK, stroke: INK, width: 1.2 });
  of.spans.forEach((s, i) => {
    const at = y - 14 - i * 14;
    out.sheet.shapes.push({ d: line(a.x(s.from), at, a.x(s.to), at), stroke: INK, width: 1.6 });
    for (const [key, end, way] of [["from", s.start, -1], ["to", s.end, 1]] as const) {
      const x = a.x(s[key]);
      out.sheet.shapes.push(end === "arrow" ? { d: `${line(x + way * 4, at, x - way * 4, at - 4)} L${x - way * 4} ${at + 4} Z`, fill: INK } : dot(x, at, end === "open"));
      const set = (value: number): Extra => ({ ...of, spans: swap(of.spans, i, { [key]: key === "from" ? Math.min(value, s.to) : Math.max(value, s.from) }) });
      out.grips.push({ id: `spans-${i}-${key}`, name: `Range ${i + 1}, ${key === "from" ? "left" : "right"} end`, value: String(s[key]), x, y: at, set: (to) => set(a.read(to.x)), nudge: (dx) => set(a.push(s[key], dx)) });
    }
  });
  placed.forEach(({ m, x, lines, size, row }, i) => {
    const floor = y - of.spans.length * 14 - 12 - row * step;
    if (lines.length) out.sheet.shapes.push({ d: line(a.x(m.at), y, a.x(m.at), floor + 3), stroke: INK, width: 0.6 });
    lines.forEach((text, k) => out.sheet.letters.push(letter(text, x, floor - (lines.length - 1 - k) * 9, { size })));
    out.sheet.shapes.push(dot(a.x(m.at), y, m.open));
    const set = (at: number): Extra => ({ ...of, marks: swap(of.marks, i, { at }) });
    out.grips.push({ id: `marks-${i}`, name: `Mark ${m.text || i + 1}`, value: String(m.at), x: a.x(m.at), y, set: (to) => set(a.read(to.x)), nudge: (dx) => set(a.push(m.at, dx)) });
  });
  return out;
}

export function gantt(of: Gantt): Drawn {
  const out = blank();
  const row = (i: number) => 11 + i * 20;
  const left = names(out.sheet, of.tasks.map((t, i) => ({ name: t.name, y: row(i) }))) + 6;
  const axis: Axis = { label: of.label, min: 0, max: of.max, step: of.step };
  const a = along(axis, left, WIDE - left - 10, 2);
  const floor = of.tasks.length * 20 + 2;
  base(out.sheet, axis, a.x, floor, 0);
  out.sheet.shapes.push({ d: line(left, 0, left, floor), ...EDGE });
  for (const [i, t] of of.tasks.entries()) {
    const [x, end] = [a.x(t.from), a.x(t.from + t.lasts)];
    if (t.lasts) out.sheet.shapes.push({ d: box(x, row(i) - 6, end - x, 12), fill: "#BDBDBD", stroke: INK, width: 0.9 });
    const start = (value: number): Extra => ({ ...of, tasks: swap(of.tasks, i, { from: Math.min(value, tidy(of.max - t.lasts)) }) });
    const stop = (value: number): Extra => ({ ...of, tasks: swap(of.tasks, i, { lasts: tidy(Math.max(0, value - t.from)) }) });
    out.grips.push(
      { id: `tasks-${i}-from`, name: `Start of ${t.name || `task ${i + 1}`}`, value: `starts ${t.from}`, x, y: row(i), set: (to) => start(a.read(to.x)), nudge: (dx) => start(a.push(t.from, dx)) },
      { id: `tasks-${i}-lasts`, name: `End of ${t.name || `task ${i + 1}`}`, value: `lasts ${t.lasts}`, x: end, y: row(i), set: (to) => stop(a.read(to.x)), nudge: (dx) => stop(a.push(t.from + t.lasts, dx)) },
    );
  }
  return out;
}

function symbol(kind: Pictogram["symbol"], x: number, y: number, part: number) {
  if (kind === "square") return box(x, y, 16 * part, 16);
  if (kind === "circle") return part > 0.999 ? circle(x + 8, y + 8, 8) : wedge(x + 8, y + 8, 8, 0.5, 0.5 + part);
  const w = 16 * part;
  return part > 0.999 ? `${circle(x + 8, y + 3.4, 3.4)} M${x + 3} ${y + 8} L${x + 13} ${y + 8} L${x + 11.5} ${y + 16} L${x + 4.5} ${y + 16} Z` : box(x + 3, y + 8, Math.max(1, w * 0.6), 8);
}

export function pictogram(of: Pictogram): Drawn {
  const out = blank();
  const row = (i: number) => 11 + i * 24;
  const left = names(out.sheet, of.rows.map((r, i) => ({ name: r.name, y: row(i) }))) + 6;
  const each = Math.min(20, (WIDE - left - 4) / Math.max(1, ...of.rows.map((r) => Math.ceil(r.value / of.each))));
  const floor = of.rows.length * 24;
  for (const [i, r] of of.rows.entries()) {
    const count = r.value / of.each;
    for (let k = 0; k < count - 1e-9; k++) out.sheet.shapes.push({ d: symbol(of.symbol, left + k * each, row(i) - 8, Math.min(1, count - k)), fill: "#BDBDBD", stroke: INK, width: 0.9 });
    const unit = of.each / 4;
    const set = (value: number): Extra => ({ ...of, rows: swap(of.rows, i, { value: tidy(clamp(Math.round(value / unit) * unit, 0, of.each * 14)) }) });
    out.grips.push({ id: `rows-${i}`, name: r.name || `Row ${i + 1}`, value: String(r.value), x: left + count * each, y: row(i), set: (to) => set(((to.x - left) / each) * of.each), nudge: (dx) => set(r.value + dx * unit) });
  }
  out.sheet.shapes.push({ d: line(left - 4, 0, left - 4, floor), ...EDGE }, { d: symbol(of.symbol, 26, floor + 9, 1), fill: "#BDBDBD", stroke: INK, width: 0.9 });
  out.sheet.letters.push(letter("Key", 0, floor + 20, { anchor: "start", heavy: true }), letter(`means ${of.each}${of.unit.trim() ? ` ${of.unit.trim()}` : ""}`, 48, floor + 20, { anchor: "start" }));
  return out;
}
