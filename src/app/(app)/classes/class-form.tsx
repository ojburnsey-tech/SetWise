"use client";

import { ActionForm, useSafeAction } from "@/components/ui/action-form";
import { useState } from "react";
import { saveClass } from "@/app/actions/classes";
import { Button } from "@/components/ui/button";
import { Check, Field, Input, Notice } from "@/components/ui/field";
import { Popup } from "@/components/ui/popup";
import { SubjectLevel } from "@/components/app/subject-level";
import { YEARS, unitTitle, type Level } from "@/lib/curriculum/levels";
import type { SubjectLite } from "@/lib/curriculum/lite";

type Initial = { id?: string; name?: string; subjectLevel?: string; yearGroup?: string | null; pupils?: number | null; topics?: string[]; nextAssessment?: string | null };

export function ClassForm({ initial = {}, subjects, mine }: { initial?: Initial; subjects: SubjectLite[]; mine: string[] }) {
  const [state, action, pending] = useSafeAction(saveClass, undefined);
  const [sl, setSl] = useState(() => {
    const known = (value: string) => subjects.some((s) => s.units.some((u) => `${s.id}:${u.level}` === value));
    return [initial.subjectLevel, ...mine].find((v) => v && known(v)) ?? "ccea-business:A2";
  });
  const [subject, level] = sl.split(":");
  const [year, setYear] = useState(initial.yearGroup ?? YEARS[level as Level].at(-1) ?? "");
  const [topics, setTopics] = useState(() => new Set(initial.topics));
  const units = subjects.find((s) => s.id === subject)?.units.filter((u) => u.level === level) ?? [];

  function toggle(topic: string, on: boolean) {
    setTopics((current) => {
      const next = new Set(current);
      if (on) next.add(topic);
      else next.delete(topic);
      return next;
    });
  }

  return (
    <ActionForm failed={Boolean(state?.error)} action={action} className="flex flex-col gap-5">
      {initial.id ? <input type="hidden" name="id" value={initial.id} /> : null}
      {state?.error ? <Notice tone="danger">{state.error}</Notice> : null}
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Class name" htmlFor="name">
          <Input id="name" name="name" defaultValue={initial.name} placeholder="13B Business" required />
        </Field>
        <SubjectLevel
          subjects={subjects}
          mine={mine}
          value={sl}
          onChange={(v) => {
            setSl(v);
            const years = YEARS[v.split(":")[1] as Level];
            if (!years.includes(year)) setYear(years.at(-1) ?? "");
          }}
        />
        <Popup
          label="Year group"
          name="yearGroup"
          value={year}
          onChange={setYear}
          options={[...new Set([...YEARS.GCSE, ...YEARS.AS, ...YEARS.A2, year])].filter(Boolean).map((y) => ({ value: y, label: y }))}
        />
        <Field label="Pupils" hint="Optional, no names" htmlFor="pupils">
          <Input id="pupils" name="pupils" type="number" min={0} max={60} inputMode="numeric" defaultValue={initial.pupils ?? ""} placeholder="22" />
        </Field>
      </div>
      <Field label="Next assessment" hint="Optional" htmlFor="nextAssessment">
        <Input id="nextAssessment" name="nextAssessment" defaultValue={initial.nextAssessment ?? ""} placeholder="Mock on Thursday 21 January" />
      </Field>
      <fieldset className="m-0 border-0 p-0">
        <legend className="mb-1 text-sm font-semibold">Topics they've covered</legend>
        <p className="m-0 mb-3 text-sm text-text-3">Setwise only tests these. You can tick more as you teach them.</p>
        <div className={`grid items-start gap-5 ${units.length > 4 ? "" : "sm:grid-cols-2"}`}>
          {units.map((u) => {
            const list = u.topics.map((t) => <Check key={t} name="topics" value={t} checked={topics.has(t)} onChange={(e) => toggle(t, e.target.checked)} label={t} />);
            const ticked = u.topics.filter((t) => topics.has(t)).length;
            return units.length > 4 ? (
              <details key={`${sl}-${u.code}`} className="rounded-2xl p-4 shadow-[inset_0_0_0_1px_rgb(21_23_28/0.1)]">
                <summary className="cursor-pointer text-sm font-semibold">
                  {unitTitle(u)} {ticked ? <span className="font-normal text-text-3">· {ticked} of {u.topics.length} ticked</span> : null}
                </summary>
                <div className="mt-3 grid gap-2 sm:grid-cols-2">{list}</div>
              </details>
            ) : (
              <div key={`${sl}-${u.code}`} className="flex flex-col gap-2">
                <p className="m-0 text-[13px] font-semibold text-ink">{unitTitle(u)}</p>
                {list}
              </div>
            );
          })}
        </div>
      </fieldset>
      <div className="flex gap-2">
        <Button type="submit" size="lg" disabled={pending}>
          {pending ? "Saving…" : initial.id ? "Save changes" : "Add class"}
        </Button>
      </div>
    </ActionForm>
  );
}
