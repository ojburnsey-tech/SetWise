export const LEVELS = ["GCSE", "AS", "A2"] as const;
export type Level = (typeof LEVELS)[number];

export const SUBJECT_LEVEL = /^[a-z0-9-]+:(GCSE|AS|A2)$/;

export const YEARS: Record<Level, string[]> = {
  GCSE: ["Year 10", "Year 11", "Year 12"],
  AS: ["Year 13"],
  A2: ["Year 14"],
};

export const FULL_LEVEL: Record<Level, string> = { GCSE: "GCSE", AS: "AS level", A2: "A2 level" };

export function unitCode(code: string) {
  return /^A[S2] \d/.test(code) ? `Unit ${code}` : code;
}

export function unitTitle(unit: { code: string; name: string }) {
  return `${unitCode(unit.code)}: ${unit.name}`;
}

export function moveUp(level: string, yearGroup: string | null) {
  const year = Number(yearGroup?.match(/\d+/)?.[0] ?? 0);
  if (level === "AS") return { level: "A2", yearGroup: "Year 14", note: "Becomes A2 next year, and keeps its papers." };
  if (level === "GCSE" && year >= 8 && year < 12) {
    return { level, yearGroup: `Year ${year + 1}`, note: `Becomes Year ${year + 1}, and keeps its topics and papers.` };
  }
  return null;
}
