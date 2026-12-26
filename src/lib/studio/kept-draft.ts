import type { QuestionDraft } from "./editing";

export type KeptDraft = { version: string; number: number; draft: QuestionDraft | null };

const place = (id: string) => `setwise:draft:${id}`;

export function readDraft(id: string, version: string): (KeptDraft & { draft: QuestionDraft }) | null {
  try {
    const kept = JSON.parse(sessionStorage.getItem(place(id)) ?? "null") as KeptDraft | null;
    return kept?.version === version && Array.isArray(kept.draft?.parts) && kept.draft ? { ...kept, draft: kept.draft } : null;
  } catch {
    return null;
  }
}

export function keepDraft(id: string, kept: KeptDraft | null) {
  try {
    if (kept) sessionStorage.setItem(place(id), JSON.stringify(kept));
    else sessionStorage.removeItem(place(id));
  } catch {
    return;
  }
}
