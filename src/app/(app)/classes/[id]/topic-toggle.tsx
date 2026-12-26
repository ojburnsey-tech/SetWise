"use client";

import { useOptimistic, useTransition } from "react";
import { toggleTopic } from "@/app/actions/classes";
import { attempt } from "@/lib/trouble";

export function TopicToggle({ classId, topic, on }: { classId: string; topic: string; on: boolean }) {
  const [state, set] = useOptimistic(on);
  const [, start] = useTransition();
  return (
    <label className="flex cursor-pointer items-center gap-2.5">
      <input
        type="checkbox"
        checked={state}
        onChange={(e) => {
          const v = e.target.checked;
          start(async () => {
            set(v);
            await attempt(() => toggleTopic(classId, topic, v));
          });
        }}
        className="size-[18px] accent-[var(--color-ink)]"
      />
      <span className={state ? "" : "text-text-2"}>{topic}</span>
    </label>
  );
}
