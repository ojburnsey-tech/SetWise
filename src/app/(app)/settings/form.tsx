"use client";

import { useRouter } from "next/navigation";
import { useActionState } from "react";
import { saveSettings } from "@/app/actions/profile";
import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { Check, Field, Input, Notice } from "@/components/ui/field";
import { Popup } from "@/components/ui/popup";
import { subjectLevelOptions } from "@/lib/subject-options";

export function SettingsForm({ initial }: { initial: { title: string; displayName: string; emailWhenReady: boolean; subjects: string[] } }) {
  const [state, action, pending] = useActionState(saveSettings, undefined);
  return (
    <form action={action} className="flex flex-col gap-5">
      <h2 className="m-0 text-[19px] font-[650]">You</h2>
      {state?.error ? <Notice tone="danger">{state.error}</Notice> : null}
      {state?.ok ? <Notice tone="info">Saved.</Notice> : null}
      <div className="flex gap-3">
        <div className="w-32">
          <Popup label="Title" name="title" defaultValue={initial.title} options={[{ value: "none", label: "None" }, "-", ...["Mr", "Mrs", "Ms", "Miss", "Mx", "Dr"].map((t) => ({ value: t, label: t }))]} />
        </div>
        <div className="flex-1">
          <Field label="Name pupils use" htmlFor="displayName">
            <Input id="displayName" name="displayName" defaultValue={initial.displayName} />
          </Field>
        </div>
      </div>
      <fieldset className="m-0 flex flex-col gap-2 border-0 p-0">
        <legend className="mb-2 text-sm font-semibold">Subjects</legend>
        {subjectLevelOptions().map((o) => (
          <Check
            key={o.value}
            name="subjects"
            value={o.value}
            defaultChecked={initial.subjects.includes(o.value)}
            label={
              <>
                {o.label} {o.available ? null : <span className="text-sm text-text-3">· coming soon, tick to hear when it's ready</span>}
              </>
            }
          />
        ))}
      </fieldset>
      <Check name="emailWhenReady" defaultChecked={initial.emailWhenReady} label="Email me when a paper finishes while I'm away" />
      <div>
        <Button type="submit" disabled={pending}>
          Save
        </Button>
      </div>
    </form>
  );
}

export function SignOutButton() {
  const router = useRouter();
  return (
    <div>
      <Button
        variant="ghost"
        onClick={async () => {
          await authClient.signOut();
          router.push("/");
          router.refresh();
        }}
      >
        Sign out
      </Button>
    </div>
  );
}
