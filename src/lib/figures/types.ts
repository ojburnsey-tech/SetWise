import type { Extra } from "./extras/types";

export type Axis = { label: string; min: number; max: number; step: number; names?: string[] };

export const JOINS = ["line", "curve", "points", "plotted line", "plotted curve"] as const;
export const EDITABLE_JOINS = [...JOINS, "steps"] as const;
export type Join = (typeof EDITABLE_JOINS)[number];

export type Graph = {
  title: string;
  x: Axis;
  y: Axis;
  series: { name: string; join: Join; points: { x: number; y: number }[]; right?: boolean }[];
  right?: Axis;
  labels?: { x: number; y: number; text: string; dot: boolean }[];
  guides?: { axis: "x" | "y"; at: number; label: string }[];
  bands?: { from: number; to: number }[];
  grid?: "large" | "none";
  plain?: boolean;
};

export type Chart = {
  title: string;
  xLabel: string;
  y: Axis;
  groups: string[];
  series: { name: string; values: number[] }[];
  layout?: "sideways" | "stacked";
  values?: boolean;
};

export type Drawing = {
  title: string;
  accurate: boolean;
  points: { name: string; x: number; y: number; labelled: boolean }[];
  lines: { from: string; to: string; label: string; style: "solid" | "dashed" | "arrow" }[];
  circles: { centre: string; radius: number }[];
  arcs: { centre: string; from: string; to: string }[];
  angles: { at: string; from: string; to: string; label: string }[];
  shaded: string[][];
  notes: { x: number; y: number; text: string }[];
};

export const COMPONENTS = ["resistor", "variable resistor", "lamp", "ammeter", "open switch", "closed switch", "diode", "LED", "thermistor", "LDR", "fuse", "motor"] as const;

export type Circuit = {
  title: string;
  supply: "cell" | "battery" | "d.c. supply" | "a.c. supply";
  supplyLabel: string;
  components: { kind: (typeof COMPONENTS)[number]; label: string; branch: number; voltmeter: string }[];
};

export const PICTURE_WIDTHS = { small: 170, medium: 290, large: 430 } as const;

export type Picture = {
  title: string;
  shows: string;
  credit: string;
  size: keyof typeof PICTURE_WIDTHS;
  width: number;
  height: number;
  data: string;
  labels: { text: string; x: number; y: number; target?: { x: number; y: number } }[];
};

export type Figures = { graphs: Graph[]; charts: Chart[]; drawings: Drawing[]; circuits: Circuit[]; equations: string[]; extras: Extra[]; pictures: Picture[] };

export type HasFigures = { figures?: Partial<Figures> | null };

export type Figure =
  | { kind: "graph"; of: Graph }
  | { kind: "chart"; of: Chart }
  | { kind: "drawing"; of: Drawing }
  | { kind: "circuit"; of: Circuit }
  | { kind: "equations"; of: string[] }
  | { kind: "extra"; of: Extra }
  | { kind: "picture"; of: Picture };

export function figuresOf({ figures }: HasFigures): Figure[] {
  if (!figures) return [];
  return [
    ...(figures.equations?.length ? [{ kind: "equations" as const, of: figures.equations }] : []),
    ...(figures.graphs ?? []).map((of) => ({ kind: "graph" as const, of })),
    ...(figures.charts ?? []).map((of) => ({ kind: "chart" as const, of })),
    ...(figures.drawings ?? []).map((of) => ({ kind: "drawing" as const, of })),
    ...(figures.circuits ?? []).map((of) => ({ kind: "circuit" as const, of })),
    ...(figures.extras ?? []).map((of) => ({ kind: "extra" as const, of })),
    ...(figures.pictures ?? []).map((of) => ({ kind: "picture" as const, of })),
  ];
}

export function keepFigures({ figures }: HasFigures): { figures?: Partial<Figures> } {
  return figures && figuresOf({ figures }).length ? { figures } : {};
}

export function figuresInWords(of: HasFigures) {
  const { figures } = keepFigures(of);
  if (!figures?.pictures?.length) return figures ? { figures } : {};
  return { figures: { ...figures, pictures: figures.pictures.map(({ title, shows, labels }) => ({ title, shows, labels: labels.map((l) => l.text) })) } };
}

export const figureTitle = (figure: Figure) => (figure.kind === "equations" ? "" : figure.of.title.trim());
