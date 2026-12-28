import { line } from "@/lib/designs/art";
import { INK, letter, type Sheet } from "./plot";
import { widthOf } from "./widths";

type Node =
  | { kind: "text"; text: string }
  | { kind: "row"; items: Node[] }
  | { kind: "over"; top: Node; bottom: Node }
  | { kind: "root"; inside: Node }
  | { kind: "script"; base: Node; up?: Node; down?: Node }
  | { kind: "group"; inside: Node; open: string; shut: string }
  | { kind: "matrix"; rows: Node[][] };

const PAIRS: Record<string, string> = { "(": ")", "[": "]" };
const STACKED = /^[∫Σ∑]$/;

export function balanced(text: string) {
  const open: string[] = [];
  for (const c of text) {
    if (PAIRS[c]) open.push(PAIRS[c]);
    else if (c === ")" || c === "]") if (open.pop() !== c) return false;
  }
  return !open.length;
}

const RAISED = "⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻ⁿ";
const LOWERED = "₀₁₂₃₄₅₆₇₈₉₊₋";
const LIMITS = new RegExp(`^([${LOWERED}]*)([${RAISED}]*)$`);
const plain = (text: string, set: string) => [...text].map((c) => "0123456789+−n"[set.indexOf(c)]).join("");

const TOKEN = /[\p{L}′″]+|\d[\d.,]*|[²³¹⁰⁴⁵⁶⁷⁸⁹⁺⁻ⁿ⁽⁾₀₁₂₃₄₅₆₇₈₉₊₋]+|\s+|./gu;

export function parse(text: string): Node {
  const tokens: string[] = text.trim().match(TOKEN) ?? [];
  let at = 0;
  const bare = (node: Node): Node => (node.kind === "group" && node.open === "(" ? node.inside : node);

  function matrix(): Node | undefined {
    const shut = tokens.indexOf("]", at);
    const inside = tokens.slice(at, shut).join("");
    if (shut < 0 || !inside.includes(";") || inside.includes("[")) return undefined;
    at = shut + 1;
    return { kind: "matrix", rows: inside.split(";").map((cells) => cells.split(",").map(parse)) };
  }

  function atom(): Node {
    const token = tokens[at++] ?? "";
    const grid = token === "[" ? matrix() : undefined;
    if (grid) return grid;
    if (PAIRS[token]) {
      const inside = row(PAIRS[token]);
      at++;
      return { kind: "group", inside, open: token, shut: PAIRS[token] };
    }
    if (token === "√") return { kind: "root", inside: bare(tokens[at] ? atom() : { kind: "text", text: "" }) };
    return { kind: "text", text: token };
  }

  function limits(base: Node): Node {
    const found = base.kind === "text" && STACKED.test(base.text) && LIMITS.exec(tokens[at] ?? "");
    if (!found) return base;
    at++;
    const [down, up] = [plain(found[1], LOWERED), plain(found[2], RAISED)].map((text): Node | undefined => (text ? { kind: "text", text } : undefined));
    return { kind: "script", base, up, down };
  }

  function scripted(): Node {
    let base = limits(atom());
    while (tokens[at] === "^" || tokens[at] === "_") {
      const up = tokens[at++] === "^";
      const sign = /^[-−+]$/.test(tokens[at] ?? "") ? tokens[at++] : "";
      const value = bare(atom());
      const script: Node = sign ? { kind: "row", items: [{ kind: "text", text: sign }, value] } : value;
      base = base.kind === "script" && !(up ? base.up : base.down) ? { ...base, [up ? "up" : "down"]: script } : { kind: "script", base, [up ? "up" : "down"]: script };
    }
    return base;
  }

  const joins = (node: Node | undefined) => Boolean(node && !(node.kind === "text" && /^(?:\s+|[=+\-−×÷·<>≤≥≈,;:|]|→)$/.test(node.text)) && !(node.kind === "script" && node.base.kind === "text" && STACKED.test(node.base.text)));

  function row(until?: string): Node {
    const items: Node[] = [];
    while (at < tokens.length && tokens[at] !== until) {
      if (tokens[at] !== "/") {
        items.push(scripted());
        continue;
      }
      at++;
      while (items.length && items[items.length - 1].kind === "text" && !(items[items.length - 1] as { text: string }).text.trim()) items.pop();
      const above: Node[] = [];
      if (items.length && items[items.length - 1].kind === "group") above.unshift(items.pop()!);
      else while (joins(items[items.length - 1]) && items[items.length - 1].kind !== "group" && items[items.length - 1].kind !== "over") above.unshift(items.pop()!);
      while (tokens[at] && !tokens[at].trim()) at++;
      const under: Node[] = [];
      if (PAIRS[tokens[at]]) under.push(scripted());
      else while (at < tokens.length && tokens[at] !== until && tokens[at] !== "/" && !PAIRS[tokens[at]] && joins({ kind: "text", text: tokens[at] })) under.push(scripted());
      const wrap = (nodes: Node[]): Node => (nodes.length === 1 ? bare(nodes[0]) : { kind: "row", items: nodes });
      items.push({ kind: "over", top: wrap(above), bottom: wrap(under) });
    }
    return items.length === 1 ? items[0] : { kind: "row", items };
  }

  return row();
}

