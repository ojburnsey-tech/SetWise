"use client";

import { ActionForm, useSafeAction } from "@/components/ui/action-form";
import Link from "next/link";
import { useState } from "react";
import { deleteQuestion, makeFromBank, retagQuestion } from "@/app/actions/question-bank";
import { Button } from "@/components/ui/button";
import { Field, Input, inputClass, Notice } from "@/components/ui/field";
import { Panel } from "@/components/ui/panel";
import { searchBank, type BankItem, type StudioState } from "@/lib/studio/types";

type Class = { id: string; name: string; subject: string; level: string };

function Tags({ item }: { item: BankItem }) {
  const [state, action, busy] = useSafeAction(retagQuestion.bind(null, item.id), undefined);
  const [tags, setTags] = useState(item.tags.join(", "));
  return (
    <details className="ml-8">
      <summary className="w-fit cursor-pointer py-2 text-sm font-semibold text-ink">{item.tags.length ? "Edit tags" : "Add tags"}</summary>
      <ActionForm failed={Boolean(state?.error)} action={action} className="space-y-2 pb-2">
        <Field label="Tags" htmlFor={"tags-" + item.id} hint="Separate with commas">
          <Input name="tags" id={"tags-" + item.id} value={tags} maxLength={350} onChange={e => setTags(e.target.value)} />
          <span className="text-sm text-text-3">Leave out pupil details.</span>
        </Field>
        <Button type="submit" variant="outline" disabled={busy}>Save tags</Button>
        {state?.error && <Notice tone="danger">{state.error}</Notice>}
        {state?.message && <p role="status">{state.message}</p>}
      </ActionForm>
    </details>
  );
}

function Delete({ item, onDeleted }: { item: BankItem; onDeleted: () => void }) {
  const [state, action, busy] = useSafeAction(async (previous: StudioState, form: FormData) => {
    const result = await deleteQuestion(item.id, previous, form);
    if (!result?.error) onDeleted();
    return result;
  }, undefined);
  return (
    <details className="ml-8">
      <summary className="w-fit cursor-pointer py-2 text-sm font-semibold text-ink">Delete</summary>
      <ActionForm failed={Boolean(state?.error)} action={action} className="space-y-2 pb-2">
        <p className="text-sm text-text-2">This removes it from your bank for good. Papers that already use it keep their copy.</p>
        <Button type="submit" variant="danger" disabled={busy}>{busy ? "Deleting…" : "Delete question"}</Button>
        {state?.error && <Notice tone="danger">{state.error}</Notice>}
      </ActionForm>
    </details>
  );
}

