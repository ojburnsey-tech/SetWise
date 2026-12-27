import { balanced, equationWidth } from "./equation";
import { sheetOf } from "./index";
import { extraFaults, extraFits } from "./extras";
import { degrees, drawnAngle } from "./drawing";
import { groupLabel, groupWidth, steps } from "./plot";
import { pictureFaults } from "./picture";
import type { Axis, Chart, Circuit, Drawing, Figure, Figures, Graph } from "./types";

const short = (text: string, most: number) => text.trim().length <= most;
const within = (value: number, axis: Axis) => value >= axis.min - 1e-9 && value <= axis.max + 1e-9;

function badAxis(axis: Axis, required = true) {
  const { min, max, step } = axis;
  if (![min, max, step].every(Number.isFinite) || max <= min || step <= 0) return "needs min below max and a step above 0";
  const count = (max - min) / step;
  if (Math.abs(count - Math.round(count)) > 1e-6 || steps(axis) < 2 || steps(axis) > 20) return "needs 2 to 20 whole steps between min and max";
  if (required && !axis.label.trim()) return "needs a label";
  return short(axis.label, 60) ? "" : "needs a label under 60 characters";
}

function graphIssues(graph: Graph) {
  const out: string[] = [];
  for (const [name, axis] of [["x", graph.x], ["y", graph.y]] as const) {
    const bad = badAxis(axis);
    if (bad) out.push(`its ${name} axis ${bad}`);
  }
  if (out.length) return out;
  const { right, labels = [], guides = [], bands = [], x, y } = graph;
  const badRight = right && badAxis(right);
  if (badRight) return [`its right-hand axis ${badRight}`];
  if (x.names && x.names.length !== steps(x) + 1) out.push("give the x axis one name for each step");
  if (labels.length > 12 || guides.length > 6 || bands.length > 4) out.push("use fewer labels, guide lines or shaded parts");
  if (labels.some((l) => !within(l.x, x) || !within(l.y, y)) || guides.some((g) => !within(g.at, graph[g.axis])) || bands.some((b) => !within(b.from, x) || !within(b.to, x))) out.push("keep every label, guide line and shaded part inside the axes");
  if ([...labels.map((l) => l.text), ...guides.map((g) => g.label), ...(x.names ?? [])].some((t) => !short(t, 40))) out.push("keep labels under 40 characters");
  if (graph.series.length > 4) out.push("use at most 4 series");
  if (graph.series.length > 1 && new Set(graph.series.map((s) => s.name.trim())).size !== graph.series.length) out.push("give each series its own name");
  for (const { points, join, name, right: other } of graph.series) {
    const side = other && right ? right : graph.y;
    if (!points.length || points.length > 40 || (join !== "points" && points.length < 2)) out.push("give each series 2 to 40 points");
    if (points.some((p) => !Number.isFinite(p.x) || !Number.isFinite(p.y) || !within(p.x, graph.x) || !within(p.y, side))) out.push("keep every point inside the axes");
    if (join.endsWith("curve") && points.some((p, i) => i > 0 && p.x <= points[i - 1].x)) out.push("list the points of a curve with x rising");
    if (!short(name, 40)) out.push("keep series names under 40 characters");
  }
  return out;
}

function chartIssues(chart: Chart) {
  const bad = badAxis(chart.y);
  if (bad) return [`its y axis ${bad}`];
  const out: string[] = [];
  if (chart.y.min > 0) out.push("start the y axis of a bar chart at 0 or below");
  if (!chart.groups.length || chart.groups.length > 12 || !chart.series.length || chart.series.length > 4) out.push("use 1 to 12 groups and 1 to 4 series");
  if (chart.series.some((s) => s.values.length !== chart.groups.length)) out.push("give each series one value for each group");
  if (chart.series.some((s) => s.values.some((v) => !Number.isFinite(v) || !within(v, chart.y)))) out.push("keep every bar inside the axis");
  else if (chart.layout === "stacked" && chart.groups.some((_, g) => [1, -1].some((sign) => !within(chart.series.reduce((sum, { values }) => sum + (values[g] * sign > 0 ? values[g] : 0), 0), chart.y)))) out.push("make the axis tall enough for the stacked bars");
  if (chart.series.length > 1 && new Set(chart.series.map((s) => s.name.trim()).filter(Boolean)).size !== chart.series.length) out.push("name each series");
  if (!out.length && chart.groups.some((g) => !g.trim() || !groupLabel(g, groupWidth(chart) - 4).fits)) out.push("shorten the group names so they fit under the bars");
  return out;
}

