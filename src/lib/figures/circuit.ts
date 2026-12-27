import { box, circle, line, type Shape } from "@/lib/designs/art";
import { INK, letter, type Sheet } from "./plot";
import type { Circuit } from "./types";
import { widthOf } from "./widths";

type Part = Circuit["components"][number];

const WIRE = 1.2;
const HALF = 14;
const stroke = (d: string, width = WIRE): Shape => ({ d, stroke: INK, width });

function pointer(x: number, y: number, dx: number, dy: number): Shape[] {
  const length = Math.hypot(dx, dy);
  const [ux, uy] = [dx / length, dy / length];
  const [tipX, tipY] = [x + dx, y + dy];
  const wing = (side: number) => `${(tipX - ux * 5 - uy * side * 2.2).toFixed(2)} ${(tipY - uy * 5 + ux * side * 2.2).toFixed(2)}`;
  return [stroke(line(x, y, tipX - ux * 4, tipY - uy * 4), 0.9), { d: `M${tipX.toFixed(2)} ${tipY.toFixed(2)} L${wing(1)} L${wing(-1)} Z`, fill: INK }];
}

function symbol(kind: Part["kind"], x: number, y: number): Shape[] {
  const body = { d: box(x - HALF, y - 5, HALF * 2, 10), stroke: INK, fill: "#FFFFFF", width: WIRE };
  const round = { d: circle(x, y, 10), stroke: INK, fill: "#FFFFFF", width: WIRE };
  const blank = { d: box(x - HALF, y - 3, HALF * 2, 6), fill: "#FFFFFF" };
  const leads = (reach: number) => [stroke(line(x - HALF, y, x - reach, y)), stroke(line(x + reach, y, x + HALF, y))];
  const spark = (ox: number, way: number) => (way > 0 ? pointer(ox, y - 9, 7, -8) : pointer(ox + 7, y - 21, -7, 8));
  switch (kind) {
    case "resistor":
      return [body];
    case "variable resistor":
      return [body, ...pointer(x - 11, y + 12, 23, -24)];
    case "thermistor":
      return [body, stroke(`${line(x - 13, y + 11, x - 7, y + 11)} L${x + 10} ${y - 11}`)];
    case "LDR":
      return [body, ...spark(x - 12, -1), ...spark(x - 3, -1)];
    case "fuse":
      return [body, stroke(line(x - HALF, y, x + HALF, y))];
    case "lamp":
      return [blank, ...leads(10), round, stroke(`${line(x - 7.07, y - 7.07, x + 7.07, y + 7.07)} ${line(x - 7.07, y + 7.07, x + 7.07, y - 7.07)}`)];
    case "ammeter":
    case "motor":
      return [blank, ...leads(10), round];
    case "open switch":
    case "closed switch": {
      const lifted = kind === "open switch";
      return [blank, stroke(line(x - 9, y - (lifted ? 1.5 : 0), x + (lifted ? 7 : 9), y - (lifted ? 10 : 0))), stroke(line(x - HALF, y, x - 11, y)), stroke(line(x + 11, y, x + HALF, y)), ...[-9, 9].map((dx) => ({ d: circle(x + dx, y, 2), fill: "#FFFFFF", stroke: INK, width: 1 }))];
    }
    case "diode":
    case "LED":
      return [blank, ...leads(7), { d: `M${x - 7} ${y - 7} L${x + 7} ${y} L${x - 7} ${y + 7} Z`, stroke: INK, fill: "#FFFFFF", width: WIRE }, stroke(line(x + 7, y - 7, x + 7, y + 7)), stroke(line(x - 7, y, x + 7, y)), ...(kind === "LED" ? [...spark(x - 2, 1), ...spark(x + 6, 1)] : [])];
  }
}

function source(supply: Circuit["supply"], x: number, y: number): Shape[] {
  const cell = (cx: number) => [stroke(line(cx - 3, y - 9, cx - 3, y + 9)), stroke(line(cx + 3, y - 4.5, cx + 3, y + 4.5), 2.6)];
  if (supply === "cell") return [{ d: box(x - 3, y - 3, 6, 6), fill: "#FFFFFF" }, ...cell(x)];
  if (supply === "battery") return [{ d: box(x - 17, y - 3, 34, 6), fill: "#FFFFFF" }, ...cell(x - 14), ...cell(x + 14), stroke(line(x - 10, y, x + 10, y), 1), { d: `${box(x - 6, y - 2, 3, 4)} ${box(x + 3, y - 2, 3, 4)}`, fill: "#FFFFFF" }];
  return [{ d: box(x - 12, y - 3, 24, 6), fill: "#FFFFFF" }, ...[-12, 12].map((dx) => ({ d: circle(x + dx, y, 2.4), fill: "#FFFFFF", stroke: INK, width: WIRE }))];
}

