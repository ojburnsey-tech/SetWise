"use client";

import { ActionForm, useSafeAction } from "@/components/ui/action-form";
import { useRouter } from "next/navigation";
import { saveSettings } from "@/app/actions/profile";
import { clearPhone } from "@/lib/phone/leave";
import { authClient } from "@/lib/auth-client";
import { SubjectPicker } from "@/components/app/subject-picker";
import { Button } from "@/components/ui/button";
import { Check, Field, Input, Notice } from "@/components/ui/field";
import { Popup } from "@/components/ui/popup";
import type { SubjectOption } from "@/lib/subject-options";

export function SettingsForm({ initial, options }: { options: SubjectOption[]; initial: { title: string; displayName: string; emailWhenReady: boolean; subjects: string[] } }) {
  const [state, action, pending] = useSafeAction(saveSettings, undefined);
  return (
    <ActionForm failed={Boolean(state?.error)} action={action} className="flex flex-col gap-5">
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
      <SubjectPicker name="subjects" legend="Subjects" options={options} initial={initial.subjects} />
      <Check name="emailWhenReady" defaultChecked={initial.emailWhenReady} label="Email me when a paper finishes while I'm away" />
      <div>
        <Button type="submit" disabled={pending}>
          Save
        </Button>
      </div>
    </ActionForm>
  );
}

export function SignOutButton() {
  const router = useRouter();
  return (
    <div>
      <Button
        variant="ghost"
        onClick={async () => {
          await clearPhone();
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
