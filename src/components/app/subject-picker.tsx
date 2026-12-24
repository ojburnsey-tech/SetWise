"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Input } from "@/components/ui/field";
import { Segmented } from "@/components/ui/segmented";
import type { SubjectOption } from "@/lib/subject-options";

export function SubjectPicker({ name, legend, options, initial = [] }: { name: string; legend: string; options: SubjectOption[]; initial?: string[] }) {
  const [chosen, setChosen] = useState(() => options.map((o) => o.value).filter((v) => initial.includes(v)));
  const [level, setLevel] = useState("all");
  const [query, setQuery] = useState("");
  const search = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const typed = search.current?.value;
    if (typed) setQuery(typed);
  }, []);
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const shown = options.filter((o) => (level === "all" || o.level === level) && words.every((w) => `${o.board} ${o.name} ${o.level}`.toLowerCase().includes(w)));

  function toggle(value: string, on: boolean) {
    setChosen((list) => (on ? [...list.filter((v) => v !== value), value] : list.filter((v) => v !== value)));
  }

  return (
    <fieldset className="m-0 flex min-w-0 flex-col gap-3 border-0 p-0">
      <legend className="mb-2 text-sm font-semibold">{legend}</legend>
      {chosen.map((v) => (
        <input key={v} type="hidden" name={name} value={v} />
      ))}
      {chosen.length ? (
        <ul aria-label="Chosen subjects" className="m-0 flex list-none flex-wrap gap-2 p-0">
          {options
            .filter((o) => chosen.includes(o.value))
            .map((o) => (
              <li key={o.value}>
                <button
                  type="button"
                  onClick={() => toggle(o.value, false)}
                  aria-label={`Remove ${o.name} ${o.level}`}
                  className="sw-press flex min-h-8 items-center gap-2 rounded-full bg-ink px-3 py-1 text-left text-sm font-semibold text-white"
                >
                  {o.name} {o.level}
                  <span aria-hidden="true">×</span>
                </button>
              </li>
            ))}
        </ul>
      ) : null}
      <Input
        ref={search}
        type="search"
        aria-label="Search subjects"
        placeholder="Search, for example software"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") e.preventDefault();
        }}
      />
      <Segmented
        label="Level"
        size="sm"
        value={level}
        onChange={setLevel}
        options={[
          { value: "all", label: "All" },
          { value: "GCSE", label: "GCSE" },
          { value: "AS", label: "AS" },
          { value: "A2", label: "A2" },
        ]}
      />
      <div role="group" aria-label="Subjects" className="flex max-h-72 flex-col gap-2.5 overflow-y-auto rounded-xl bg-white/60 p-3.5 shadow-[inset_0_0_0_1px_rgb(21_23_28/0.1)]">
        {shown.map((o) => (
          <Check
            key={o.value}
            checked={chosen.includes(o.value)}
            onChange={(e) => toggle(o.value, e.target.checked)}
            label={
              <>
                {o.name} <span className="text-sm text-text-3">{o.board} {o.level}</span>
              </>
            }
          />
        ))}
        {!shown.length ? <p className="m-0 text-sm text-text-2">Nothing matches. Try a shorter word or another level.</p> : null}
      </div>
    </fieldset>
  );
}
