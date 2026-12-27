import { plainWords } from "@/lib/papers/wording";
import type { CaseStudy, PaperRequest, Question } from "@/lib/papers/types";

export type Snapshot = Pick<PaperRequest, "board" | "level" | "unit" | "subject"> & {
  unitLabel: string;
  question: Question;
  source?: CaseStudy;
  earlier?: CaseStudy[];
  demo: boolean;
};

export type BankItem = Omit<Snapshot, "question" | "source" | "earlier"> & {
  id: string;
  tags: string[];
  number: number;
  texts: string[];
  topics: string[];
  marks: number;
  context: string;
  received?: boolean;
};

export type StudioState = { error?: string; message?: string } | undefined;

export function searchBank(rows: BankItem[], query: string) {
  const terms = query.trim().toLocaleLowerCase("en-GB").split(/\s+/).filter(Boolean);
  return rows.filter(r => {
    const text = [r.subject, r.unit, r.context, ...r.texts, ...r.tags, ...r.topics].map(plainWords).join(" ").toLocaleLowerCase("en-GB");
    return terms.every(term => text.includes(term));
  });
}

export const reviewLabels = {
  submitted: "Awaiting review",
  changes: "Changes requested",
  approved: "Approved for use",
  withdrawn: "Withdrawn",
  edited: "Edited since submission",
};
