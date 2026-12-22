import * as z from "zod/v4";
import { caseStudySchema } from "../schemas";

const table = z.object({ caption: z.string(), columns: z.array(z.string()), rows: z.array(z.array(z.string())) });
const listing = z.object({ title: z.string(), language: z.string(), code: z.string() });

export const generalPlanSchema = z.object({
  title: z.string(),
  instructions: z.array(z.string()),
  caseStudies: z.array(caseStudySchema),
  outline: z.array(
    z.object({
      number: z.number(),
      caseStudyIndex: z.number(),
      parts: z.array(z.object({ label: z.string(), marks: z.number(), topic: z.string(), commandWord: z.string(), focus: z.string() })),
    }),
  ),
});

export const generalQuestionSchema = z.object({
  stem: z.string().nullable(),
  tables: z.array(table),
  listings: z.array(listing),
  parts: z.array(z.object({ label: z.string(), text: z.string(), marks: z.number(), answerLines: z.number() })),
  markScheme: z.array(
    z.object({
      label: z.string(),
      marks: z.number(),
      guidance: z.array(z.string()),
      levels: z.array(z.object({ level: z.string(), marks: z.string(), descriptor: z.string() })).nullable(),
      listings: z.array(listing),
      checks: z.array(z.object({ kind: z.enum(["value", "equal", "derivative"]), left: z.string(), right: z.string(), variable: z.string().nullable() })),
    }),
  ),
  modelAnswer: z.string().nullable(),
});

export type GeneralQuestion = z.infer<typeof generalQuestionSchema>;
