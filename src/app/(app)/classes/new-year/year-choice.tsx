"use client";

import { useState } from "react";
import { Segmented } from "@/components/ui/segmented";

export function YearChoice({ id, name, level }: { id: string; name: string; level: string }) {
  const canMove = level === "AS";
  const [v, setV] = useState(canMove ? "up" : "archive");
  const note: Record<string, string> = {
    up: "Becomes A2 next year, and keeps its papers.",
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
        options={[...(canMove ? [{ value: "up", label: "Move up" }] : []), { value: "keep", label: "Keep" }, { value: "archive", label: "Archive" }]}
      />
      <span className="text-[13px] text-text-3">{note[v]}</span>
    </div>
  );
}