const LENGTH = /^(?:[a-z]+\s*=\s*)?(\d+(?:\.\d+)?)\s*(mm|cm|m|km)$/i;

function drawingIssues(drawing: Drawing) {
  const out: string[] = [];
  const { points, lines, circles, arcs, angles, shaded, notes } = drawing;
  const names = new Map(points.map((p) => [p.name, p]));
  if (points.length < 2 || points.length > 40) return ["use 2 to 40 points"];
  if (names.size !== points.length || points.some((p) => !p.name.trim())) return ["give every point its own name"];
  if ([...points, ...notes].some((p) => !Number.isFinite(p.x) || !Number.isFinite(p.y))) return ["use plain numbers for positions"];
  const used = [...lines.flatMap((l) => [l.from, l.to]), ...circles.map((c) => c.centre), ...arcs.flatMap((a) => [a.centre, a.from, a.to]), ...angles.flatMap((a) => [a.at, a.from, a.to]), ...shaded.flat()];
  const lost = used.find((name) => !names.has(name));
  if (lost !== undefined) return [`define the point ${lost || "with no name"}`];
  const width = Math.max(...points.map((p) => p.x)) - Math.min(...points.map((p) => p.x));
  const height = Math.max(...points.map((p) => p.y)) - Math.min(...points.map((p) => p.y));
  if (!lines.length && !circles.length && !arcs.length) out.push("draw at least one line, circle or arc");
  if (!width && !height) out.push("spread the points out");
  if (lines.length > 40 || circles.length > 8 || arcs.length > 12 || angles.length > 14 || notes.length > 14) out.push("make the diagram simpler");
  const apart = (a: string, b: string) => Math.hypot(names.get(a)!.x - names.get(b)!.x, names.get(a)!.y - names.get(b)!.y);
  if (lines.some((l) => !apart(l.from, l.to)) || angles.some((a) => !apart(a.at, a.from) || !apart(a.at, a.to))) out.push("give every line and angle two different ends");
  if (circles.some((c) => !(c.radius > 0) || !Number.isFinite(c.radius))) out.push("give every circle a radius above 0");
  if (arcs.some((a) => !apart(a.centre, a.from) || Math.abs(apart(a.centre, a.from) - apart(a.centre, a.to)) > 0.03 * apart(a.centre, a.from))) out.push("put both ends of an arc the same distance from its centre");
  if (shaded.some((s) => s.length < 3)) out.push("shade a region with at least 3 corners");
  if ([...lines.map((l) => l.label), ...angles.map((a) => a.label), ...notes.map((n) => n.text)].some((t) => !short(t, 40))) out.push("keep diagram labels under 40 characters");
  if (points.some((p) => p.labelled && !short(p.name, 24))) out.push("keep point names under 24 characters");
  if (notes.some((n) => !n.text.trim())) out.push("give every note some text");
  return out;
}

