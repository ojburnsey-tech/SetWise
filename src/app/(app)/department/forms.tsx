"use client";

import { ActionForm, useSafeAction } from "@/components/ui/action-form";
import { createDepartment, inviteTeacher, requestCredits } from "@/app/actions/department";
import { Button } from "@/components/ui/button";
import { Field, Input, Notice, Textarea } from "@/components/ui/field";

export function CreateDepartmentForm() {
  const [state, action, pending] = useSafeAction(createDepartment, undefined);
  return (
    <ActionForm failed={Boolean(state?.error)} action={action} className="flex flex-col gap-4">
      {state?.error ? <Notice tone="danger">{state.error}</Notice> : null}
      <Field label="Department name" htmlFor="name">
        <Input id="name" name="name" placeholder="Business" required />
      </Field>
      <Field label="School" hint="Optional" htmlFor="schoolName">
        <Input id="schoolName" name="schoolName" placeholder="Riverside High School" />
      </Field>
      <div>
        <Button type="submit" size="lg" disabled={pending}>
          {pending ? "Setting up…" : "Set up the department"}
        </Button>
      </div>
      <p className="m-0 text-[13px] text-text-3">You'll be its head. You can invite colleagues next.</p>
    </ActionForm>
  );
}

export function InviteForm() {
  const [state, action, pending] = useSafeAction(inviteTeacher, undefined);
  return (
    <ActionForm failed={Boolean(state?.error)} action={action} className="flex flex-col gap-3">
      {state?.error ? <Notice tone="danger">{state.error}</Notice> : null}
      {state?.ok ? <Notice tone="info">Invites sent. They last 14 days.</Notice> : null}
      <Field label="School emails" hint="Separate with commas" htmlFor="emails">
        <Textarea id="emails" name="emails" rows={3} placeholder="teacher@example.org" />
      </Field>
      <div>
        <Button type="submit" disabled={pending}>
          {pending ? "Sending…" : "Send invites"}
        </Button>
      </div>
    </ActionForm>
  );
}

export function RequestForm() {
  const [state, action, pending] = useSafeAction(requestCredits, undefined);
  if (state?.ok) return <Notice tone="info">Request saved. Your head can review it in Department credits.</Notice>;
  return (
    <ActionForm failed={Boolean(state?.error)} action={action} className="flex flex-col gap-3">
      <Field label="How many more credits?" htmlFor="amount">
        <Input id="amount" name="amount" type="number" min={10} max={500} step={10} defaultValue={50} />
      </Field>
      <Field label="What for?" hint="Optional" htmlFor="reason">
        <Input id="reason" name="reason" placeholder="Year 14 mock papers" />
      </Field>
      <div>
        <Button type="submit" variant="quiet" disabled={pending}>
          Ask for more credits
        </Button>
      </div>
    </ActionForm>
  );
}
