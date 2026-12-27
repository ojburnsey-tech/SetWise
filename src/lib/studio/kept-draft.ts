import type { FrontDraft, QuestionDraft, SourceDraft } from "./editing";

export type Side = { kind: "front" } | { kind: "source"; index: number };
export type KeptDraft = { version: string; number: number | null; draft: QuestionDraft | null; side?: Side | null; front?: FrontDraft | null; source?: SourceDraft | null };

const place = (id: string) => `setwise:draft:${id}`;

export function readDraft(id: string, version: string): KeptDraft | null {
  try {
    const kept = JSON.parse(sessionStorage.getItem(place(id)) ?? "null") as KeptDraft | null;
    if (kept?.version !== version) return null;
    const usable = Array.isArray(kept.draft?.parts) || Array.isArray(kept.front?.instructions) || Array.isArray(kept.source?.body);
    return usable ? kept : null;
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
