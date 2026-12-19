"use client";

import { useActionState, useState } from "react";
import { saveClass } from "@/app/actions/classes";
import { Button } from "@/components/ui/button";
import { Check, Field, Input, Notice } from "@/components/ui/field";
import { Popup } from "@/components/ui/popup";
import { SUBJECTS } from "@/lib/curriculum";

type Initial = { id?: string; name?: string; subjectLevel?: string; yearGroup?: string | null; pupils?: number | null; topics?: string[]; nextAssessment?: string | null };

export function ClassForm({ initial = {} }: { initial?: Initial }) {
  const [state, action, pending] = useActionState(saveClass, undefined);
  const [sl, setSl] = useState(initial.subjectLevel ?? "ccea-business:A2");
  const [subject, level] = sl.split(":");
  const units = SUBJECTS.find((s) => s.id === subject)?.units.filter((u) => u.level === level) ?? [];
  const options = SUBJECTS.filter((s) => s.available).flatMap((s) => (["AS", "A2"] as const).map((l) => ({ value: `${s.id}:${l}`, label: `${s.board} ${s.name} ${l}` })));
  const yearFor = level === "AS" ? "Year 13" : "Year 14";
  return (
    <form action={action} className="flex flex-col gap-5">
      {initial.id ? <input type="hidden" name="id" value={initial.id} /> : null}
      {state?.error ? <Notice tone="danger">{state.error}</Notice> : null}
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Class name" htmlFor="name">
          <Input id="name" name="name" defaultValue={initial.name} placeholder="13B Business" required />
        </Field>
        <Popup label="Subject and level" name="subjectLevel" value={sl} onChange={setSl} options={options} />
        <Popup
          label="Year group"
          name="yearGroup"
          defaultValue={initial.yearGroup ?? yearFor}
          options={["Year 12", "Year 13", "Year 14"].map((y) => ({ value: y, label: y }))}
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
        <div className="grid gap-5 sm:grid-cols-2">
          {units.map((u) => (
            <div key={u.code} className="flex flex-col gap-2">
              <p className="m-0 text-[13px] font-semibold text-ink">
                Unit {u.code}: {u.name}
              </p>
              {u.topics.map((t) => (
                <Check key={`${u.code}-${t}`} name="topics" value={t} defaultChecked={initial.topics?.includes(t)} label={t} />
              ))}
            </div>
          ))}
        </div>
      </fieldset>
      <div className="flex gap-2">
        <Button type="submit" size="lg" disabled={pending}>
          {pending ? "Saving…" : initial.id ? "Save changes" : "Add class"}
        </Button>
      </div>
    </form>
  );
}
