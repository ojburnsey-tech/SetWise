import * as z from "zod/v4";
import { BOX_SHAPES, THINGS, type Extra, type ExtraType } from "./types";

type Base = { key: string; label: string };
export type Field = Base & (
  | { kind: "text"; max?: number; hint?: string }
  | { kind: "number"; least?: number; whole?: boolean }
  | { kind: "pick"; options: readonly (readonly [string, string])[] }
  | { kind: "switch" }
  | { kind: "box" }
  | { kind: "list"; one: string; item: Field[]; least: number; most: number; add: (list: Record<string, unknown>[]) => Record<string, unknown> }
);

const text = (key: string, label: string, max = 40, hint?: string): Field => ({ key, label, kind: "text", max, hint });
const number = (key: string, label: string, more: { least?: number; whole?: boolean } = {}): Field => ({ key, label, kind: "number", ...more });
const pick = (key: string, label: string, options: readonly (readonly [string, string])[]): Field => ({ key, label, kind: "pick", options });
const list = (key: string, one: string, label: string, item: Field[], least: number, most: number, add: Extract<Field, { kind: "list" }>["add"]): Field => ({ key, label, kind: "list", one, item, least, most, add });
const capital = (word: string) => word.charAt(0).toUpperCase() + word.slice(1);
const last = (rows: Record<string, unknown>[], key: string, otherwise: number) => (rows.length ? Number(rows.at(-1)![key]) : otherwise);

const scale = [number("min", "From"), number("max", "To"), number("step", "Every", { least: 0 })];
const ends = [["filled", "Filled dot"], ["open", "Open dot"], ["arrow", "Arrow"]] as const;
const SHAPE_NAMES: Record<string, string> = { words: "Words only", slanted: "Slanted (input or output)", diamond: "Diamond (decision)", rounded: "Rounded (start or stop)", box: "Box", circle: "Circle" };