function untrueLabels(drawing: Drawing) {
  const out: string[] = [];
  const { lines, angles } = drawing;
  const names = new Map(drawing.points.map((p) => [p.name, p]));
  const apart = (a: string, b: string) => Math.hypot(names.get(a)!.x - names.get(b)!.x, names.get(a)!.y - names.get(b)!.y);
  for (const a of angles) {
    const wanted = degrees(a.label);
    if (wanted === undefined) continue;
    const drawn = drawnAngle(names.get(a.at)!, names.get(a.from)!, names.get(a.to)!);
    const target = wanted > 180 ? 360 - wanted : wanted;
    const most = drawing.accurate || wanted === 90 ? 1.5 : 8;
    if (Math.abs(drawn - target) > most) out.push(`the angle at ${a.at} is labelled ${a.label} but its points make ${Math.round(drawn)}°, so move the points`);
  }
  const lengths = lines.flatMap((l) => {
    const found = l.style === "arrow" ? null : LENGTH.exec(l.label.trim());
    return found ? [{ l, unit: found[2].toLowerCase(), ratio: apart(l.from, l.to) / Number(found[1]) }] : [];
  });
  const first = lengths[0];
  const most = drawing.accurate ? 1.03 : 1.35;
  const odd = first && lengths.find((o) => o.unit === first.unit && Math.max(o.ratio / first.ratio, first.ratio / o.ratio) > most);
  if (odd) out.push(`the lines labelled ${first.l.label} and ${odd.l.label} are not drawn in proportion, so move the points`);
  return out;
}

function drawingFaults(drawing: Drawing) {
  const broken = drawingIssues(drawing);
  return broken.length ? broken : untrueLabels(drawing);
}

function circuitIssues(circuit: Circuit) {
  const out: string[] = [];
  const { components } = circuit;
  if (!components.length || components.length > 9) return ["use 1 to 9 components"];
  if (components.some((c) => !Number.isInteger(c.branch) || c.branch < 0 || c.branch > 3)) return ["use branch 0 for the main loop and 1 to 3 for parallel branches"];
  const branches = new Set(components.map((c) => c.branch).filter(Boolean));
  if (branches.size === 1) out.push("use at least two parallel branches, or put everything on branch 0");
  for (const branch of [0, ...branches]) if (components.filter((c) => c.branch === branch).length > (branch || branches.size ? 3 : 6)) out.push("put at most 3 components on one branch");
  if ([circuit.supplyLabel, ...components.flatMap((c) => [c.label, c.voltmeter])].some((t) => !short(t, 22))) out.push("keep circuit labels under 22 characters");
  return out;
}

export function figureIssues(figures: Partial<Figures> | undefined | null, most = 2) {
  const { graphs = [], charts = [], drawings = [], circuits = [], equations = [], extras = [] } = figures ?? {};
  const out: string[] = [];
  const all = [
    ...graphs.map((f) => ({ f, name: "graph", issues: graphIssues(f) })),
    ...charts.map((f) => ({ f, name: "bar chart", issues: chartIssues(f) })),
    ...drawings.map((f) => ({ f, name: "diagram", issues: drawingFaults(f) })),
    ...circuits.map((f) => ({ f, name: "circuit", issues: circuitIssues(f) })),
    ...extras.map((f) => ({ f, name: "diagram", issues: extraFaults(f) })),
  ];
  if (all.length > most) out.push(`Print at most ${most} figures`);
  for (const { f, name, issues } of all) {
    if (!f.title.trim() || !short(f.title, 120)) out.push(`Give the ${name} a short title`);
    out.push(...issues.map((issue) => `In the ${name} "${f.title.slice(0, 40)}", ${issue}`));
  }
  if (equations.length > 6) out.push("Print at most 6 equations");
  for (const e of equations) {
    if (!e.trim() || !balanced(e)) out.push(`Balance the brackets in the equation ${e.slice(0, 40)}`);
    else if (/[\\{}$*]/.test(e)) out.push(`Write the equation ${e.slice(0, 40)} without LaTeX or *`);
    else if (equationWidth(e) > 330) out.push(`Shorten the equation ${e.slice(0, 40)}`);
  }
  return [...new Set(out)];
}

export function equationFault(e: string) {
  if (!e.trim() || !balanced(e)) return "balance the brackets";
  if (/[\\{}$*]/.test(e)) return "use × or ÷ rather than *, and leave out \\, $ and curly brackets";
  return equationWidth(e) > 330 ? "make it shorter, or split it in two" : "";
}

