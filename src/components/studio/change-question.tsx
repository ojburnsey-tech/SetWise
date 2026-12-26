"use client";

import { ActionForm, useSafeAction } from "@/components/ui/action-form";
import Link from "next/link";
import { useState } from "react";
import { submitChange } from "@/app/actions/change-question";
import { Button } from "@/components/ui/button";
import { Field, inputClass, Notice } from "@/components/ui/field";
import { Panel } from "@/components/ui/panel";
import { partTotal, type Question } from "@/lib/papers/types";
import type { BankItem } from "@/lib/studio/types";

const ways = [
  ["bank", "A saved question", "Bring its source and mark scheme. No credits needed."],
  ["rewrite", "Different topic or marks", "Replace the whole question with one new task from this unit."],
  ["easier", "Easier", "Keep the marks and give pupils a clearer starting point."],
  ["harder", "Harder", "Keep the marks and ask pupils to work more out for themselves."],
];

type Props = {
  id: string; start?: number; version: string; token: string; total: number; bank: BankItem[]; questions: Question[];
  topics: string[]; tariffs: { marks: number; command: string }[];
};

export function ChangeQuestion({ id, start = 0, version, token, total, bank, questions, topics, tariffs }: Props) {
  const [state, action, busy] = useSafeAction(submitChange.bind(null, id, version), undefined);
  const [index, select] = useState(start);
  const [way, change] = useState(bank.length ? "bank" : "rewrite");
  const [chosen, setChosen] = useState("");
  const [marks, setMarks] = useState(0);
  const [topic, setTopic] = useState("");
  const q = questions[index];
  const old = partTotal(q);
  const saved = bank.find(item => item.id === chosen);
  const size = marks || tariffs.find(t => t.marks === old)?.marks || tariffs[0]?.marks;
  const replacement = way === "bank" ? saved?.marks : way === "rewrite" ? size : old;
  const proposed = total - old + (replacement ?? old);
  return (
    <Panel>
      <ActionForm failed={Boolean(state?.error)} action={action} className="space-y-5">
        <input type="hidden" name="token" value={token} />
        <Field htmlFor="target" label="Which question?">
          <select id="target" name="number" className={inputClass} value={q.number}
            onChange={e => { select(e.target.selectedIndex); setTopic(""); setMarks(0); }}>
            {questions.map(item => <option key={item.number} value={item.number}>Question {item.number} · {partTotal(item)} {partTotal(item) === 1 ? "mark" : "marks"} · {item.topic}</option>)}
          </select>
        </Field>
        <div className="space-y-1 break-words text-text-2">{q.parts.map(p => <p key={p.label}>{p.label} {p.text} [{p.marks}]</p>)}</div>
        <fieldset className="space-y-1">
          <legend className="mb-2 text-base font-semibold">Choose a replacement</legend>
          {ways.map(([key,label,note]) => (
            <label key={key} className={"flex cursor-pointer items-start gap-3 rounded-xl p-3 " + (key === way ? "bg-ink-soft" : "hover:bg-ink-soft")}>
              <input type="radio" name="way" value={key} aria-label={label} checked={key === way} onChange={() => change(key)} className="mt-0.5 size-5 shrink-0 accent-ink" />
              <span><strong className="font-semibold">{label}</strong><span className="block text-sm text-text-2">{note}</span></span>
            </label>
          ))}
        </fieldset>
        {way === "bank" && (bank.length ? (
          <Field label="Question from this unit" htmlFor="saved">
            <select id="saved" name="saved" required value={chosen} onChange={e => setChosen(e.target.value)} className={inputClass}>
              <option value="">Choose a saved question</option>
              {bank.map(item => <option key={item.id} value={item.id}>{item.marks} marks · {item.texts.join(" ")}</option>)}
            </select>
            {saved && <p className="mt-1 break-words text-text-2">{saved.texts.join(" ")}</p>}
          </Field>
        ) : <p>No saved questions from this unit yet. <Link href={"/papers/" + id + "/tools"}>Save a question</Link></p>)}
        {way === "rewrite" && (
          <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_13rem]">
            <Field htmlFor="topic" label="Topic">
              <select id="topic" name="topic" value={topic || q.parts[0].topic || q.topic} className={inputClass} onChange={e => setTopic(e.target.value)}>
                {topics.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </Field>
            <Field htmlFor="marks" label="Marks and task">
              <select id="marks" name="marks" value={size} className={inputClass} onChange={e => setMarks(Number(e.target.value))}>
                {tariffs.map(t => <option key={t.marks} value={t.marks}>{t.marks} · {t.command}</option>)}
              </select>
            </Field>
          </div>
        )}
        <div className="border-t border-line pt-4">
          <p role="status" className="text-lg font-semibold tabular-nums">Paper total · {proposed} marks</p>
          <p className="mt-1 text-sm text-text-3">{proposed !== total ? "Previously " + total + " marks. " : ""}Only question {q.number} and its marking guidance will change. You can go back in version history.</p>
        </div>
        {proposed > 120 && <Notice>Choose a smaller question to stay within 120 marks.</Notice>}
        {state?.error && <Notice tone="danger">{state.error}</Notice>}
        <Button type="submit" disabled={busy || !replacement || proposed > 120}>
          {busy ? "Replacing…" : way === "bank" ? "Swap question" : "Replace question · 1 credit"}
        </Button>
      </ActionForm>
    </Panel>
  );
}
