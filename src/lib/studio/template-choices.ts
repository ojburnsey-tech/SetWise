import { DESIGNS, type DesignId } from "@/lib/designs";
import type { PaperKind } from "@/lib/papers/types";

export type TemplateChoice = { id: string; name: string; accent?: string };

const bySubject: [RegExp, DesignId][] = [
  [/comput|software|digital/i, "fanfold"],
  [/math|science|physics|chemistry|biology|technology|engineering/i, "datum"],
  [/english|history|literature/i, "copybook"],
  [/language|french|spanish|german|irish|italian|welsh/i, "phrasebook"],
  [/economics|business|politics|media/i, "broadsheet"],
  [/geography|travel/i, "airmail"],
  [/physical education|sport/i, "bib"],
  [/health|food|nutrition/i, "label"],
  [/music|drama/i, "stave"],
  [/art|design|textiles/i, "swatch"],
];

const byKind: Record<PaperKind, DesignId[]> = {
  quiz: ["raffle", "crossword", "flap"],
  "class-test": ["tally", "column", "skyline"],
  booklet: ["route", "mosaic", "sprig"],
  mock: ["chambers", "dial", "form"],
};

export function templateChoices(templates: TemplateChoice[], subject: string, kind: PaperKind, preferred: string) {
  const specialised = bySubject.find(([match]) => match.test(subject))?.[1];
  const order = new Set([preferred, specialised, ...byKind[kind], "highlighter", "minimal"]);
  const items = new Map(templates.map(t => [t.id,t]));
  return [...order].flatMap(id => id && items.has(id) ? [items.get(id)!] : []).slice(0,4);
}

export function templateDetails(id: string) {
  if (id === "minimal") return { suits: "A plain layout for any subject", summary: "Black and white, with room to write." };
  return DESIGNS.find(d => d.id === id);
}
