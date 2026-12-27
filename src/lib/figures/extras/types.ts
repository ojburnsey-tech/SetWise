export type Pie = { type: "pie"; title: string; show: "none" | "value" | "percent" | "angle"; slices: { name: string; value: number }[] };
export type Histogram = { type: "histogram"; title: string; label: string; up: string; min: number; max: number; step: number; top: number; rise: number; bars: { from: number; to: number; height: number }[] };
export type BoxPlot = { type: "box"; title: string; label: string; min: number; max: number; step: number; plots: { name: string; low: number; q1: number; median: number; q3: number; high: number }[] };
export type Pyramid = { type: "pyramid"; title: string; label: string; left: string; right: string; max: number; step: number; groups: { name: string; left: number; right: number }[] };
export type StemLeaf = { type: "stem"; title: string; key: string; left: string; right: string; rows: { before: string; stem: string; leaves: string }[] };
export type NumberLine = { type: "line"; title: string; label: string; min: number; max: number; step: number; numbers: boolean; marks: { at: number; text: string; open: boolean }[]; spans: { from: number; to: number; start: "filled" | "open" | "arrow"; end: "filled" | "open" | "arrow" }[] };
export type Gantt = { type: "gantt"; title: string; label: string; max: number; step: number; tasks: { name: string; from: number; lasts: number }[] };
export type Venn = { type: "venn"; title: string; sets: "2" | "3"; a: string; b: string; c: string; onlyA: string; onlyB: string; onlyC: string; ab: string; ac: string; bc: string; abc: string; outside: string };
export const BOX_SHAPES = ["box", "rounded", "diamond", "circle", "slanted", "words", "AND", "OR", "NOT", "NAND", "NOR", "XOR"] as const;
export type Boxes = { type: "boxes"; title: string; boxes: { text: string; shape: (typeof BOX_SHAPES)[number]; across: number; up: number }[]; arrows: { from: number; to: number; text: string; style: "arrow" | "line" | "dashed" | "both" }[] };
export type Atom = { type: "atom"; title: string; outer: boolean; shared: number; atoms: { symbol: string; shells: string; charge: string }[] };
export type Solid = { type: "solid"; title: string; shape: "cuboid" | "cylinder" | "cone" | "sphere" | "hemisphere" | "pyramid" | "prism"; wide: string; high: string; deep: string; slant: string };
export const THINGS = ["beaker", "conical flask", "round flask", "test tube", "measuring cylinder", "burette", "gas syringe", "funnel", "burner", "tripod and gauze", "clamp stand", "thermometer", "balance", "basin", "mat", "trough", "delivery tube", "spring", "mass"] as const;
export type Apparatus = { type: "apparatus"; title: string; things: { what: (typeof THINGS)[number]; text: string; liquid: boolean; across: number; up: number }[] };
export type Pictogram = { type: "pictogram"; title: string; symbol: "circle" | "square" | "person"; each: number; unit: string; rows: { name: string; value: number }[] };
export type Scale = { type: "scale"; title: string; look: "dial" | "ruler" | "thermometer" | "cylinder"; min: number; max: number; step: number; parts: number; unit: string; reading: number; shown: boolean };

export type Extra = Pie | Histogram | BoxPlot | Pyramid | StemLeaf | NumberLine | Gantt | Venn | Boxes | Atom | Solid | Apparatus | Pictogram | Scale;
export type ExtraType = Extra["type"];

export type Grip = { id: string; name: string; value: string; x: number; y: number; set?: (to: { x: number; y: number }) => Extra; nudge?: (dx: number, dy: number) => Extra };

export const EXTRA_NAMES: Record<ExtraType, string> = {
  pie: "pie chart", histogram: "histogram", box: "box plot", pyramid: "population pyramid", stem: "stem and leaf diagram", line: "number line", gantt: "Gantt chart", venn: "Venn diagram",
  boxes: "diagram", atom: "atom diagram", solid: "solid shape", apparatus: "apparatus", pictogram: "pictogram", scale: "measuring scale",
};