const plain = (issue: string) => issue.charAt(0).toUpperCase() + issue.slice(1).replace(/\bseries\b/g, "line") + ".";

export function figureFaults(figure: Figure): { stop: string[]; warn: string[] } {
  const found = (() => {
    switch (figure.kind) {
      case "graph":
        return { stop: graphIssues(figure.of), warn: [] };
      case "chart":
        return { stop: chartIssues(figure.of).map((issue) => issue.replace(/\bseries\b/g, "set of bars")), warn: [] };
      case "drawing": {
        const stop = drawingIssues(figure.of);
        return { stop, warn: stop.length ? [] : untrueLabels(figure.of) };
      }
      case "circuit":
        return { stop: circuitIssues(figure.of), warn: [] };
      case "equations":
        return { stop: figure.of.length > 6 ? ["use at most 6 equations"] : [...new Set(figure.of.map(equationFault).filter(Boolean))], warn: [] };
      case "extra":
        return { stop: extraFaults(figure.of), warn: [] };
      case "picture":
        return pictureFaults(figure.of);
    }
  })();
  const stop = figure.kind !== "equations" && !short(figure.of.title, 120) ? [...found.stop, "Keep the title under 120 characters"] : found.stop;
  return { stop: [...new Set(stop)].map((issue) => (figure.kind === "extra" ? `${issue}.` : plain(issue))), warn: found.warn.map(plain) };
}

const NOUNS: [keyof Figures, RegExp][] = [
  ["graphs", /graph|chart|sketch|figure|diagram|grid/i],
  ["charts", /chart|graph|figure|diagram/i],
  ["drawings", /diagram|drawing|figure|sketch|graph|illustration/i],
  ["circuits", /circuit|diagram|figure/i],
  ["extras", /diagram|drawing|figure|chart|graph|sketch|picture/i],
  ["pictures", /picture|photo|photograph|image|map|cartoon|diagram|drawing|figure|chart|graph|sketch|poster|painting|illustration/i],
];

export function printsVisual(phrase: string, printed: (Partial<Figures> | undefined | null)[]) {
  return NOUNS.some(([kind, noun]) => noun.test(phrase) && printed.some((figures) => figures?.[kind]?.length));
}

const UNKNOWN = /^[a-zθαβφ]°?$/;

export function unusedLetters(figures: Partial<Figures> | undefined | null, asked: string) {
  const printed = (figures?.drawings ?? []).flatMap((d) => [...d.angles.map((a) => a.label), ...d.lines.map((l) => l.label)].map((t) => t.trim()));
  const letters = printed.filter((t) => UNKNOWN.test(t)).map((t) => t.replace("°", ""));
  return [...new Set(letters)].filter((t) => !new RegExp(`(?<!\\p{L})${t}(?!\\p{L})`, "u").test(asked));
}

export function drawnFigures(figures: Partial<Figures> | undefined | null) {
  return NOUNS.some(([kind]) => figures?.[kind]?.length);
}

export function canDraw(figure: Figure) {
  if (figure.kind === "picture") return Boolean(figure.of.data);
  if (figure.kind === "extra") return !extraFaults(figure.of).length && extraFits(figure.of);
  if (figure.kind === "graph" && [figure.of.x, figure.of.y, ...(figure.of.right ? [figure.of.right] : [])].some((axis) => badAxis(axis, false).startsWith("needs min") || badAxis(axis, false).startsWith("needs 2"))) return false;
  if (figure.kind === "chart" && badAxis(figure.of.y, false).startsWith("needs") && !badAxis(figure.of.y, false).startsWith("needs a label")) return false;
  try {
    const { shapes, letters } = sheetOf(figure);
    return !shapes.some((s) => /NaN|Infinity/.test(s.d)) && letters.every((l) => Number.isFinite(l.x) && Number.isFinite(l.y));
  } catch {
    return false;
  }
}
