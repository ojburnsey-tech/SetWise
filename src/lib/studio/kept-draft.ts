import type { Entries } from "./pending";

export type { Side } from "./pending";

const place = (id: string) => `setwise:draft:${id}`;

const usable = (entry: unknown) => {
  if (!entry || typeof entry !== "object" || !("value" in entry) || !("base" in entry) || typeof entry.base !== "string" || !entry.value || typeof entry.value !== "object") return false;
  const value = entry.value as Record<string, unknown>;
  return Array.isArray(value.parts) || Array.isArray(value.instructions) || (Array.isArray(value.body) && Array.isArray(value.questions));
};

export function readDraft(id: string): Entries | null {
  try {
    const kept = JSON.parse(sessionStorage.getItem(place(id)) ?? "null") as Entries | null;
    if (!kept || typeof kept !== "object") return null;
    const entries = Object.entries(kept).filter(([, entry]) => usable(entry));
    return entries.length ? Object.fromEntries(entries) : null;
  } catch {
    return null;
  }
}

export function keepDraft(id: string, entries: Entries | null) {
  try {
    if (entries && Object.keys(entries).length) sessionStorage.setItem(place(id), JSON.stringify(entries));
    else sessionStorage.removeItem(place(id));
  } catch {
    return;
  }
}
