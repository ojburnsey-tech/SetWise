import type { DataTable } from "@/lib/papers/types";
import { EXTRA_NAMES } from "./extras/types";
import { EXTRA_STARTERS } from "./extras/starters";
import { figureTitle, type Figure, type Figures } from "./types";

export type Item = Figure | { kind: "table"; of: DataTable };
export type ItemRef = { kind: Item["kind"]; index: number };
export type ItemSet = { tables: DataTable[]; figures: Partial<Figures> };

const LISTS = { graph: "graphs", chart: "charts", drawing: "drawings", circuit: "circuits", extra: "extras", picture: "pictures" } as const;

const NAMES: Record<Exclude<Item["kind"], "extra">, string> = { table: "table", graph: "graph", chart: "bar chart", drawing: "diagram", circuit: "circuit", equations: "equations", picture: "picture" };

export const itemName = (item: Item) => (item.kind === "extra" ? EXTRA_NAMES[item.of.type] : NAMES[item.kind]);

export function itemAt({ tables, figures }: ItemSet, { kind, index }: ItemRef): Item | undefined {
  if (kind === "table") return tables[index] && { kind, of: tables[index] };
  if (kind === "equations") return figures.equations?.length ? { kind, of: figures.equations } : undefined;
  const of = figures[LISTS[kind]]?.[index];
  return of && ({ kind, of } as Item);
}

export function putItem({ tables, figures }: ItemSet, { kind, index }: ItemRef, item: Item | null): ItemSet {
  const place = <T,>(list: T[], of: T | undefined) => (of === undefined ? list.filter((_, i) => i !== index) : index < list.length ? list.map((old, i) => (i === index ? of : old)) : [...list, of]);
  if (kind === "table") return { figures, tables: place(tables, item?.kind === "table" ? item.of : undefined) };
  const next: Partial<Figures> = { ...figures };
  if (kind === "equations") next.equations = item?.kind === "equations" ? item.of : [];
  else Object.assign(next, { [LISTS[kind]]: place<unknown>(figures[LISTS[kind]] ?? [], item?.of) });
  return { tables, figures: Object.fromEntries(Object.entries(next).filter(([, list]) => list?.length)) };
}

export function nextRef({ tables, figures }: ItemSet, kind: Item["kind"]): ItemRef {
  return { kind, index: kind === "table" ? tables.length : kind === "equations" ? 0 : figures[LISTS[kind]]?.length ?? 0 };
}

export function itemRefs(set: ItemSet): ItemRef[] {
  const { tables, figures } = set;
  return [
    ...tables.map((_, index) => ({ kind: "table" as const, index })),
    ...(figures.equations?.length ? [{ kind: "equations" as const, index: 0 }] : []),
    ...(["graph", "chart", "drawing", "circuit", "extra", "picture"] as const).flatMap((kind) => (figures[LISTS[kind]] ?? []).map((_, index) => ({ kind, index }))),
  ];
}

export function itemTitle(item: Item) {
  const title = item.kind === "table" ? item.of.caption : item.kind === "equations" ? item.of[0] : figureTitle(item);
  return title.trim() || "No title";
}

const axis = (label: string, max: number, step: number) => ({ label, min: 0, max, step });

