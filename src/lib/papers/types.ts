export type PaperKind = "quiz" | "class-test" | "booklet" | "mock";

export type PaperRequest = {
  board: string;
  subject: string;
  level: string;
  unit: string;
  topics: string[];
  kind: PaperKind;
  minutes: number;
  marks: number;
  focus?: string;
  includeModelAnswers: boolean;
  classId?: string | null;
  className?: string | null;
};

export type QuestionPart = {
  label: string;
  text: string;
  marks: number;
  answerLines: number;
};

export type MarkPoint = {
  label: string;
  marks: number;
  guidance: string[];
  levels?: { level: string; marks: string; descriptor: string }[];
};

export type Question = {
  number: number;
  topic: string;
  commandWord: string;
  stem?: string;
  parts: QuestionPart[];
  markScheme: MarkPoint[];
  modelAnswer?: string;
  caseStudyIndex?: number;
};

export type CaseStudy = {
  title: string;
  body: string[];
  data?: { caption: string; columns: string[]; rows: string[][] };
};

export type PaperContent = {
  title: string;
  unitLabel: string;
  instructions: string[];
  minutes: number;
  totalMarks: number;
  caseStudies: CaseStudy[];
  questions: Question[];
};

export type StageKey = "reading" | "planning" | "writing" | "marking" | "checking" | "layout";

export type ProgressState = {
  stage: StageKey;
  done: number;
  total: number;
  startedAt: string;
  message?: string;
  seenAt?: string;
};

export const STAGES: { key: StageKey; label: string }[] = [
  { key: "reading", label: "Reading your choices" },
  { key: "planning", label: "Planning the paper" },
  { key: "writing", label: "Writing the questions" },
  { key: "marking", label: "Writing the mark scheme" },
  { key: "checking", label: "Checking the marks add up" },
  { key: "layout", label: "Laying out the pages" },
];

export const KIND_LABEL: Record<PaperKind, string> = {
  quiz: "Quick quiz",
  "class-test": "Class test",
  booklet: "Revision booklet",
  mock: "Full mock paper",
};

export const KIND_CREDITS: Record<PaperKind, number> = {
  quiz: 1,
  "class-test": 2,
  booklet: 6,
  mock: 4,
};

export function partTotal(q: Question) {
  return q.parts.reduce((a, p) => a + p.marks, 0);
}

export function paperTotal(c: PaperContent) {
  return c.questions.reduce((a, q) => a + partTotal(q), 0);
}

export function caseStudyFor(c: Pick<PaperContent, "caseStudies">, q: Question) {
  if (q.caseStudyIndex !== undefined) return q.caseStudyIndex;
  const text = [q.stem ?? "", ...q.parts.map((p) => p.text)].join(" ");
  return Math.max(0, c.caseStudies.findIndex((cs) => text.includes(cs.title)));
}
