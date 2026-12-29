"use client";

import { ActionForm, useSafeAction } from "@/components/ui/action-form";
import { useState } from "react";
import { saveBranding } from "@/app/actions/school";
import { Button } from "@/components/ui/button";
import { ProNote } from "@/components/app/pro-note";
import { Check, Field, Input, Notice } from "@/components/ui/field";

export function BrandingForm({ scope, pro, tutor = false, initial }: { pro: boolean; tutor?: boolean; scope: "department" | "personal"; initial: { schoolName: string; crest: string | null; crestOnPapers: boolean; headingColour: string } }) {
  const [state, action, pending] = useSafeAction(saveBranding, undefined);
  const image = tutor ? "logo" : "crest";
  const [preview, setPreview] = useState<string | null>(initial.crest);
  return (
    <ActionForm failed={Boolean(state?.error)} action={action} className="flex flex-col gap-5">
      <input type="hidden" name="scope" value={scope} />
      {state?.error ? <Notice tone="danger">{state.error}</Notice> : null}
      {state?.ok ? <Notice tone="info">Saved. New downloads use it straight away.</Notice> : null}
      <Field label={tutor ? "Your name or business name" : "School name"} htmlFor="schoolName">
        <Input id="schoolName" name="schoolName" defaultValue={initial.schoolName} placeholder={tutor ? "Quinn Tuition" : "Riverside High School"} />
      </Field>
      <div className="flex flex-col gap-2">
        <span className="text-sm font-semibold">{tutor ? "Logo" : "Crest"}</span>
        <div className="flex items-center gap-4">
          <div className="flex size-20 items-center justify-center rounded-2xl bg-white shadow-[inset_0_0_0_1px_rgb(21_23_28/0.1)]">
            {preview ? <img src={preview} alt={tutor ? "Your logo" : "Your school crest"} className="size-16 object-contain" /> : <span className="text-[12px] text-text-3">No {image}</span>}
          </div>
          {pro ? <label className="cursor-pointer font-semibold text-ink-hover">
            Choose an image
            <input
              type="file"
              name="crest"
              accept="image/png,image/jpeg"
              className="sr-only"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) setPreview(URL.createObjectURL(f));
              }}
            />
          </label> : null}
        </div>
        {pro ? <span className="text-[13px] text-text-3">PNG or JPEG, under 300 KB. A square image works best.</span> : <ProNote>{tutor ? "Adding a logo is part of every paid plan. Your name is free." : "Adding a crest is part of every paid plan. Your school name is free."}</ProNote>}
        {initial.crest ? <Check name="removeCrest" label={`Remove the ${image}`} /> : null}
      </div>
      <Check name="crestOnPapers" defaultChecked={initial.crestOnPapers} label={tutor ? "Show the logo and name on papers" : "Show the crest and school name on papers"} />
      <div>
        <Button type="submit" size="lg" disabled={pending}>
          {pending ? "Saving…" : "Save"}
        </Button>
      </div>
    </ActionForm>
  );
}
