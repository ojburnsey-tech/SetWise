import * as z from "zod/v4";
import { extrasSchema } from "./extras/spec";
import { MOST_DATA, MOST_IN_ONE_PLACE } from "./limits";
import { COMPONENTS, EDITABLE_JOINS, type Figures } from "./types";

const words = (max: number) => z.string().max(max).refine((s) => !s.includes("\0"));
const amount = z.number().min(-1e12).max(1e12);
const axis = z.strictObject({ label: words(60), min: amount, max: amount, step: z.number().positive().max(1e12), names: z.array(words(40)).max(21).optional() });
const spot = { x: amount, y: amount };
const title = words(120);
const name = words(40);

const graph = z.strictObject({
  title,
  x: axis,
  y: axis,
  series: z.array(z.strictObject({ name, join: z.enum(EDITABLE_JOINS), points: z.array(z.strictObject(spot)).max(40), right: z.boolean().optional() })).max(4),
  right: axis.optional(),
  labels: z.array(z.strictObject({ ...spot, text: name, dot: z.boolean() })).max(12).optional(),
  guides: z.array(z.strictObject({ axis: z.enum(["x", "y"]), at: amount, label: name })).max(6).optional(),
  bands: z.array(z.strictObject({ from: amount, to: amount })).max(4).optional(),
  grid: z.enum(["large", "none"]).optional(),
  plain: z.boolean().optional(),
});

const chart = z.strictObject({
  title,
  xLabel: words(60),
  y: axis,
  groups: z.array(name).min(1).max(12),
  series: z.array(z.strictObject({ name, values: z.array(amount).max(12) })).min(1).max(4),
  layout: z.enum(["sideways", "stacked"]).optional(),
  values: z.boolean().optional(),
});

const drawing = z.strictObject({
  title,
  accurate: z.boolean(),
  points: z.array(z.strictObject({ name: words(24), ...spot, labelled: z.boolean() })).max(40),
  lines: z.array(z.strictObject({ from: words(24), to: words(24), label: name, style: z.enum(["solid", "dashed", "arrow"]) })).max(40),
  circles: z.array(z.strictObject({ centre: words(24), radius: z.number().positive().max(1e6) })).max(8),
  arcs: z.array(z.strictObject({ centre: words(24), from: words(24), to: words(24) })).max(12),
  angles: z.array(z.strictObject({ at: words(24), from: words(24), to: words(24), label: name })).max(14),
  shaded: z.array(z.array(words(24)).max(40)).max(12),
  notes: z.array(z.strictObject({ ...spot, text: name })).max(14),
});

const circuit = z.strictObject({
  title,
  supply: z.enum(["cell", "battery", "d.c. supply", "a.c. supply"]),
  supplyLabel: words(22),
  components: z.array(z.strictObject({ kind: z.enum(COMPONENTS), label: words(22), branch: z.number().int().min(0).max(3), voltmeter: words(22) })).min(1).max(9),
});

const part = z.number().min(0).max(1);
const picture = z.strictObject({
  title,
  shows: words(300),
  credit: words(160),
  size: z.enum(["small", "medium", "large"]),
  width: z.number().int().min(1).max(4000),
  height: z.number().int().min(1).max(4000),
  data: z.string().max(MOST_DATA).regex(/^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/),
  labels: z.array(z.strictObject({ text: name, x: part, y: part, target: z.strictObject({ x: part, y: part }).optional() })).max(12),
});

export const figuresSchema = z.strictObject({
  graphs: z.array(graph).max(6).optional(),
  charts: z.array(chart).max(6).optional(),
  drawings: z.array(drawing).max(6).optional(),
  circuits: z.array(circuit).max(6).optional(),
  equations: z.array(words(200)).max(6).optional(),
  extras: extrasSchema.optional(),
  pictures: z.array(picture).max(MOST_IN_ONE_PLACE).optional(),
}) satisfies z.ZodType<Partial<Figures>>;

export const tablesSchema = z.array(z.strictObject({
  caption: words(200),
  columns: z.array(words(120)).min(1).max(12),
  rows: z.array(z.array(words(600)).min(1).max(12)).min(1).max(40),
}).refine((t) => t.rows.every((r) => r.length === t.columns.length))).max(8);