const PLAIN: { id: string; label: string; make: () => Item }[] = [
  { id: "table", label: "Table", make: () => ({ kind: "table", of: { caption: "Table 1", columns: ["Item", "Value"], rows: [["", ""], ["", ""], ["", ""]] } }) },
  { id: "line", label: "Line graph", make: () => ({ kind: "graph", of: { title: "Line graph", x: axis("Time (s)", 10, 2), y: axis("Distance (m)", 20, 5), series: [{ name: "", join: "line", points: [{ x: 0, y: 0 }, { x: 4, y: 10 }, { x: 10, y: 15 }] }] } }) },
  { id: "scatter", label: "Scatter graph", make: () => ({ kind: "graph", of: { title: "Scatter graph", x: axis("Hours", 10, 2), y: axis("Score", 50, 10), series: [{ name: "Results", join: "points", points: [{ x: 1, y: 12 }, { x: 3, y: 20 }, { x: 5, y: 26 }, { x: 6, y: 35 }, { x: 9, y: 44 }] }] } }) },
  { id: "curve", label: "Curve", make: () => ({ kind: "graph", of: { title: "Curve", x: { label: "x", min: -4, max: 4, step: 1 }, y: { label: "y", min: -5, max: 15, step: 5 }, series: [{ name: "", join: "curve", points: [-4, -3, -2, -1, 0, 1, 2, 3, 4].map((x) => ({ x, y: x * x - 4 })) }] } }) },
  { id: "blank", label: "Blank grid for pupils", make: () => ({ kind: "graph", of: { title: "Grid", x: axis("x", 10, 1), y: axis("y", 10, 1), series: [] } }) },
  { id: "sketch", label: "Sketch axes, no numbers", make: () => ({ kind: "graph", of: { title: "Sketch", x: axis("Quantity", 10, 1), y: axis("Price", 10, 1), grid: "none", plain: true, series: [{ name: "Demand", join: "line", points: [{ x: 1, y: 9 }, { x: 9, y: 1 }] }, { name: "Supply", join: "line", points: [{ x: 1, y: 1 }, { x: 9, y: 9 }] }] } }) },
  { id: "bars", label: "Bar chart", make: () => ({ kind: "chart", of: { title: "Bar chart", xLabel: "", y: axis("Number of pupils", 20, 5), groups: ["A", "B", "C"], series: [{ name: "", values: [8, 15, 11] }] } }) },
  { id: "drawing", label: "Diagram with lines and angles", make: () => ({ kind: "drawing", of: { title: "Triangle ABC", accurate: false, points: [{ name: "A", x: 0, y: 0, labelled: true }, { name: "B", x: 8, y: 0, labelled: true }, { name: "C", x: 3, y: 5, labelled: true }], lines: [{ from: "A", to: "B", label: "", style: "solid" }, { from: "B", to: "C", label: "", style: "solid" }, { from: "C", to: "A", label: "", style: "solid" }], circles: [], arcs: [], angles: [], shaded: [], notes: [] } }) },
  { id: "circuit", label: "Circuit", make: () => ({ kind: "circuit", of: { title: "Circuit", supply: "battery", supplyLabel: "6 V", components: [{ kind: "closed switch", label: "", branch: 0, voltmeter: "" }, { kind: "ammeter", label: "", branch: 0, voltmeter: "" }, { kind: "lamp", label: "", branch: 0, voltmeter: "V" }] } }) },
  { id: "picture", label: "Your own picture", make: () => ({ kind: "picture", of: { title: "", shows: "", credit: "", size: "medium", width: 1, height: 1, data: "", labels: [] } }) },
  { id: "equations", label: "Equation", make: () => ({ kind: "equations", of: ["f(x) = (x² + 1)/(2x)"] }) },
];

const more = EXTRA_STARTERS.map(({ id, label, of }) => ({ id, label, make: (): Item => ({ kind: "extra", of: structuredClone(of) }) }));
export const STARTERS = [...PLAIN, ...more];

const pickOut = (...ids: string[]) => ids.map((id) => STARTERS.find((s) => s.id === id)!);
export const STARTER_GROUPS = [
  { title: "Most used", starters: pickOut("table", "line", "bars", "scatter", "blank", "equations", "picture") },
  { title: "Graphs and charts", starters: pickOut("curve", "sketch", "pie", "histogram", "box", "stem", "pyramid", "pictogram") },
  { title: "Lines and shapes", starters: pickOut("drawing", "solid", "numbers", "venn") },
  { title: "Boxes and arrows", starters: pickOut("flow", "web", "tree", "network", "gates", "timeline", "gantt") },
  { title: "Science", starters: pickOut("apparatus", "circuit", "scale", "dial", "atom", "bond") },
];
