import * as z from "zod/v4";
import { definition } from "@/lib/curriculum/catalogue";
import type { SubjectDefinition } from "@/lib/curriculum/define";
import { COMPONENTS, JOINS, type Figures } from "@/lib/figures";
import { generalPlanSchema, generalQuestionSchema } from "./schemas";

export type Kind = Exclude<keyof Figures, "extras" | "pictures">;

const DATA: Kind[] = ["graphs", "charts"];
const SHAPES: Kind[] = [...DATA, "drawings"];
const BY_SUBJECT: Record<string, Kind[]> = {
  "ccea-economics": SHAPES,
  "ccea-geography": SHAPES,
  "ccea-government-and-politics": ["charts"],
  "ccea-gcse-government-and-politics": ["charts"],
  "ccea-technology-and-design": [...SHAPES, "circuits", "equations"],
  "ccea-gcse-technology-and-design": [...SHAPES, "circuits", "equations"],
  "ccea-gcse-engineering-and-manufacturing": [...SHAPES, "circuits", "equations"],
  "ccea-environmental-technology": [...SHAPES, "circuits", "equations"],
  "ccea-gcse-motor-vehicle": [...SHAPES, "circuits"],
};

export const figuresOff = () => process.env.AI_FIGURES?.trim().toLowerCase() === "off";

export function visualKinds(subject: SubjectDefinition | undefined): Kind[] {
  if (!subject || figuresOff()) return [];
  if (BY_SUBJECT[subject.id]) return BY_SUBJECT[subject.id];
  if (subject.style === "maths") return [...SHAPES, "equations"];
  if (subject.style === "science") return [...SHAPES, "circuits", "equations"];
  return subject.style === "applied" ? SHAPES : [];
}

export const sourceKinds = (kinds: Kind[]) => kinds.filter((kind) => DATA.includes(kind));

const axis = z.object({ label: z.string(), min: z.number(), max: z.number(), step: z.number() });

const SCHEMAS = {
  graphs: z.array(z.object({
    title: z.string(),
    x: axis,
    y: axis,
    series: z.array(z.object({ name: z.string(), join: z.enum(JOINS), points: z.array(z.object({ x: z.number(), y: z.number() })) })),
  })),
  charts: z.array(z.object({
    title: z.string(),
    xLabel: z.string(),
    y: axis,
    groups: z.array(z.string()),
    series: z.array(z.object({ name: z.string(), values: z.array(z.number()) })),
  })),
  drawings: z.array(z.object({
    title: z.string(),
    accurate: z.boolean(),
    points: z.array(z.object({ name: z.string(), x: z.number(), y: z.number(), labelled: z.boolean() })),
    lines: z.array(z.object({ from: z.string(), to: z.string(), label: z.string(), style: z.enum(["solid", "dashed", "arrow"]) })),
    circles: z.array(z.object({ centre: z.string(), radius: z.number() })),
    arcs: z.array(z.object({ centre: z.string(), from: z.string(), to: z.string() })),
    angles: z.array(z.object({ at: z.string(), from: z.string(), to: z.string(), label: z.string() })),
    shaded: z.array(z.array(z.string())),
    notes: z.array(z.object({ x: z.number(), y: z.number(), text: z.string() })),
  })),
  circuits: z.array(z.object({
    title: z.string(),
    supply: z.enum(["cell", "battery", "d.c. supply", "a.c. supply"]),
    supplyLabel: z.string(),
    components: z.array(z.object({ kind: z.enum(COMPONENTS), label: z.string(), branch: z.number(), voltmeter: z.string() })),
  })),
  equations: z.array(z.string()),
} satisfies { [K in Kind]: z.ZodType<Figures[K]> };

function figures(kinds: Kind[]) {
  return z.object(Object.fromEntries(kinds.map((kind) => [kind, SCHEMAS[kind]]))) as unknown as z.ZodType<Partial<Figures>>;
}

export function questionSchemaFor(subjectId: string) {
  const kinds = visualKinds(definition(subjectId));
  return kinds.length ? generalQuestionSchema.extend({ figures: figures(kinds) }) : generalQuestionSchema;
}

export function planSchemaFor(subjectId: string) {
  const kinds = sourceKinds(visualKinds(definition(subjectId)));
  if (!kinds.length) return generalPlanSchema;
  const source = generalPlanSchema.shape.caseStudies.element.extend({ figures: figures(kinds) });
  return generalPlanSchema.extend({ caseStudies: z.array(source) });
}

