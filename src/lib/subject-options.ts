import { SUBJECTS, levelsOf } from "@/lib/curriculum";
import { LEVELS, type Level } from "@/lib/curriculum/levels";

export type SubjectOption = { value: string; board: string; name: string; level: Level };

export function subjectLevelOptions(): SubjectOption[] {
  const live = SUBJECTS.filter((s) => s.available).sort((a, b) => a.name.localeCompare(b.name));
  return LEVELS.flatMap((level) =>
    live.filter((s) => levelsOf(s).includes(level)).map((s) => ({ value: `${s.id}:${level}`, board: s.board, name: s.name, level })),
  );
}

export function subjectLevelLabel(value: string) {
  const option = subjectLevelOptions().find((o) => o.value === value);
  return option ? `${option.board} ${option.name} ${option.level}` : value;
}
