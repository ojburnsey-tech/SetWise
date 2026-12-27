import { groupLabel, steps } from "../plot";
import type { Axis } from "../types";
import { widthOf } from "../widths";
import { boxPlot, gantt, histogram, numberLine, pictogram, pie, pyramid, stem, type Drawn } from "./charts";
import { apparatus, atom, boxes, scale, shellsOf, solid, venn } from "./pictures";
import { EXTRA_NAMES, type Extra } from "./types";

export * from "./types";

const kept = new WeakMap<Extra, Drawn>();

function make(of: Extra): Drawn {
  switch (of.type) {
    case "pie": return pie(of);
    case "histogram": return histogram(of);
    case "box": return boxPlot(of);
    case "pyramid": return pyramid(of);
    case "stem": return stem(of);
    case "line": return numberLine(of);
    case "gantt": return gantt(of);
    case "venn": return venn(of);
    case "boxes": return boxes(of);
    case "atom": return atom(of);
    case "solid": return solid(of);
    case "apparatus": return apparatus(of);
    case "pictogram": return pictogram(of);
    case "scale": return scale(of);
  }
}

export function drawExtra(of: Extra) {
  const drawn = kept.get(of) ?? make(of);
  kept.set(of, drawn);
  return drawn;
}

function badScale({ min, max, step }: Pick<Axis, "min" | "max" | "step">) {
  if (max <= min || step <= 0) return "Make the scale run from a smaller number to a bigger one";
  const count = (max - min) / step;
  return Math.abs(count - Math.round(count)) > 1e-6 || steps({ min, max, step, label: "" }) < 2 || count > 30 ? "Choose a scale that divides into 2 to 30 equal steps" : "";
}

const FULL = [2, 8, 8, 18];

export function extraFaults(of: Extra): string[] {
  const out: string[] = [];
  const outside = (values: number[], min: number, max: number) => values.some((v) => v < min - 1e-9 || v > max + 1e-9);
  const say = (bad: boolean, words: string) => bad && out.push(words);
  switch (of.type) {
    case "pie":
      say(!(of.slices.reduce((sum, s) => sum + s.value, 0) > 0), "Give at least one slice a value above 0");
      break;
    case "histogram": {
      const bad = badScale(of) || badScale({ min: 0, max: of.top, step: of.rise });
      if (bad) return [bad];
      say(of.bars.some((b) => b.to <= b.from), "Make each bar end after it starts");
      say(of.bars.some((b, i) => of.bars.some((o, k) => k > i && o.from < b.to - 1e-9 && b.from < o.to - 1e-9)), "Stop the bars overlapping");
      say(outside(of.bars.flatMap((b) => [b.from, b.to]), of.min, of.max) || outside(of.bars.map((b) => b.height), 0, of.top), "Make the scales long enough for every bar");
      break;
    }
    case "box": {
      const bad = badScale(of);
      if (bad) return [bad];
      say(of.plots.some((p) => !(p.low <= p.q1 && p.q1 <= p.median && p.median <= p.q3 && p.q3 <= p.high)), "Put the five values of each box plot in order, smallest first");
      say(outside(of.plots.flatMap((p) => [p.low, p.high]), of.min, of.max), "Make the scale long enough for every box plot");
      break;
    }
    case "pyramid": {
      const bad = badScale({ min: 0, max: of.max, step: of.step });
      if (bad) return [bad];
      say(outside(of.groups.flatMap((g) => [g.left, g.right]), 0, of.max), "Make the scale long enough for every bar");
      break;
    }
    case "stem": {
      const back = of.rows.some((r) => r.before.trim());
      say(Math.max(...of.rows.map((r) => r.leaves.split(/[\s,]+/).filter(Boolean).length)) + (back ? Math.max(...of.rows.map((r) => r.before.split(/[\s,]+/).filter(Boolean).length)) : 0) > 24, "Use fewer leaves so the rows fit across the page");
      break;
    }
    case "line": {
      const bad = badScale(of);
      if (bad) return [bad];
      say(outside([...of.marks.map((m) => m.at), ...of.spans.flatMap((s) => [s.from, s.to])], of.min, of.max), "Make the line long enough for every mark");
      say(of.spans.some((s) => s.to <= s.from), "Make each range end after it starts");
      break;
    }
    case "gantt": {
      const bad = badScale({ min: 0, max: of.max, step: of.step });
      if (bad) return [bad];
      say(outside(of.tasks.map((t) => t.from + t.lasts), 0, of.max), "Make the scale long enough for every task");
      break;
    }
    case "venn":
      say((Object.entries({ onlyA: 62, onlyB: 62, ab: 44, outside: 60, ...(of.sets === "3" ? { onlyA: 54, onlyB: 54, ab: 40, onlyC: 72, ac: 32, bc: 32, abc: 34 } : {}) }) as [keyof typeof of, number][]).some(([key, width]) => !groupLabel(String(of[key]), width).fits), "Shorten the words so they fit inside the circles");
      break;
    case "boxes": {
      const count = of.boxes.length;
      say(of.arrows.some((a) => a.from > count || a.to > count), "Join each arrow to a box that is there");
      say(of.arrows.some((a) => a.from === a.to), "Join each arrow to two different boxes");
      const xs = of.boxes.map((b) => b.across);
      const ys = of.boxes.map((b) => b.up);
      say(Math.max(...xs) - Math.min(...xs) > 620 || Math.max(...ys) - Math.min(...ys) > 640, "Move the boxes closer together so they fit on the page");
      say(of.boxes.some((b) => !groupLabel(b.text, b.shape === "circle" ? 46 : 84).fits), "Shorten the words so they fit in their boxes");
      break;
    }
    case "atom":
      say(of.atoms.some((a) => !/^\s*\d+(?:[\s,.]+\d+)*\s*$/.test(a.shells)), "Write the electrons in each shell with commas, such as 2,8,1");
      if (!out.length) {
        const all = of.atoms.map((a) => shellsOf(a.shells));
        say(all.some((s) => s.length > 4 || s.some((n, i) => n > FULL[i])), "Use up to four shells holding no more than 2, 8, 8 and 18 electrons");
        say(of.shared % 2 !== 0 || of.shared > 6, "Share 2, 4 or 6 electrons in each bond");
        say(of.shared > 0 && of.atoms.length > 1 && all.some((s, i) => ((i && i < all.length - 1 ? 2 : 1) * of.shared) / 2 > s[s.length - 1]), "Share no more electrons than each atom has in its outer shell");
      }
      break;
    case "apparatus": {
      const xs = of.things.map((t) => t.across);
      const ys = of.things.map((t) => t.up);
      say(Math.max(...xs) - Math.min(...xs) > 420 || Math.max(...ys) - Math.min(...ys) > 420, "Move the apparatus closer together so it fits on the page");
      break;
    }
    case "pictogram":
      say(!(of.each > 0), "Make each symbol stand for more than 0");
      say(of.each > 0 && of.rows.some((r) => r.value / of.each > 14), "Make each symbol stand for more, so there are at most 14 in a row");
      break;
    case "scale": {
      const bad = badScale(of);
      if (bad) return [bad];
      say(of.parts > 10 || (steps({ ...of, label: "" }) * of.parts) > 120, "Use fewer small marks so they can be read");
      say(outside([of.reading], of.min, of.max), "Keep the reading on the scale");
      break;
    }
    case "solid":
      break;
  }
  return out;
}

