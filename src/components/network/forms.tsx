"use client";

import { ActionForm, useSafeAction } from "@/components/ui/action-form";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import {
  appealDecision, askTeacher, answerTeacher, dismissItem, dropLinks, keepCopy, leaveTeacher, newLink, removeList, reportTeacher, saveTeacher,
  sendToTeachers, setBlock, setOutsideSharing, settleAppeal, settleReport, storeList, takeBack, useLink as acceptLink,
} from "@/app/actions/network";
import { SubjectPicker } from "@/components/app/subject-picker";
import { Button } from "@/components/ui/button";
import { Check, Field, Input, inputClass, Notice, Textarea } from "@/components/ui/field";
import { AREAS, LIMITS, REASONS, ROLES, type NetworkState } from "@/lib/network/types";
import type { SubjectOption } from "@/lib/subject-options";

type Action = (state: NetworkState, form: FormData) => Promise<NetworkState>;

function Result({ state }: { state: NetworkState }) {
  if (state?.error) return <Notice tone="danger">{state.error}</Notice>;
  return state?.message ? <Notice tone="info">{state.message}</Notice> : null;
}

const quick = {
  ask: (id: string): Action => askTeacher.bind(null, id),
  accept: (id: string): Action => answerTeacher.bind(null, id, true),
  decline: (id: string): Action => answerTeacher.bind(null, id, false),
  leave: (id: string): Action => leaveTeacher.bind(null, id),
  block: (id: string): Action => setBlock.bind(null, id, true),
  unblock: (id: string): Action => setBlock.bind(null, id, false),
  removeList: (id: string): Action => removeList.bind(null, id),
  dropLinks: (): Action => dropLinks,
  keep: (id: string): Action => keepCopy.bind(null, id),
  dismiss: (id: string): Action => dismissItem.bind(null, id),
  takeBack: (id: string): Action => takeBack.bind(null, id),
  connect: (id: string): Action => acceptLink.bind(null, id),
};

export function Quick({ kind, id = "", label, about, variant = "outline", size = "sm", confirm }: {
  kind: keyof typeof quick; id?: string; label: string; about?: string; variant?: "solid" | "outline" | "danger" | "ghost" | "quiet"; size?: "sm" | "md" | "lg"; confirm?: string;
}) {
  const [state, action, busy] = useSafeAction(quick[kind](id), undefined);
  const [sure, setSure] = useState(false);
  const name = about ? `${label} ${about}` : undefined;
  if (confirm && !sure) return <Button variant={variant} size={size} aria-label={name} onClick={() => setSure(true)}>{label}</Button>;
  return (
    <ActionForm failed={Boolean(state?.error)} action={action} className="flex max-w-md flex-col gap-2">
      {confirm ? <p role="status" className="m-0 text-sm text-text-2">{confirm}</p> : null}
      <Result state={state} />
      <div className="flex flex-wrap gap-2">
        <Button type="submit" variant={variant} size={size} disabled={busy} aria-label={name}>{busy ? "Working…" : label}</Button>
        {confirm ? <Button variant="ghost" size={size} onClick={() => setSure(false)}>Keep as it is</Button> : null}
      </div>
    </ActionForm>
  );
}

type Details = { name: string; school: string | null; role: string | null; area: string | null; subjects: string[]; listed: boolean; emails: boolean };

