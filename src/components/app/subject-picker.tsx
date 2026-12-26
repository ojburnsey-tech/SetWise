"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Input } from "@/components/ui/field";
import { Segmented } from "@/components/ui/segmented";
import type { SubjectOption } from "@/lib/subject-options";
import { matchSubject } from "@/lib/subject-search";

type Props = { name: string; legend: string; options: SubjectOption[]; initial?: string[]; compact?: boolean };

export function SubjectPicker({ name, legend, options, initial = [], compact = false }: Props) {
  const [chosen, setChosen] = useState(() => options.map((o) => o.value).filter((v) => initial.includes(v)));
  const [level, setLevel] = useState("all");
  const [query, setQuery] = useState("");
  const [collapsed, setCollapsed] = useState(false);
  const search = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const typed = search.current?.value;
    if (typed) setQuery(typed);
  }, []);
  const add = useRef<HTMLButtonElement>(null);
  const selected = new Map(options.map(o => [o.value, o]));
  const names = new Set(chosen.map(v => selected.get(v)!.name));
  const otherLevels = options.filter(o => names.has(o.name) && !chosen.includes(o.value));
  const shown = options.filter((o) => (level === "all" || o.level === level) && matchSubject(query, o.name, [o.level], o.board));

  function expand() {
    setCollapsed(false);
    setQuery("");
    setLevel("all");
    requestAnimationFrame(() => search.current?.focus());
  }

  function toggle(value: string, on: boolean) {
    setChosen((list) => (on ? [...list.filter((v) => v !== value), value] : list.filter((v) => v !== value)));
    if (!compact) return;
    if (on) setCollapsed(true);
    if (!on && chosen.length === 1) expand();
    else if (on || collapsed) requestAnimationFrame(() => add.current?.focus());
  }

  return (
    <fieldset className="m-0 flex min-w-0 flex-col gap-3 border-0 p-0">
      <legend className="mb-2 text-sm font-semibold">{legend}</legend>
      {chosen.map((v) => (
        <input key={v} type="hidden" name={name} value={v} />
      ))}
      {chosen.length ? (
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <ul aria-label="Chosen subjects" aria-live="polite" className="m-0 flex list-none flex-wrap gap-2 p-0">
            {chosen.map(v => selected.get(v)!).map((o) => (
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
          {collapsed && otherLevels.length ? (
            <ul aria-label="Other levels" className="m-0 flex list-none flex-wrap gap-2 p-0">
              {otherLevels.map(o => (
                <li key={o.value}>
                  <button
                    type="button"
                    aria-label={`Add ${o.name} ${o.level}`}
                    onClick={() => toggle(o.value, true)}
                    className="inline-flex min-h-9 items-center gap-1.5 rounded-full px-3 text-sm font-semibold text-ink shadow-[inset_0_0_0_1px_var(--color-ink)] hover:bg-ink-soft"
                  >
                    <span aria-hidden="true">+</span>
                    {names.size > 1 ? `${o.name} ` : ""}{o.level}
                  </button>
                </li>
              ))}
            </ul>
          ) : null}
          {collapsed ? (
            <button type="button" ref={add} onClick={expand} className="min-h-9 text-sm font-semibold text-ink underline underline-offset-4">
              Add another subject
            </button>
          ) : null}
        </div>
      ) : null}
      <div className={collapsed ? "hidden" : "flex min-w-0 flex-col gap-2"}>
        <Input
          ref={search}
          type="search"
          aria-label="Search subjects"
          placeholder="Search, e.g. maths GCSE"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key !== "Enter" || e.nativeEvent.isComposing) return;
            e.preventDefault();
            if (shown.length === 1 && !chosen.includes(shown[0].value)) toggle(shown[0].value, true);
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
        <p role="status" className="sr-only">{shown.length} choices. {chosen.length} selected.</p>
        <div role="group" aria-label="Subjects" className="flex max-h-56 flex-col gap-3 overflow-y-auto rounded-xl bg-white/60 p-3.5 shadow-[inset_0_0_0_1px_rgb(21_23_28/0.1)]">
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
      </div>
    </fieldset>
  );
}