export function extraFits(of: Extra) {
  const { shapes, letters } = drawExtra(of).sheet;
  return !shapes.some((s) => /NaN|Infinity/.test(s.d)) && letters.every((l) => Number.isFinite(l.x) && Number.isFinite(l.y) && widthOf(l.text, l.size) < 700);
}

export function describeExtra(of: Extra): string {
  const list = (items: string[]) => items.filter(Boolean).join("; ");
  const says = (() => {
    switch (of.type) {
      case "pie": return list(of.slices.map((s) => (of.show === "none" ? s.name : `${s.name} ${s.value}`)));
      case "histogram": return `${of.label} against ${of.up}. ${list(of.bars.map((b) => `${b.from} to ${b.to}, height ${b.height}`))}`;
      case "box": return `${of.label} from ${of.min} to ${of.max}. ${list(of.plots.map((p) => `${p.name ? `${p.name}: ` : ""}lowest ${p.low}, lower quartile ${p.q1}, median ${p.median}, upper quartile ${p.q3}, highest ${p.high}`))}`;
      case "pyramid": return `${of.label}. ${list(of.groups.map((g) => `${g.name}: ${of.left} ${g.left}, ${of.right} ${g.right}`))}`;
      case "stem": return `${list(of.rows.map((r) => `${r.before ? `${r.before} | ` : ""}${r.stem} | ${r.leaves}`))}. Key: ${of.key}`;
      case "line": return `${of.label ? `${of.label}, from` : "From"} ${of.min} to ${of.max}. ${list([...of.marks.map((m) => `${m.open ? "open dot" : "dot"} at ${m.at}${m.text ? `, ${m.text}` : ""}`), ...of.spans.map((s) => `range from ${s.from} (${s.start}) to ${s.to} (${s.end})`)])}`;
      case "gantt": return `${of.label}. ${list(of.tasks.map((t) => `${t.name} starts at ${t.from} and lasts ${t.lasts}`))}`;
      case "venn": return list([`${of.a} only: ${of.onlyA}`, `${of.b} only: ${of.onlyB}`, `both ${of.a} and ${of.b}: ${of.ab}`, ...(of.sets === "3" ? [`${of.c} only: ${of.onlyC}`, `${of.a} and ${of.c}: ${of.ac}`, `${of.b} and ${of.c}: ${of.bc}`, `all three: ${of.abc}`] : []), of.outside && `outside: ${of.outside}`]);
      case "boxes": {
        const name = (n: number) => of.boxes[n - 1]?.text.trim() || of.boxes[n - 1]?.shape || "";
        return list([...of.boxes.map((b) => (["AND", "OR", "NOT", "NAND", "NOR", "XOR"].includes(b.shape) ? `${b.shape} gate ${b.text}`.trim() : b.text)), ...of.arrows.map((a) => `${name(a.from)} ${a.style === "both" ? "to and from" : "to"} ${name(a.to)}${a.text ? ` (${a.text})` : ""}`)]);
      }
      case "atom": return `${list(of.atoms.map((a) => `${a.symbol}${a.charge ? ` ${a.charge}` : ""} with shells ${a.shells}`))}${of.shared && of.atoms.length > 1 ? `, sharing ${of.shared} electrons` : ""}`;
      case "solid": return `${of.shape}${[["width or radius", of.wide], ["height", of.high], ["depth", of.deep], ["sloping edge", of.slant]].map(([k, v]) => (v ? `, ${k} ${v}` : "")).join("")}`;
      case "apparatus": return list(of.things.map((t) => `${t.what}${t.liquid ? " with liquid" : ""}${t.text ? ` labelled ${t.text}` : ""}`));
      case "pictogram": return `One symbol means ${of.each} ${of.unit}. ${list(of.rows.map((r) => `${r.name} ${r.value / of.each} symbols`))}`;
      case "scale": return `${of.look} from ${of.min} to ${of.max} ${of.unit}${of.shown ? `, reading ${of.reading}` : ""}`;
    }
  })();
  const name = EXTRA_NAMES[of.type];
  return `${name.charAt(0).toUpperCase()}${name.slice(1)}. ${says}.`;
}