export function ProfileForm({ initial, options, next, isNew }: { initial: Details; options: SubjectOption[]; next: string; isNew: boolean }) {
  const [state, action, busy] = useSafeAction(saveTeacher.bind(null, next), undefined);
  const [listed, setListed] = useState(initial.listed);
  return (
    <ActionForm failed={Boolean(state?.error)} action={action} className="flex flex-col gap-5">
      <Result state={state} />
      <Field label="Your name" hint="Teachers you connect with see this" htmlFor="teacher-name">
        <Input id="teacher-name" name="name" defaultValue={initial.name} autoComplete="name" minLength={2} maxLength={60} required />
      </Field>
      <Check name="listed" checked={listed} onChange={(e) => setListed(e.target.checked)} label={<><strong className="font-semibold">Show my profile to other teachers</strong><span className="block text-sm text-text-3">Only signed-in teachers who show their own profile can find you. It never appears on Google. You can turn it off at any time.</span></>} />
      <p className="m-0 text-sm text-text-2">{listed ? "Teachers can find you by the details below. Leave out anything you don't want to show." : "These details stay private while your profile is off."}</p>
      <SubjectPicker name="subjects" legend="Subjects" options={options} initial={initial.subjects} />
      <Field label="School" hint="Optional" htmlFor="teacher-school">
        <Input id="teacher-school" name="school" defaultValue={initial.school ?? ""} maxLength={80} />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Role" hint="Optional" htmlFor="teacher-role">
          <select id="teacher-role" name="role" className={inputClass} defaultValue={initial.role ?? ""}>
            <option value="">Not shown</option>
            {ROLES.map((role) => <option key={role}>{role}</option>)}
          </select>
        </Field>
        <Field label="Area" hint="Optional" htmlFor="teacher-area">
          <select id="teacher-area" name="area" className={inputClass} defaultValue={initial.area ?? ""}>
            <option value="">Not shown</option>
            {AREAS.map((area) => <option key={area}>{area}</option>)}
          </select>
        </Field>
      </div>
      <Check name="emails" defaultChecked={initial.emails} label="Email me when a teacher asks to connect or sends me something" />
      {isNew ? <Check name="confirmed" required label={<>I&apos;m 18 or over, I work or train in education, and I&apos;ll follow the <Link href="/safety" target="_blank">sharing rules</Link></>} /> : null}
      <div><Button type="submit" size="lg" disabled={busy}>{busy ? "Saving…" : "Save"}</Button></div>
    </ActionForm>
  );
}

export function LinkMaker() {
  const [state, action, busy] = useSafeAction(newLink, undefined);
  const [copied, setCopied] = useState("");
  return (
    <ActionForm failed={Boolean(state?.error)} action={action} className="flex flex-col gap-3">
      {state?.error ? <Notice tone="danger">{state.error}</Notice> : null}
      {state?.link ? (
        <Field label="Your link" hint="Copy it now, as we can't show it again" htmlFor="connect-link">
          <div className="flex gap-2">
            <Input id="connect-link" readOnly value={state.link} onFocus={(e) => e.currentTarget.select()} />
            <Button onClick={() => navigator.clipboard.writeText(state.link!).then(() => setCopied(state.link!), () => setCopied(""))}>{copied === state.link ? "Copied" : "Copy"}</Button>
          </div>
        </Field>
      ) : null}
      <div><Button type="submit" variant={state?.link ? "outline" : "solid"} disabled={busy}>{busy ? "Making…" : state?.link ? "Make another link" : "Make a link"}</Button></div>
    </ActionForm>
  );
}

type Person = { id: string; name: string };

export function ListForm({ people, list }: { people: Person[]; list?: { id: string; name: string; members: string[] } }) {
  const [state, action, busy] = useSafeAction(storeList.bind(null, list?.id ?? null), undefined);
  const key = list?.id ?? "new";
  return (
    <ActionForm failed={Boolean(state?.error)} action={action} className="flex flex-col gap-3">
      <Result state={state} />
      <Field label="List name" htmlFor={"list-" + key}>
        <Input id={"list-" + key} name="name" defaultValue={list?.name ?? ""} placeholder="NI Business teachers" minLength={2} maxLength={60} required />
      </Field>
      <fieldset className="m-0 flex max-h-64 flex-col gap-2 overflow-y-auto border-0 p-0">
        <legend className="mb-2 text-sm font-semibold">Teachers</legend>
        {people.map((p) => <Check key={p.id} name="member" value={p.id} defaultChecked={list?.members.includes(p.id)} label={p.name} />)}
      </fieldset>
      <div><Button type="submit" variant="outline" disabled={busy}>{busy ? "Saving…" : list ? "Save list" : "Create list"}</Button></div>
    </ActionForm>
  );
}

