import type { PaperRequest } from "@/lib/papers/types";
import { CCEA_BUSINESS } from "./ccea-business";
import type { ExamProfile, Tariff, UnitProfile } from "./types";

const PROFILES: Record<string, ExamProfile> = {
  "ccea-business": CCEA_BUSINESS,
};

export type LevelBand = { level: string; marks: string };

export function getProfile(subject: string) {
  const profile = PROFILES[subject];
  if (!profile) throw new Error(`No exam profile for ${subject}`);
  return profile;
}

export function getUnitProfile(req: Pick<PaperRequest, "subject" | "unit">): UnitProfile {
  const unit = getProfile(req.subject).units[req.unit];
  if (!unit) throw new Error(`No exam profile for ${req.subject} ${req.unit}`);
  return unit;
}

export function levelBands(profile: ExamProfile, marks: number): LevelBand[] {
  const count = marks > 15 ? 4 : 3;
  const tops = profile.bands[marks] ?? Array.from({ length: count }, (_, i) => Math.round((marks * (i + 1)) / count));
  return tops
    .map((top, i) => {
      const from = (tops[i - 1] ?? 0) + 1;
      return { level: `Level ${i + 1}`, marks: from === top ? `${top}` : `${from}–${top}` };
    })
    .reverse();
}

export function isCalculation(text: string) {
  return /^\W*calculate\b/i.test(text);
}

export function usesLevels(marks: number, text: string) {
  return marks >= 6 && !isCalculation(text);
}

export function tariffFor(unit: UnitProfile, marks: number): Tariff | undefined {
  return unit.tariffs.find((t) => t.marks === marks);
}

type Level = LevelBand & { descriptor: string };

function topMark(level: Level) {
  return Math.max(0, ...(level.marks.match(/\d+/g) ?? []).map(Number));
}

export function applyBands(profile: ExamProfile, marks: number, levels: Level[] | null | undefined): Level[] | undefined {
  if (!levels?.length) return undefined;
  const ordered = [...levels].sort((a, b) => topMark(b) - topMark(a));
  const bands = levelBands(profile, marks);
  if (bands.length !== ordered.length) return ordered;
  return ordered.map((l, i) => ({ ...bands[i], descriptor: l.descriptor }));
}
