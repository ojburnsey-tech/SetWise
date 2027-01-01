import type { PaperContent } from "@/lib/papers/types";

export type PocketPaper = {
  id: string;
  title: string;
  detail: string;
  levelLabel: string;
  createdAt: string;
  content: PaperContent;
};

export type Branding = { schoolName?: string | null; crest?: string | null; crestOnPapers?: boolean } | null;

export type Pocket = {
  version: string;
  userId: string;
  savedAt: string;
  branding: Branding;
  papers: PocketPaper[];
};

export const POCKET_PAPERS = 20;
export const POCKET_BYTES = 12_000_000;
