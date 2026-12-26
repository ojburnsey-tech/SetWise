"use client";

import { ActionForm, useSafeAction } from "@/components/ui/action-form";
import { useState } from "react";
import { keepQuestions } from "@/app/actions/question-bank";
import { Button } from "@/components/ui/button";
import { Field, Input, Notice } from "@/components/ui/field";
import type { Question } from "@/lib/papers/types";
import { partTotal } from "@/lib/papers/types";

export function SaveQuestions({ id, version, questions }: { id: string; version: string; questions: Question[] }) {
  const [state, action, busy] = useSafeAction(keepQuestions.bind(null, id, version), undefined);
  const [selection, select] = useState<number[]>([]);
  const [tags, setTags] = useState("");
  return (
    <ActionForm failed={Boolean(state?.error)} action={action} className="space-y-5">
      <fieldset>
        <legend className="text-xl font-semibold">Save to your question bank</legend>
        <p className="mt-1 mb-3 text-text-3">Keep a private copy with its source and mark scheme. Later edits stay on the original paper.</p>
        {questions.map(q => (
          <label key={q.number} className="flex cursor-pointer items-start gap-3 border-t border-line py-4">
            <input name="question" value={q.number} type="checkbox" aria-label={"Save question " + q.number} checked={selection.includes(q.number)}
              onChange={e => select(e.target.checked ? [...selection, q.number] : selection.filter(n => n !== q.number))}
              className="mt-0.5 size-5 shrink-0 accent-ink" />
            <span className="min-w-0 break-words">
              <span className="mb-1 block font-semibold">Question {q.number} · {partTotal(q)} {partTotal(q) === 1 ? "mark" : "marks"}</span>
              {q.parts.map(p => <span key={p.label} className="block text-text-2">{p.label} {p.text}</span>)}
            </span>
          </label>
        ))}
      </fieldset>
      <Field htmlFor="tags" label="Tags" hint="Optional, separated by commas">
        <Input id="tags" name="tags" placeholder="Revision, next term" maxLength={350} value={tags} onChange={event => setTags(event.target.value)} />
        <p className="text-sm text-text-3">Use up to eight tags. Leave out pupil details. New tags replace any saved for the same question.</p>
      </Field>
      {state?.error && <Notice tone="danger">{state.error}</Notice>}
      <Button type="submit" disabled={!selection.length || busy}>{busy ? "Saving…" : "Save selected questions"}</Button>
    </ActionForm>
  );
}
