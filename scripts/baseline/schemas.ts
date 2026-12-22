import * as z from "zod/v4";

export const caseStudySchema = z.object({
  title: z.string(),
  body: z.array(z.string()),
  data: z
    .object({
      caption: z.string(),
      columns: z.array(z.string()),
      rows: z.array(z.array(z.string())),
    })
    .nullable(),
});

export const planSchema = z.object({
  title: z.string(),
  instructions: z.array(z.string()),
  caseStudies: z.array(caseStudySchema),
  outline: z.array(
    z.object({
      number: z.number(),
      topic: z.string(),
      commandWord: z.string(),
      caseStudyIndex: z.number(),
      parts: z.array(z.object({ label: z.string(), marks: z.number(), focus: z.string() })),
    }),
  ),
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
      guidance: z.array(z.string()),
      levels: z
        .array(z.object({ level: z.string(), marks: z.string(), descriptor: z.string() }))
        .nullable(),
    }),
  ),
  modelAnswer: z.string().nullable(),
});

export type Plan = z.infer<typeof planSchema>;
export type GeneratedQuestion = z.infer<typeof questionSchema>;