export function SendForm({ kind, id, version, token, people, lists, hasAnswers, paperView, schemeView }: {
  kind: "paper" | "question"; id: string; version: string; token: string; people: Person[]; lists: { id: string; name: string; members: string[] }[]; hasAnswers: boolean; paperView: ReactNode; schemeView: ReactNode;
}) {
  const [state, action, busy] = useSafeAction(sendToTeachers.bind(null, kind, id, version), undefined);
  const [chosen, setChosen] = useState<string[]>([]);
  const [answers, setAnswers] = useState(false);
  const included = kind === "question" || (answers && hasAnswers);
  const add = (ids: string[]) => setChosen((now) => [...new Set([...now, ...ids])]);
  return (
    <ActionForm failed={Boolean(state?.error)} action={action} className="grid items-start gap-5 lg:grid-cols-[22rem_minmax(0,1fr)]">
      <input type="hidden" name="token" value={token} />
      <div data-glass className="flex flex-col gap-4 rounded-[24px] p-6">
        <Result state={state} />
        {lists.some((l) => l.members.length) ? (
          <div role="group" aria-label="Add everyone on a list" className="flex flex-wrap gap-2">
            {lists.filter((l) => l.members.length).map((l) => <Button key={l.id} variant="quiet" size="sm" onClick={() => add(l.members)}>Add {l.name}</Button>)}
          </div>
        ) : null}
        <fieldset className="m-0 flex max-h-80 flex-col gap-2.5 overflow-y-auto border-0 p-0">
          <legend className="mb-2 text-sm font-semibold">Send to</legend>
          {people.map((p) => (
            <Check key={p.id} name="recipient" value={p.id} checked={chosen.includes(p.id)} label={p.name}
              onChange={(e) => (e.target.checked ? add([p.id]) : setChosen((now) => now.filter((x) => x !== p.id)))} />
          ))}
        </fieldset>
        {chosen.length > LIMITS.recipients ? <Notice>Choose up to {LIMITS.recipients} teachers at a time.</Notice> : null}
        {kind === "paper" ? (
          hasAnswers ? <Check name="answers" checked={answers} onChange={(e) => setAnswers(e.target.checked)} label="Include the mark scheme and any model answers" /> : <p className="m-0 text-sm text-text-2">This paper has no mark scheme to include.</p>
        ) : <p className="m-0 text-sm text-text-2">A saved question always includes its mark scheme.</p>}
        <ul className="m-0 flex list-disc flex-col gap-1 pl-5 text-sm text-text-2">
          <li>Each teacher gets their own copy. Changes they make don&apos;t affect yours.</li>
          <li>Your class name, notes, tags and school crest aren&apos;t sent.</li>
          <li>Once someone saves a copy, you can&apos;t take it back.</li>
        </ul>
        <Button type="submit" size="lg" disabled={busy || !chosen.length || chosen.length > LIMITS.recipients}>{busy ? "Sending…" : chosen.length > 1 ? `Send to ${chosen.length} teachers` : "Send"}</Button>
      </div>
      <section aria-label="What they'll get" className="flex min-w-0 flex-col gap-4">
        <h2 className="m-0 px-1 text-[19px] font-[650]">What they&apos;ll get</h2>
        <p className="m-0 px-1 text-text-2">Read it through first, and check that it has no pupil details. The mark scheme is {included ? "included" : "not included"}.</p>
        {paperView}
        {included ? schemeView : null}
      </section>
    </ActionForm>
  );
}

