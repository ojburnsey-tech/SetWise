"use client";

import { Popup } from "@/components/ui/popup";
import type { SubjectLite } from "@/lib/curriculum/lite";
import { LEVELS } from "@/lib/curriculum/levels";

export function SubjectLevel({ subjects, mine = [], value, onChange }: { subjects: SubjectLite[]; mine?: string[]; value: string; onChange: (value: string) => void }) {
  const [subject, level] = value.split(":");
  const boards = new Set(subjects.map((s) => s.board)).size;
  const at = (l: string) => subjects.filter((s) => s.units.some((u) => u.level === l)).sort((a, b) => a.name.localeCompare(b.name));
  const option = (s: SubjectLite) => ({ value: s.id, label: boards > 1 ? `${s.board} ${s.name}` : s.name });
  const own = at(level).filter((s) => mine.includes(`${s.id}:${level}`));
  const rest = at(level).filter((s) => !own.includes(s));

  function changeLevel(next: string) {
    const list = at(next);
    const name = subjects.find((s) => s.id === subject)?.name;
    const match = list.find((s) => s.id === subject) ?? list.find((s) => s.name === name) ?? list.find((s) => mine.includes(`${s.id}:${next}`)) ?? list[0];
    if (match) onChange(`${match.id}:${next}`);
  }

  return (
    <div className="flex min-w-0 gap-3">
      <input type="hidden" name="subjectLevel" value={value} />
      <Popup className="w-28 shrink-0" label="Level" value={level} onChange={changeLevel} options={LEVELS.map((l) => ({ value: l, label: l }))} />
      <Popup
        className="min-w-0 flex-1"
        label="Subject"
        value={subject}
        onChange={(id) => onChange(`${id}:${level}`)}
        options={[...own.map(option), ...(own.length && rest.length ? (["-"] as const) : []), ...rest.map(option)]}
      />
    </div>
  );
}
