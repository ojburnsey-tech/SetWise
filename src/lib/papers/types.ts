import type { AskedOutline } from "./outline";
import { figuresOf, type Figures } from "@/lib/figures/types";
import type { AnswerSpace } from "./space";
import { plainWords } from "./wording";

export const NOT_OFFICIAL = "Practice paper, not an official exam paper";
export const footLine = (note?: string) => (note ? `${NOT_OFFICIAL}   ·   ${note}` : NOT_OFFICIAL);

export type PaperKind = "quiz" | "class-test" | "booklet" | "mock";

export type PaperRequest = {
  board: string;
  subject: string;
  level: string;
  unit: string;
  topics: string[];
  kind: PaperKind;
  madeAs?: PaperKind;
  minutes: number;
  marks: number;
  focus?: string;
  outline?: AskedOutline;
  sources?: number;
  includeModelAnswers: boolean;
  classId?: string | null;
  className?: string | null;
};

export type QuestionPart = {
  originalText?: string;
  topic?: string;
  commandWord?: string;
  label: string;
  text: string;
  marks: number;
  answerLines: number;
  space?: AnswerSpace;
};

export type Listing = { title: string; language: string; code: string };

export type MarkPoint = {
  calculation?: import("@/lib/ai/arithmetic").Calculation;
  evidenceFor?: string;
  evidenceAgainst?: string;
  label: string;
  marks: number;
  guidance: string[];
  listings?: Listing[];
  levels?: { level: string; marks: string; descriptor: string }[];
};

export type AnswerCheck = { state: "passed" | "doubt" | "unchecked" | "teacher"; notes?: string[] };

export type Question = {
  id?: string;
  check?: AnswerCheck;
  number: number;
  topic: string;
  commandWord: string;
  stem?: string;
  tables?: DataTable[];
  figures?: Partial<Figures>;
  listings?: Listing[];
  parts: QuestionPart[];
  markScheme: MarkPoint[];
  modelAnswer?: string;
  caseStudyIndex?: number;
  newPage?: boolean;
  sharedFrom?: string;
};

export type DataTable = { caption: string; columns: string[]; rows: string[][] };

export type CaseStudy = {
  title: string;
  body: string[];
  data?: DataTable;
  tables?: DataTable[];
  figures?: Partial<Figures>;
};

export type PaperContent = {
  title: string;
  unitLabel: string;
  instructions: string[];
  minutes: number;
  totalMarks: number;
  caseStudies: CaseStudy[];
  questions: Question[];
  fit?: boolean;
};

export type PagePreview = {
  intro: string | null;
  marks: number;
  minutes: number;
  questions: { number: number; text: string; marks: number }[];
};

export type StageKey = "reading" | "planning" | "writing" | "marking" | "checking" | "layout";

export type ProgressState = {
  stage: StageKey;
  done: number;
  total: number;
  startedAt: string;
  message?: string;
  seenAt?: string;
  draft?: PaperContent;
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

export const QUIZ_MARKS = 40;

export function questionKey(q: Question) {
  if (q.id) return q.id;
  let hash = 7;
  for (const letter of q.parts.map((p) => p.originalText ?? p.text).join("\n")) hash = (hash * 31 + letter.codePointAt(0)!) >>> 0;
  return `q${q.number}-${hash.toString(36)}`;
}

export const mostMarks = (kind: PaperKind) => (kind === "quiz" ? QUIZ_MARKS : 160);

export function partTotal(q: Question) {
  return q.parts.reduce((a, p) => a + p.marks, 0);
}

export function paperTotal(c: PaperContent) {
  return c.questions.reduce((a, q) => a + partTotal(q), 0);
}

export function caseStudyFor(c: Pick<PaperContent, "caseStudies">, q: Question) {
  if (q.caseStudyIndex !== undefined) return q.caseStudyIndex;
  if (!c.caseStudies.length) return -1;
  const text = plainWords([q.stem ?? "", ...q.parts.map((p) => p.text)].join(" "));
  return Math.max(0, c.caseStudies.findIndex((cs) => text.includes(cs.title)));
}

export function tablesFor(cs: { data?: DataTable | null; tables?: DataTable[] }) {
  return cs.tables?.length ? cs.tables : cs.data ? [cs.data] : [];
}

export function printTables(cs: { data?: DataTable | null; tables?: DataTable[] }, columns = 5) {
  return tablesFor(cs).flatMap((table) => {
    if (table.columns.length <= columns) return [table];
    return Array.from({ length: Math.ceil((table.columns.length - 1) / (columns - 1)) }, (_, i) => {
      const start = 1 + i * (columns - 1);
      const slice = (row: string[]) => [row[0], ...row.slice(start, start + columns - 1)];
      return { caption: table.caption + " (" + (i + 1) + ")", columns: slice(table.columns), rows: table.rows.map(slice) };
    });
  });
}

export const hasExtras = (q: Pick<Question, "tables" | "listings" | "figures">) => Boolean(q.tables?.length || q.listings?.length || figuresOf(q).length);

export type Exhibits = { data?: DataTable | null; tables?: DataTable[]; figures?: Partial<Figures> | null };

export function listingTitle(listing: Listing) {
  const named = listing.language && !listing.title.toLowerCase().includes(listing.language.toLowerCase());
  return named ? `${listing.title} (${listing.language})` : listing.title;
}

export function codeLines(listing: Listing) {
  return listing.code
    .replace(/\r/g, "")
    .replace(/\t/g, "    ")
    .replace(/\s+$/, "")
    .split("\n")
    .map((line) => line.replace(/^ +/, (spaces) => "\u00a0".repeat(spaces.length)) || "\u00a0");
}

export type GridPaper = {
  id: string;
  name: string;
  title: string;
  heading: string;
  meta: string;
  note: string | null;
  status: string;
  accent: string | null;
  preview: PagePreview | null;
  classId: string | null;
  className: string | null;
  shared: boolean;
  found: { number: number; text: string } | null;
};
