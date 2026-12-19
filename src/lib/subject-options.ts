import { SUBJECTS } from "@/lib/curriculum";

export function subjectLevelOptions() {
  return SUBJECTS.flatMap((s) =>
    s.available
      ? (["AS", "A2"] as const).map((lvl) => ({ value: `${s.id}:${lvl}`, label: `${s.board} ${s.name} ${lvl}`, available: true }))
      : [{ value: `${s.id}`, label: `${s.board} ${s.name}`, available: false }],
  );
}
