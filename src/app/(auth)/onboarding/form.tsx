"use client";

import { ActionForm, useSafeAction } from "@/components/ui/action-form";
import { completeOnboarding } from "@/app/actions/profile";
import { SubjectPicker } from "@/components/app/subject-picker";
import { Button } from "@/components/ui/button";
import { Check, Field, Input, Notice } from "@/components/ui/field";
import { Popup } from "@/components/ui/popup";
import type { SubjectOption } from "@/lib/subject-options";

export function OnboardingForm({ defaultName, options }: { defaultName: string; options: SubjectOption[] }) {
  const [state, action, pending] = useSafeAction(completeOnboarding, undefined);
  const surname = defaultName.split(/\s+/).slice(-1)[0] ?? "";
  return (
    <ActionForm failed={Boolean(state?.error)} action={action} className="mt-4 flex flex-col gap-3.5">
      {state?.error ? <Notice tone="danger">{state.error}</Notice> : null}
      <div className="flex gap-3">
        <div className="w-24 sm:w-32">
          <Popup
            label="Title"
            name="title"
            defaultValue="none"
            options={[{ value: "none", label: "None" }, "-", ...["Mr", "Mrs", "Ms", "Miss", "Mx", "Dr"].map((t) => ({ value: t, label: t }))]}
          />
        </div>
        <div className="min-w-0 flex-1">
          <Field label="Name pupils use" htmlFor="displayName">
            <Input id="displayName" name="displayName" defaultValue={surname} placeholder="Quinn" maxLength={60} required />
          </Field>
        </div>
      </div>
      <Popup
        label="Your role"
        name="role"
        defaultValue="teacher"
        options={[
          { value: "teacher", label: "Teacher" },
          { value: "head", label: "Head of department" },
          { value: "tutor", label: "Private tutor" },
          { value: "other", label: "Something else" },
        ]}
      />
      <SubjectPicker name="subjects" legend="Subjects and levels" options={options} compact />
      <Check name="emailWhenReady" defaultChecked label="Email me when a paper finishes while I'm away" />
      <Check
        name="agree"
        required
        label={
          <>
            I&apos;m 18 or over, I work or train in education, and I agree to the <a href="/terms" target="_blank" rel="noreferrer">terms of use</a>
          </>
        }
      />
      <p className="m-0 text-[13px] text-text-3">
        AI writes the papers, so check each one before you use it, and never enter pupils&apos; details. The <a href="/privacy" target="_blank" rel="noreferrer">privacy notice</a> explains how we use your data.
      </p>
      <Button type="submit" size="lg" disabled={pending}>
        {pending ? "Saving…" : "Continue"}
      </Button>
    </ActionForm>
  );
}
