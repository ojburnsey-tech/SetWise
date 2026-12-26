import * as z from "zod/v4";
import type { Check } from "./general/maths";
import type { Figures } from "@/lib/figures/types";
import type { DataTable, Listing } from "@/lib/papers/types";

const table = z.object({ caption: z.string(), columns: z.array(z.string()), rows: z.array(z.array(z.string())) });
export const caseStudySchema = z.object({ title: z.string(), body: z.array(z.string()), tables: z.array(table) });

const plannedPart = z.object({
  label: z.string(),
  marks: z.number(),
  topic: z.string(),
  commandWord: z.enum(["Identify", "State", "Explain", "Calculate", "Analyse", "Evaluate"]),
  focus: z.string(),
  evidenceFor: z.string().nullable(),
  evidenceAgainst: z.string().nullable(),
});

export const planSchema = z.object({
  title: z.string(),
  instructions: z.array(z.string()),
  outline: z.array(z.object({ number: z.number(), caseStudyIndex: z.number(), parts: z.array(plannedPart) })),
  caseStudies: z.array(caseStudySchema),
});

const calculation = z.object({
  formula: z.enum(["difference", "sum", "product", "ratio", "percentage", "change", "margin", "breakEven", "netPresentValue"]),
  cells: z.array(z.object({ table: z.number(), row: z.number(), column: z.number() })),
  decimals: z.number(),
  answer: z.number(),
  unit: z.string(),
});

export const questionSchema = z.object({
  stem: z.string().nullable(),
  parts: z.array(
    z.object({
      label: z.string(),
      text: z.string(),
      marks: z.number(),
      answerLines: z.number(),
    }),
  ),
  markScheme: z.array(
    z.object({
      label: z.string(),
      marks: z.number(),
      calculation: calculation.nullable(),
      guidance: z.array(z.string()),
      levels: z
        .array(z.object({ level: z.string(), marks: z.string(), descriptor: z.string() }))
        .nullable(),
    }),
  ),
  modelAnswer: z.string().nullable(),
});

type FreshPlan = z.infer<typeof planSchema>;
type Part = z.infer<typeof plannedPart>;
export type PlannedPart = Pick<Part, "label" | "marks" | "focus"> & Partial<Omit<Part, "commandWord">> & { commandWord?: string };
export type Plan = Pick<FreshPlan, "title" | "instructions"> & {
  caseStudies: { title: string; body: string[]; data?: DataTable | null; tables?: DataTable[]; figures?: Partial<Figures> }[];
  outline: { number: number; caseStudyIndex: number; topic?: string; commandWord?: string; parts: PlannedPart[] }[];
};
type FreshQuestion = z.infer<typeof questionSchema>;
type FreshScheme = FreshQuestion["markScheme"][number];
export type GeneratedQuestion = Omit<FreshQuestion, "markScheme"> & {
  tables?: DataTable[];
  figures?: Partial<Figures>;
  listings?: Listing[];
  markScheme: (Omit<FreshScheme, "calculation"> & { calculation?: FreshScheme["calculation"]; listings?: Listing[]; checks?: Check[] })[];
};

export function partDetails(q: Plan["outline"][number], p: PlannedPart) {
  const word = p.focus.match(/^(Explain|Calculate|Analyse|Evaluate|Identify|State)\b/i)?.[1];
  return { ...p, topic: p.topic ?? q.topic ?? "", commandWord: p.commandWord ?? word ?? q.commandWord ?? "" };
}