export const SPECS: Record<ExtraType, Field[]> = {
  pie: [
    list("slices", "slice", "Slices", [text("name", "Name"), number("value", "Value", { least: 0 })], 1, 10, () => ({ name: "New slice", value: 10 })),
    pick("show", "Print on each slice", [["none", "Name only"], ["value", "Name and value"], ["percent", "Name and percentage"], ["angle", "Name and angle"]]),
  ],
  histogram: [
    list("bars", "bar", "Bars", [number("from", "From"), number("to", "To"), number("height", "Height", { least: 0 })], 1, 14, (rows) => ({ from: last(rows, "to", 0), to: last(rows, "to", 0) + 10, height: 1 })),
    text("label", "Label along the bottom", 60), ...scale,
    text("up", "Label up the side", 60), number("top", "Up to", { least: 0 }), number("rise", "Every", { least: 0 }),
  ],
  box: [
    list("plots", "box plot", "Box plots", [text("name", "Name"), number("low", "Lowest"), number("q1", "Lower quartile"), number("median", "Median"), number("q3", "Upper quartile"), number("high", "Highest")], 0, 4, () => ({ name: "", low: 10, q1: 20, median: 30, q3: 40, high: 50 })),
    text("label", "Label", 60), ...scale,
  ],
  pyramid: [
    list("groups", "row", "Rows, starting at the bottom", [text("name", "Name"), number("left", "Left", { least: 0 }), number("right", "Right", { least: 0 })], 1, 21, () => ({ name: "", left: 1, right: 1 })),
    text("left", "Left side"), text("right", "Right side"), text("label", "Label along the bottom", 60), number("max", "Up to", { least: 0 }), number("step", "Every", { least: 0 }),
  ],
  stem: [
    list("rows", "row", "Rows", [text("before", "Left leaves", 60, "Only for back to back"), text("stem", "Stem", 6), text("leaves", "Leaves", 60, "1 4 4 7")], 1, 14, () => ({ before: "", stem: "", leaves: "" })),
    text("key", "Key", 80, "2 | 3 means 23"), text("left", "Heading for left leaves"), text("right", "Heading for right leaves"),
  ],
  line: [
    list("marks", "mark", "Marks and events", [number("at", "At"), text("text", "Words", 60), { key: "open", label: "Open dot", kind: "box" }], 0, 14, () => ({ at: 0, text: "", open: false })),
    list("spans", "range", "Ranges", [number("from", "From"), number("to", "To"), pick("start", "Left end", ends), pick("end", "Right end", ends)], 0, 3, () => ({ from: 0, to: 1, start: "filled", end: "filled" })),
    text("label", "Label", 60), ...scale, { key: "numbers", label: "Print the numbers", kind: "switch" },
  ],
  gantt: [
    list("tasks", "task", "Tasks", [text("name", "Name"), number("from", "Starts at", { least: 0 }), number("lasts", "Lasts", { least: 0 })], 1, 14, (rows) => ({ name: `Task ${rows.length + 1}`, from: 0, lasts: 2 })),
    text("label", "Label", 60), number("max", "Up to", { least: 0 }), number("step", "Every", { least: 0 }),
  ],
  venn: [
    pick("sets", "Circles", [["2", "Two"], ["3", "Three"]]), text("a", "Left circle"), text("b", "Right circle"), text("c", "Bottom circle"),
    text("onlyA", "Left only", 80), text("ab", "Left and right", 80), text("onlyB", "Right only", 80), text("ac", "Left and bottom", 80), text("bc", "Right and bottom", 80), text("onlyC", "Bottom only", 80), text("abc", "In all three", 80), text("outside", "Outside", 80),
  ],
  boxes: [
    list("boxes", "box", "Boxes", [text("text", "Words", 80), pick("shape", "Shape", BOX_SHAPES.map((s) => [s, SHAPE_NAMES[s] ?? `${s} gate`] as const))], 1, 24, (rows) => ({ text: `Box ${rows.length + 1}`, shape: "box", across: Math.min(1900, last(rows, "across", -110) + 110), up: last(rows, "up", 0) })),
    list("arrows", "arrow", "Arrows", [number("from", "From box", { least: 1, whole: true }), number("to", "To box", { least: 1, whole: true }), text("text", "Words"), pick("style", "Style", [["arrow", "Arrow"], ["line", "Plain line"], ["dashed", "Dashed arrow"], ["both", "Two-way arrow"]])], 0, 40, () => ({ from: 1, to: 2, text: "", style: "arrow" })),
  ],
  atom: [
    list("atoms", "atom", "Atoms or ions", [text("symbol", "Symbol", 6), text("shells", "Electrons in each shell", 20, "2,8,1"), text("charge", "Charge", 4, "2+")], 1, 3, () => ({ symbol: "Cl", shells: "2,8,7", charge: "" })),
    number("shared", "Shared electrons in each bond", { least: 0, whole: true }), { key: "outer", label: "Outer shells only", kind: "switch" },
  ],
  solid: [
    pick("shape", "Shape", ["cuboid", "cylinder", "cone", "sphere", "hemisphere", "pyramid", "prism"].map((s) => [s, s === "prism" ? "Triangular prism" : capital(s)] as const)),
    text("wide", "Width or radius", 24, "6 cm"), text("high", "Height", 24), text("deep", "Depth or length", 24), text("slant", "Sloping edge", 24),
  ],
  apparatus: [
    list("things", "item", "Apparatus", [pick("what", "Item", THINGS.map((t) => [t, capital(t)] as const)), text("text", "Label"), { key: "liquid", label: "Has liquid in it", kind: "box" }], 1, 14, (rows) => ({ what: "beaker", text: "", liquid: false, across: Math.min(1900, last(rows, "across", -80) + 80), up: 0 })),
  ],
  pictogram: [
    list("rows", "row", "Rows", [text("name", "Name"), number("value", "Value", { least: 0 })], 1, 12, () => ({ name: "", value: 4 })),
    pick("symbol", "Symbol", [["circle", "Circle"], ["square", "Square"], ["person", "Person"]]), number("each", "One symbol means", { least: 0 }), text("unit", "Of what", 40, "pupils"),
  ],
  scale: [
    pick("look", "Kind", [["dial", "Dial"], ["ruler", "Ruler"], ["thermometer", "Thermometer"], ["cylinder", "Measuring cylinder"]]),
    number("reading", "Reading"), { key: "shown", label: "Show the reading", kind: "switch" }, text("unit", "Unit", 12), ...scale, number("parts", "Small marks between numbers", { least: 1, whole: true }),
  ],
};

const words = (max: number) => z.string().max(max).refine((s) => !s.includes("\0"));

function shapeOf(field: Field): z.ZodType {
  switch (field.kind) {
    case "text":
      return words(field.max ?? 40);
    case "number": {
      const base = z.number().min(field.least ?? -1e12).max(1e12);
      return field.whole ? base.int() : base;
    }
    case "pick":
      return z.enum(field.options.map(([value]) => value) as [string, ...string[]]);
    case "switch":
    case "box":
      return z.boolean();
    case "list": {
      const placed = field.key === "boxes" || field.key === "things" ? { across: z.number().min(-2000).max(2000), up: z.number().min(-2000).max(2000) } : {};
      return z.array(z.strictObject({ ...Object.fromEntries(field.item.map((f) => [f.key, shapeOf(f)])), ...placed })).min(field.least).max(field.most);
    }
  }
}

export const extrasSchema = z.array(z.discriminatedUnion("type", (Object.keys(SPECS) as ExtraType[]).map((type) => z.strictObject({ type: z.literal(type), title: words(120), ...Object.fromEntries(SPECS[type].map((f) => [f.key, shapeOf(f)])) })) as unknown as [z.ZodObject, ...z.ZodObject[]])).max(6) as unknown as z.ZodType<Extra[]>;