const NAMES: Record<Kind, string> = { graphs: "line and scatter graphs", charts: "bar charts", drawings: "labelled line diagrams", circuits: "circuit diagrams", equations: "displayed equations" };

const HOW: Record<Kind, string> = {
  graphs: `graphs: x and y each have a label with its unit, min, max and step, with 2 to 20 whole steps that suit the data and are easy to read. In series, join is "line" for straight sections or a line of best fit, "curve" for a smooth curve given as 6 or more points with x rising, and "points" for plotted crosses alone. Results that someone measured always show their crosses: use "plotted line" or "plotted curve" to join them, or a "points" series with a separate "line" series for a line of best fit. Work every point out exactly. Name the series only when there are two or more. For a graph pupils must plot or draw themselves, print the axes with an empty series list, or with only the lines already given.`,
  charts: `charts: bar charts with one value per group in each series. The y axis starts at 0 unless values are negative. For a bar pupils must add, use 0 and say so in the part.`,
  drawings: `drawings: a line diagram such as a triangle, circle theorem, force diagram, cross-section, supply and demand diagram or lens. Give points with x to the right and y up, in one scale for both. Work the positions out so angles and lengths match their labels. labelled prints the point's name, so use false for helper points. Lines run between named points, with a label or "". arrow puts the head at "to". An arc runs anticlockwise from "from" to "to" about its centre. An angle needs its corner "at" and a point on each arm, and "90°" draws a right angle square. shaded lists the corners of a region. Draw a solid object such as a beam, rule or block as a narrow closed shape, not one line. notes print words at a position clear of the lines. Use any letter that marks an unknown in the wording of the question. accurate is false when pupils must not measure, and then "Not to scale" is printed for you.`,
  circuits: `circuits: one loop with an optional block of parallel branches. Components with branch 0 are in series with the supply. Branches 1, 2 and 3 are in parallel with each other, so use at least two of them or none. voltmeter is "" for none, or "V" to print a voltmeter across that component. Never list a voltmeter as a component. Labels hold values or names, such as "4 Ω" or "R₁".`,
  equations: `equations: expressions that need a stacked fraction, a long root, a power that is not a whole number, limits, a matrix or a column vector. Write a matrix with commas between entries and semicolons between rows, such as "A = [3, −1; 2, 4]", and a column vector as "a = [1; −2; 5]". Otherwise write (top)/(bottom), √(...), e^(−2x), ∫_1^4 and Σ_(r=1)^n, and they are set out properly. Give each one a name, such as "f(x) = (x² − 9)/(x + 2)", so parts can refer to it. Simple expressions stay in the text.`,
};

export function visualBoundary(kinds: Kind[]) {
  if (!kinds.length) return "Only words, tables and code listings can be printed. Never refer to a diagram, graph, photograph, map, image, video or recording as if it is supplied. Describe the situation in words, give the data in a table, or ask pupils to draw it.";
  const drawn = kinds.map((kind) => NAMES[kind]);
  return `Only words, tables, code listings and ${drawn.length > 1 ? `${drawn.slice(0, -1).join(", ")} and ${drawn.at(-1)}` : drawn[0]} can be printed. Never refer to a photograph, map, picture, video or recording, or to any figure you have not supplied in figures.`;
}

export function visualBrief(kinds: Kind[]) {
  if (!kinds.length) return "";
  return `<figures>
Print a figure when a live paper would and it does real work, such as reading values, finding a gradient or using a shape. Most questions need none, so return empty lists. Use at most two. Figures print after the stem and tables and before part (a), in black and white. Name the figure in the stem or part that uses it, such as "The graph shows". Do not repeat its data in a table or in words, and never let a label give an answer away. The mark scheme must agree with the figure exactly, and give a fair range for values read from it. When a part asks pupils to draw a graph or diagram, print empty axes or the outline to complete, and tell them to draw on it. The figure is printed at the start of the question, so if a later part uses it, say so in that part. Then describe the correct result in the guidance.
${kinds.map((kind) => HOW[kind]).join("\n")}
</figures>
`;
}

export function sourceVisualBrief(kinds: Kind[]) {
  const wanted = sourceKinds(kinds);
  if (!wanted.length) return "";
  return `\nA source may print ${wanted.map((kind) => NAMES[kind]).join(" or ")} in figures where a live paper would. Otherwise return empty lists. Do not repeat the same data in a table.\n${wanted.map((kind) => HOW[kind]).join("\n")}`;
}
