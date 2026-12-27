import { SUBJECTS } from ".";
import { knownPreferences } from "@/lib/ai/prompts";
import type { Level } from "./levels";

export type UnitLite = { code: string; name: string; level: Level; topics: string[]; mock: boolean; examMarks: number; examMinutes: number };
export type SubjectLite = { id: string; board: string; name: string; units: UnitLite[]; settings: string[] };

export function subjectsLite(): SubjectLite[] {
  return SUBJECTS.filter((s) => s.available).map((s) => ({
    id: s.id,
    board: s.board,
    name: s.name,
    settings: knownPreferences(s.id),
    units: s.units.map(({ code, name, level, topics, mock, examMarks, examMinutes }) => ({ code, name, level, topics, mock, examMarks, examMinutes })),
  }));
}
