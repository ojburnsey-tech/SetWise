import type { SubjectDefinition } from "@/lib/curriculum/define";
import type { LevelBand } from "../profiles";

const POINTS = /^(calculate|complete|draw|sketch|list|name|state|identify|convert|create|rewrite|declare|transform|match|label|plot|give|trace|translate|find|solve|show|prove|tick|choose|fill|define|select|order|put|round|construct)$/i;
const LISTED = /^(give|state|list|name|identify)$/i;
export const LEVELS_FROM = 12;
const CODE_WRITERS = new Set(["ccea-software-systems-development", "ccea-digital-technology", "ccea-gcse-digital-technology"]);

export function usesBands(subject: SubjectDefinition, marks: number, command: string) {
  if (subject.style === "maths" || subject.pointMarked.includes(marks)) return false;
  if (LISTED.test(command) && marks >= LEVELS_FROM) return true;
  if (POINTS.test(command)) return false;
  if (/^write$/i.test(command) && (CODE_WRITERS.has(subject.id) || (subject.style === "language" && marks < LEVELS_FROM) || subject.style === "science")) return false;
  return Boolean(subject.bands[marks]) || marks >= LEVELS_FROM;
}

export function bandsFor(subject: SubjectDefinition, marks: number): LevelBand[] {
  const count = marks > 15 ? 4 : 3;
  const tops = subject.bands[marks] ?? Array.from({ length: count }, (_, i) => Math.round((marks * (i + 1)) / count));
  return tops
    .map((top, i) => {
      const from = (tops[i - 1] ?? 0) + 1;
      return { level: `Level ${i + 1}`, marks: from === top ? `${top}` : `${from}–${top}` };
    })
    .reverse();
}

const WORKED = /^(calculate|solve|differentiate|integrate|factorise|expand|simplify)$/i;

export function needsCheck(command: string) {
  return WORKED.test(command);
}

export function maxTariff(subject: SubjectDefinition, code: string) {
  const u = subject.units.find((x) => x.code === code);
  const own = u?.blueprint.flat() ?? [];
  return Math.max(4, ...(own.length ? own : Object.keys(subject.bands).map(Number)));
}