export function QuestionBank({ rows, classes, token, find = "", share = false }: { find?: string; rows: BankItem[]; classes: Class[]; token: string; share?: boolean }) {
  const [state, action, busy] = useSafeAction(makeFromBank, undefined);
  const [query, setQuery] = useState(find);
  const [ids, setIds] = useState<string[]>([]);
  const [title, setTitle] = useState("Revision test");
  const [minutes, setMinutes] = useState("20");
  const [classId, setClassId] = useState("");
  const selected = ids.map(id => rows.find(r => r.id === id)).filter((r): r is BankItem => Boolean(r));
  const first = selected[0];
  const marks = selected.reduce((n, r) => n + r.marks, 0);
  const filtered = searchBank(rows, query);
  const compatible = classes.filter(c => first?.subject === c.subject && first.level === c.level);
  const remove = (id: string) => {
    setIds(ids.filter(value => value !== id));
    if (ids.length === 1) setClassId("");
  };
  const earlier = (i: number) => {
    const reordered = [...ids];
    [reordered[i-1], reordered[i]] = [ids[i], ids[i-1]];
    setIds(reordered);
  };
  return (
    <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_22rem]">
      <Panel className="min-w-0">
        <Field label="Search saved questions" htmlFor="bank-search">
          <Input id="bank-search" type="search" placeholder="Topic, wording, unit or tag" value={query} maxLength={120} onChange={e => setQuery(e.target.value)} />
        </Field>
        <div className="mt-3 mb-4 flex flex-wrap justify-between gap-2 text-sm text-text-3">
          <p role="status">{filtered.length} of {rows.length} shown</p>
          <a href="#build" className="font-semibold underline underline-offset-4">View selection ({selected.length})</a>
        </div>
        {!filtered.length && <div className="space-y-3"><p>No matches. Try a shorter search.</p><Button variant="outline" onClick={() => setQuery("")}>Clear search</Button></div>}
        <ul>
          {filtered.map(row => {
            const checked = ids.includes(row.id);
            const unavailable = !checked && Boolean(first) && (row.unit !== first.unit || row.subject !== first.subject || ids.length >= 20);
            return (
              <li key={row.id} className="border-t border-line pt-4 pb-2 break-words">
                <label className="flex cursor-pointer items-start gap-3">
                  <input type="checkbox" className="mt-0.5 size-5 shrink-0 accent-ink" disabled={unavailable} checked={checked}
                    onChange={() => checked ? remove(row.id) : setIds([...ids, row.id])} />
                  <span className="min-w-0">
                    <span className="mb-1 block font-semibold">{row.topics.join(" · ")} · {row.marks} marks</span>
                    <span className="mb-2 block text-sm text-text-3">{[row.unit, row.context].filter(Boolean).join(" · ")}</span>
                    {row.texts.map((line,i) => <span key={i} className="block">{line}</span>)}
                    {row.tags.length > 0 && <span className="mt-2 block text-sm font-medium text-ink">{row.tags.join(" · ")}</span>}
                    {unavailable && <span className="mt-1 block text-sm text-text-3">Clear your selection to use this question.</span>}
                  </span>
                </label>
                {share && !row.received && <Link href={"/teachers/send/question/" + row.id} className="ml-8 inline-block py-2 text-sm font-semibold">Send to a teacher</Link>}
                <Tags item={row} />
                <Delete item={row} onDeleted={() => remove(row.id)} />
              </li>
            );
          })}
        </ul>
      </Panel>
      <Panel as="aside" className="min-w-0 scroll-mt-24" id="build" tabIndex={-1}>
        <h2 className="text-xl font-semibold">Build a paper</h2>
        <p className="mt-1 text-text-3">Choose up to 20 questions from one unit. The total can be up to 120 marks.</p>
        <p aria-live="polite" className="my-4 font-semibold text-ink tabular-nums">{selected.length} selected · {marks} marks</p>
        {first && (
          <ActionForm className="space-y-4" failed={Boolean(state?.error)} action={action}>
            <input type="hidden" name="token" value={token} />
            <ol>
              {selected.map((row,i) => (
                <li key={row.id} className="border-t border-line pt-3 pb-1">
                  <input type="hidden" name="item" value={row.id} />
                  <p className="font-semibold">{i+1}. {row.topics[0]} · {row.marks} marks</p>
                  <p className="line-clamp-2 text-sm break-words text-text-2">{row.texts[0]}</p>
                  <div className="-ml-3 flex flex-wrap">
                    {i > 0 && <Button variant="ghost" aria-label={"Move question " + (i+1) + " up"} onClick={() => earlier(i)}>Move up</Button>}
                    <Button variant="ghost" aria-label={"Remove question " + (i+1)} onClick={() => remove(row.id)}>Remove</Button>
                  </div>
                </li>
              ))}
            </ol>
            <Field htmlFor="bank-title" label="Paper title">
              <Input required name="title" id="bank-title" maxLength={120} value={title} onChange={e => setTitle(e.target.value)} />
            </Field>
            <Field htmlFor="bank-time" label="Minutes">
              <Input required name="minutes" id="bank-time" type="number" min={5} max={180} value={minutes} onChange={e => setMinutes(e.target.value)} />
            </Field>
            {compatible.length > 0 && <Field htmlFor="bank-class" label="Class">
              <select name="classId" id="bank-class" className={inputClass} value={classId} onChange={e => setClassId(e.target.value)}>
                <option value="">No class</option>
                {compatible.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </Field>}
            {marks > 120 && <Notice>Remove at least {marks-120} marks to continue.</Notice>}
            {state?.error && <Notice tone="danger">{state.error}</Notice>}
            <Button type="submit" className="w-full" disabled={busy || marks > 120 || !title.trim()}>{busy ? "Building…" : "Build paper"}</Button>
            <p className="text-sm text-text-3">Uses your saved questions and marking guidance. No new writing or credits needed.</p>
          </ActionForm>
        )}
      </Panel>
    </div>
  );
}
