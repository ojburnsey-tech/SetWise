"use client";

import { useState } from "react";
import { Segmented } from "@/components/ui/segmented";
import { moveUp } from "@/lib/curriculum/levels";

export function YearChoice({ id, name, level, yearGroup }: { id: string; name: string; level: string; yearGroup: string | null }) {
  const next = moveUp(level, yearGroup);
  const [v, setV] = useState(next ? "up" : "archive");
  const note: Record<string, string> = {
    up: next?.note ?? "",
    keep: "Stays as it is.",
    archive: "Leaves your dashboard. Its papers stay in your library.",
  };
  return (
    <div className="flex flex-col items-end gap-1.5">
      <Segmented
        label={`What happens to ${name}`}
        name={`c:${id}`}
        value={v}
        onChange={setV}
        size="sm"
        options={[...(next ? [{ value: "up", label: "Move up" }] : []), { value: "keep", label: "Keep" }, { value: "archive", label: "Archive" }]}
      />
      <span className="text-[13px] text-text-3">{note[v]}</span>
    </div>
  );
}