const OPERATOR = /^[=+\-−±×÷<>≤≥≈→]$/;

function spaced(items: Node[]) {
  const operator = (node: Node | undefined) => node?.kind === "text" && OPERATOR.test(node.text);
  const solid = items.filter((node, i) => !(node.kind === "text" && !node.text.trim() && (!i || i === items.length - 1 || operator(items[i - 1]) || operator(items[i + 1]))));
  return solid.map((node, i): Node => {
    if (node.kind !== "text" || !operator(node)) return node;
    const text = node.text.replace("-", "−");
    return { kind: "text", text: !i || operator(solid[i - 1]) || (i === solid.length - 1 && i > 0) ? text : ` ${text} ` };
  });
}

type Set = { width: number; up: number; down: number; draw: (sheet: Sheet, x: number, y: number) => void };

function set(node: Node, size: number): Set {
  switch (node.kind) {
    case "text": {
      const { text } = node;
      if (text === "∫") return { width: size * 0.62, up: size * 1.25, down: size * 0.6, draw: (s, x, y) => s.letters.push(letter("∫", x, y + size * 0.15, { size: size * 1.5, anchor: "start" })) };
      const width = widthOf(text, size);
      return { width, up: size * 0.8, down: size * 0.24, draw: (s, x, y) => void (text.trim() && s.letters.push(letter(text.trim(), x + widthOf(/^\s*/.exec(text)![0], size), y, { size, anchor: "start" }))) };
    }
    case "row": {
      const all = spaced(node.items).map((item) => set(item, size));
      return {
        width: all.reduce((sum, item) => sum + item.width, 0),
        up: Math.max(size * 0.8, ...all.map((item) => item.up)),
        down: Math.max(size * 0.24, ...all.map((item) => item.down)),
        draw: (s, x, y) => void all.reduce((left, item) => (item.draw(s, left, y), left + item.width), x),
      };
    }
    case "over": {
      const [top, bottom] = [set(node.top, size), set(node.bottom, size)];
      const width = Math.max(top.width, bottom.width) + 6;
      const axis = size * 0.32;
      return {
        width: width + 4,
        up: axis + 3 + top.down + top.up,
        down: 3 + bottom.up + bottom.down - axis,
        draw: (s, x, y) => {
          const middle = x + 2 + width / 2;
          s.shapes.push({ d: line(x + 2, y - axis, x + 2 + width, y - axis), stroke: INK, width: 0.9 });
          top.draw(s, middle - top.width / 2, y - axis - 3 - top.down);
          bottom.draw(s, middle - bottom.width / 2, y - axis + 3 + bottom.up);
        },
      };
    }
    case "root": {
      const inside = set(node.inside, size);
      const lead = size * 0.6;
      return {
        width: lead + inside.width + 3,
        up: inside.up + 3,
        down: inside.down,
        draw: (s, x, y) => {
          const [high, low] = [y - inside.up - 1.5, y + inside.down];
          s.shapes.push({ d: `M${(x + 1).toFixed(2)} ${(y - size * 0.25).toFixed(2)} L${(x + lead * 0.35).toFixed(2)} ${(y - size * 0.35).toFixed(2)} L${(x + lead * 0.62).toFixed(2)} ${low.toFixed(2)} L${(x + lead).toFixed(2)} ${high.toFixed(2)} L${(x + lead + inside.width + 2).toFixed(2)} ${high.toFixed(2)}`, stroke: INK, width: 0.9 });
          inside.draw(s, x + lead + 1, y);
        },
      };
    }
    case "script": {
      const base = set(node.base, size);
      const [up, down] = [node.up, node.down].map((part) => part && set(part, size * 0.7));
      const lift = Math.max(size * 0.42, base.up - size * 0.35);
      const drop = Math.max(size * 0.2, base.down);
      return {
        width: base.width + Math.max(up?.width ?? 0, down?.width ?? 0) + 1,
        up: Math.max(base.up, up ? lift + up.up : 0),
        down: Math.max(base.down, down ? drop + down.down : 0),
        draw: (s, x, y) => {
          base.draw(s, x, y);
          up?.draw(s, x + base.width + 0.5, y - lift);
          down?.draw(s, x + base.width + 0.5, y + drop);
        },
      };
    }
    case "matrix": {
      const cells = node.rows.map((cellsAcross) => cellsAcross.map((cell) => set(cell, size)));
      const widths = Array.from({ length: Math.max(...cells.map((r) => r.length)) }, (_, i) => Math.max(...cells.map((r) => r[i]?.width ?? 0)));
      const heights = cells.map((r) => ({ up: Math.max(...r.map((cell) => cell.up)), down: Math.max(...r.map((cell) => cell.down)) }));
      const [edge, across, between] = [size * 0.55, size * 1.1, size * 0.4];
      const width = widths.reduce((sum, w) => sum + w, 0) + across * (widths.length - 1) + edge * 2;
      const tall = heights.reduce((sum, h) => sum + h.up + h.down, 0) + between * (heights.length - 1);
      const axis = size * 0.28;
      return { width: width + 2, up: tall / 2 + axis + 2, down: tall / 2 - axis + 2, draw: (s, x, y) => {
        const [high, low] = [y - axis - tall / 2 - 1.5, y - axis + tall / 2 + 1.5];
        for (const [side, way] of [[x + 1, 1], [x + 1 + width, -1]]) s.shapes.push({ d: `M${(side + 3.5 * way).toFixed(2)} ${high.toFixed(2)} L${side.toFixed(2)} ${high.toFixed(2)} L${side.toFixed(2)} ${low.toFixed(2)} L${(side + 3.5 * way).toFixed(2)} ${low.toFixed(2)}`, stroke: INK, width: 1 });
        cells.reduce((top, r, i) => {
          r.reduce((left, cell, j) => {
            cell.draw(s, left + (widths[j] - cell.width) / 2, top + heights[i].up);
            return left + widths[j] + across;
          }, x + 1 + edge);
          return top + heights[i].up + heights[i].down + between;
        }, y - axis - tall / 2);
      } };
    }
    case "group": {
      const inside = set(node.inside, size);
      const tall = inside.up + inside.down;
      if (tall <= size * 1.45) {
        const width = widthOf(node.open, size);
        return { ...inside, width: inside.width + width * 2, draw: (s, x, y) => {
          s.letters.push(letter(node.open, x, y, { size, anchor: "start" }), letter(node.shut, x + width + inside.width, y, { size, anchor: "start" }));
          inside.draw(s, x + width, y);
        } };
      }
      const wide = 6;
      return { width: inside.width + wide * 2, up: inside.up + 1, down: inside.down + 1, draw: (s, x, y) => {
        const [high, low, middle] = [y - inside.up, y + inside.down, y + (inside.down - inside.up) / 2];
        const side = (from: number, way: number) => (node.open === "(" ? `M${(from + 4 * way).toFixed(2)} ${high.toFixed(2)} C${(from - way).toFixed(2)} ${(high + tall * 0.25).toFixed(2)} ${(from - way).toFixed(2)} ${(middle + tall * 0.25).toFixed(2)} ${(from + 4 * way).toFixed(2)} ${low.toFixed(2)}` : `M${(from + 4 * way).toFixed(2)} ${high.toFixed(2)} L${(from + way).toFixed(2)} ${high.toFixed(2)} L${(from + way).toFixed(2)} ${low.toFixed(2)} L${(from + 4 * way).toFixed(2)} ${low.toFixed(2)}`);
        s.shapes.push({ d: `${side(x, 1)} ${side(x + inside.width + wide * 2, -1)}`, stroke: INK, width: 1 });
        inside.draw(s, x + wide, y);
      } };
    }
  }
}

export const equationWidth = (text: string) => set(parse(text), 11).width;

export function equationSheet(equations: string[]): Sheet {
  const sheet: Sheet = { shapes: [], letters: [] };
  let y = 0;
  for (const text of equations) {
    const row = set(parse(text), 11);
    row.draw(sheet, 0, y + row.up);
    y += row.up + row.down + 10;
  }
  return sheet;
}