const meter = (kind: Part["kind"]) => (kind === "ammeter" ? "A" : kind === "motor" ? "M" : "");
const above = (kind: Part["kind"]) => (kind === "LDR" || kind === "LED" ? 25 : kind === "variable resistor" || kind === "thermistor" ? 17 : 14);

export function circuitRows(circuit: Circuit) {
  const main = circuit.components.filter((c) => c.branch === 0);
  const branches = [...new Set(circuit.components.map((c) => c.branch).filter((b) => b > 0))].sort((a, b) => a - b).map((b) => circuit.components.filter((c) => c.branch === b));
  if (branches.length) return { top: main, below: branches };
  const top = main.length > 2 ? main.slice(0, Math.floor(main.length / 2)) : [];
  return { top, below: [main.slice(top.length)] };
}

export function circuitSheet(circuit: Circuit): Sheet {
  const spots: Sheet["spots"] = [];
  const sheet: Sheet = { shapes: [], letters: [], spots };
  const { top, below } = circuitRows(circuit);
  const room = (c: Part) => Math.max(62, widthOf(c.label.trim(), 9) + 18, c.voltmeter.trim() ? 74 : 0);
  const length = (row: Part[], extra = 0) => row.reduce((sum, c) => sum + room(c), extra);
  const width = Math.max(200, length(top, 80) + 30, ...below.map((row) => length(row) + 50));
  const under = (row: Part[]) => (row.some((c) => c.voltmeter.trim()) ? 34 : 0);

  const lay = (row: Part[], from: number, to: number, y: number) => {
    const spare = (to - from - length(row)) / (row.length || 1);
    let x = from;
    for (const c of row) {
      const each = room(c) + spare;
      const cx = x + each / 2;
      spots[circuit.components.indexOf(c)] = { x: cx, y };
      sheet.shapes.push(...symbol(c.kind, cx, y));
      if (meter(c.kind)) sheet.letters.push(letter(meter(c.kind), cx, y + 3.3));
      const text = c.label.trim();
      if (text && text !== meter(c.kind)) sheet.letters.push(letter(text, cx, y - above(c.kind)));
      const volts = c.voltmeter.trim();
      if (volts) {
        const [low, side] = [y + 28, 28];
        sheet.shapes.push(
          stroke(`M${cx - side} ${y} L${cx - side} ${low} L${cx + side} ${low} L${cx + side} ${y}`),
          { d: circle(cx, low, 10), stroke: INK, fill: "#FFFFFF", width: WIRE },
          ...[-side, side].map((dx) => ({ d: circle(cx + dx, y, 2), fill: INK })),
        );
        sheet.letters.push(letter("V", cx, low + 3.3));
        if (volts !== "V") sheet.letters.push(letter(volts, cx, low + 21));
      }
      x += each;
    }
  };

  const first = 30;
  const rows: number[] = [];
  let y = first + under(top) + (under(top) && top.some((c) => c.voltmeter.trim() && c.voltmeter.trim() !== "V") ? 12 : 0);
  for (const row of below) {
    y += 34 + Math.max(...row.map((c) => above(c.kind)), 14);
    rows.push(y);
    y += under(row) + (row.some((c) => c.voltmeter.trim() && c.voltmeter.trim() !== "V") ? 12 : 0);
  }
  const last = rows[rows.length - 1];
  sheet.shapes.push(stroke(`${line(0, first, width, first)} L${width} ${last} L0 ${last} Z`));
  for (const at of rows.slice(0, -1)) sheet.shapes.push(stroke(line(0, at, width, at)), ...[0, width].map((x) => ({ d: circle(x, at, 2), fill: INK })));
  const centre = top.length ? 45 : width / 2;
  sheet.shapes.push(...source(circuit.supply, centre, first));
  if (circuit.supply === "a.c. supply") sheet.letters.push(letter("~", centre, first + 3.5, { size: 12 }));
  if (circuit.supply === "d.c. supply") sheet.letters.push(letter("+", centre - 12, first - 5), letter("−", centre + 12, first - 5));
  if (circuit.supplyLabel.trim()) sheet.letters.push(letter(circuit.supplyLabel.trim(), centre, first - (circuit.supply === "d.c. supply" ? 15 : 14)));
  lay(top, 80, width, first);
  below.forEach((row, i) => lay(row, 15, width - 15, rows[i]));
  return sheet;
}