export function ReportForm({ kind, id, name }: { kind: "profile" | "item"; id: string; name: string }) {
  const [state, action, busy] = useSafeAction(reportTeacher.bind(null, kind, id), undefined);
  return (
    <ActionForm failed={Boolean(state?.error)} action={action} className="flex flex-col gap-5">
      <Result state={state} />
      <Field label="What's wrong?" htmlFor="report-reason">
        <select id="report-reason" name="reason" className={inputClass} required defaultValue="">
          <option value="" disabled>Choose one</option>
          {REASONS.map((reason) => <option key={reason}>{reason}</option>)}
        </select>
      </Field>
      <Field label="Anything else we should know" hint="Optional" htmlFor="report-details">
        <Textarea id="report-details" name="details" rows={4} maxLength={1000} />
      </Field>
      <Check name="block" defaultChecked label={`Block ${name} too`} />
      <div><Button type="submit" variant="danger" size="lg" disabled={busy}>{busy ? "Sending…" : "Send report"}</Button></div>
    </ActionForm>
  );
}

export function AppealForm({ id }: { id: string }) {
  const [state, action, busy] = useSafeAction(appealDecision.bind(null, id), undefined);
  if (state?.message) return <Result state={state} />;
  return (
    <ActionForm failed={Boolean(state?.error)} action={action} className="flex flex-col gap-3">
      <Result state={state} />
      <Field label="Why do you think this is wrong?" hint="You can appeal once" htmlFor={"appeal-" + id}>
        <Textarea id={"appeal-" + id} name="appeal" rows={4} minLength={10} maxLength={1000} required />
      </Field>
      <div><Button type="submit" variant="outline" disabled={busy}>{busy ? "Sending…" : "Send appeal"}</Button></div>
    </ActionForm>
  );
}

export function DecisionForm({ id, hasItem, hasTeacher }: { id: string; hasItem: boolean; hasTeacher: boolean }) {
  const [state, action, busy] = useSafeAction(settleReport.bind(null, id), undefined);
  return (
    <ActionForm failed={Boolean(state?.error)} action={action} className="flex flex-col gap-3">
      <Result state={state} />
      {hasItem ? <Check name="remove" label="Remove the shared item, including copies teachers have saved" /> : null}
      {hasTeacher ? <Check name="pause" label="Pause this teacher's profile and sharing" /> : null}
      <Field label="Reason" hint="If you uphold the report, the teacher sees this" htmlFor={"note-" + id}>
        <Textarea id={"note-" + id} name="note" rows={3} minLength={10} maxLength={1000} required />
      </Field>
      <div className="flex flex-wrap gap-2">
        <Button type="submit" name="action" value="uphold" variant="danger" disabled={busy}>Uphold and act</Button>
        <Button type="submit" name="action" value="dismiss" variant="outline" disabled={busy}>No action needed</Button>
      </div>
    </ActionForm>
  );
}

export function AppealDecisionForm({ id }: { id: string }) {
  const [state, action, busy] = useSafeAction(settleAppeal.bind(null, id), undefined);
  return (
    <ActionForm failed={Boolean(state?.error)} action={action} className="flex flex-col gap-3">
      <Result state={state} />
      <Field label="Reason" hint="The teacher sees this" htmlFor={"appeal-note-" + id}>
        <Textarea id={"appeal-note-" + id} name="note" rows={3} minLength={10} maxLength={1000} required />
      </Field>
      <div className="flex flex-wrap gap-2">
        <Button type="submit" name="action" value="accept" disabled={busy}>Undo the decision</Button>
        <Button type="submit" name="action" value="reject" variant="outline" disabled={busy}>Keep the decision</Button>
      </div>
    </ActionForm>
  );
}

export function OutsideForm({ on }: { on: boolean }) {
  const [state, action, busy] = useSafeAction(setOutsideSharing, undefined);
  return (
    <ActionForm failed={Boolean(state?.error)} action={action} className="flex flex-col gap-3">
      <Result state={state} />
      <Check name="outside" defaultChecked={on} label={<>Teachers can share with other schools<span className="block text-sm text-text-3">Turning this off also hides things they&apos;ve sent that nobody has saved yet.</span></>} />
      <div><Button type="submit" variant="outline" size="sm" disabled={busy}>{busy ? "Saving…" : "Save"}</Button></div>
    </ActionForm>
  );
}
