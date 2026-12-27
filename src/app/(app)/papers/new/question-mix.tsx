"use client";

import { useEffect, useRef, useState } from "react";
import { Popup } from "@/components/ui/popup";
import { LETTERS, nearest, outlineMarks, partsOf, type AskedOutline, type AskedPart, type FixedOutline, type OutlineChoices } from "@/lib/papers/outline";
import type { PaperKind } from "@/lib/papers/types";

type Ask = { subject: string; unit: string; kind: PaperKind; marks: number; topics: string[]; steps?: boolean };
type Choices = Omit<OutlineChoices, "outline">;
type Mix = { outline: AskedOutline; sources?: number };

const LEVELS = [{ value: "", label: "Usual level" }, { value: "easier", label: "Easier" }, { value: "harder", label: "Harder" }];
const UNDO_STEPS = 50;

const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? "" : "s"}`;
const keyOf = ({ subject, unit, kind }: Ask) => [subject, unit, kind].join("|");

function useAnswer<T>(ask: Ask, on: boolean) {
  const key = keyOf(ask);
  const [answer, setAnswer] = useState<{ key: string; data?: T; failed?: boolean }>();
  const [attempt, setAttempt] = useState(0);
  const latest = useRef(ask);
  useEffect(() => { latest.current = ask; });
  useEffect(() => {
    if (!on) return;
    const control = new AbortController();
    const { subject, unit, kind, marks, topics, steps } = latest.current;
    const query = new URLSearchParams({ subject, unit, kind, marks: String(Math.max(5, Math.min(160, Math.round(marks) || 5))) });
    if (steps) query.set("steps", "1");
    for (const topic of topics) query.append("topics", topic);
    fetch(`/api/outline?${query}`, { signal: AbortSignal.any([control.signal, AbortSignal.timeout(15_000)]) })
      .then(async (response) => {
        if (!response.ok) throw new Error("Unavailable");
        const data = await response.json() as T;
        if (!control.signal.aborted) setAnswer({ key, data });
      })
      .catch(() => { if (!control.signal.aborted) setAnswer({ key, failed: true }); });
    return () => control.abort();
  }, [key, on, attempt]);
  const current = answer?.key === key ? answer : undefined;
  return { data: current?.data, failed: Boolean(current?.failed), retry: () => { setAnswer(undefined); setAttempt((n) => n + 1); } };
}

function Trouble({ retry }: { retry: () => void }) {
  return (
    <p role="alert" className="m-0 flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-warn-bg px-4 py-3 text-sm text-warn-ink">
      We couldn&apos;t load the questions. Check your connection.
      <button type="button" onClick={retry} className="sw-press min-h-9 rounded-full bg-white px-4 font-semibold">Try again</button>
    </p>
  );
}

function Waiting() {
  return (
    <div role="status" className="flex flex-col gap-2">
      <span className="sr-only">Setting out the questions</span>
      {[0, 1, 2].map((row) => <span key={row} aria-hidden="true" className="h-16 animate-pulse rounded-2xl bg-ink-soft motion-reduce:animate-none" />)}
    </div>
  );
}

export function MockSplit({ ask }: { ask: Ask }) {
  const [open, setOpen] = useState(false);
  const { data, failed, retry } = useAnswer<FixedOutline>(ask, open);
  return (
    <details className="rounded-2xl p-4 shadow-[inset_0_0_0_1px_rgb(21_23_28/0.1)]" onToggle={(event) => setOpen(event.currentTarget.open)}>
      <summary className="cursor-pointer font-semibold">See how the marks are split</summary>
      <div className="mt-3 flex flex-col gap-3 text-sm">
        {failed ? <Trouble retry={retry} /> : !data ? <Waiting /> : (
          <ol className="m-0 grid list-none gap-1.5 p-0 sm:grid-cols-2">
            {data.fixed.map((parts, i) => (
              <li key={i} className="tabular-nums"><strong className="font-semibold">Question {i + 1}</strong> <span className="text-text-2">{parts.length > 1 ? parts.map((marks, j) => `(${LETTERS[j]}) ${marks}`).join(", ") : plural(parts[0], "mark")}</span></li>
            ))}
          </ol>
        )}
        <p className="m-0 text-text-2">A full mock copies the real exam, so its questions and marks are set. To choose your own, make a class test or booklet.</p>
      </div>
    </details>
  );
}

export function QuestionMix({ ask, outline, sources, onChange }: { ask: Ask; outline?: AskedOutline; sources?: number; onChange: (mix: Mix) => void }) {
  const { data, failed, retry } = useAnswer<OutlineChoices>(ask, true);
  const [past, setPast] = useState<{ key: string; mixes: Mix[] }>({ key: "", mixes: [] });
  const [said, setSaid] = useState("");
  const box = useRef<HTMLDivElement>(null);
  const change = useRef(onChange);
  useEffect(() => { change.current = onChange; });
  useEffect(() => {
    if (data && !outline) change.current({ outline: data.outline });
  }, [data, outline]);

  if (failed && !data) return <Trouble retry={retry} />;
  if (!data || !outline) return <Waiting />;

  const choices: Choices = data;
  const key = keyOf(ask);
  const undoable = past.key === key ? past.mixes : [];
  const used = new Map<string, number>();
  for (const part of partsOf(outline)) used.set(part.topic, (used.get(part.topic) ?? 0) + part.marks);
  const unused = ask.topics.filter((topic) => !used.has(topic));
  const mostSources = Math.min(choices.sources.max, outline.length);

  function apply(next: Mix, message = "") {
    setPast({ key, mixes: [...undoable, { outline: outline!, sources }].slice(-UNDO_STEPS) });
    setSaid(message);
    onChange({ ...next, sources: next.sources === undefined ? undefined : Math.min(next.sources, next.outline.length) });
  }

  function undo() {
    const last = undoable.at(-1);
    if (!last) return;
    setPast({ key, mixes: undoable.slice(0, -1) });
    setSaid("Undone");
    const known = last.outline.map((parts) => parts.map((part) => (ask.topics.includes(part.topic) || !ask.topics.length ? part : { ...part, topic: ask.topics[0] })));
    onChange({ outline: known, sources: last.sources });
  }

  const setPart = (q: number, p: number, next: Partial<AskedPart>) =>
    apply({ outline: outline.map((parts, i) => (i === q ? parts.map((part, j) => (j === p ? { ...part, ...next } : part)) : parts)), sources });

  const marksFor = (command: string) => choices.commands.find((choice) => choice.word === command)?.marks ?? [];

  function setCommand(q: number, p: number, command: string) {
    setPart(q, p, { command, marks: nearest(marksFor(command), outline![q][p].marks) });
  }

  function focusOn(selector: string) {
    requestAnimationFrame(() => (box.current?.querySelector<HTMLElement>(selector) ?? box.current?.querySelector<HTMLElement>("[data-add]"))?.focus());
  }

  function removePart(q: number, p: number) {
    const parts = outline![q].filter((_, j) => j !== p);
    apply({ outline: parts.length ? outline!.map((item, i) => (i === q ? parts : item)) : outline!.filter((_, i) => i !== q), sources }, parts.length ? `Part ${LETTERS[p]} of question ${q + 1} removed` : `Question ${q + 1} removed`);
    focusOn("[data-undo]");
  }

  function fresh(after: AskedPart): AskedPart {
    const next = unused[0] ?? ask.topics[(ask.topics.indexOf(after.topic) + 1) % ask.topics.length] ?? after.topic;
    return { topic: next, command: after.command, marks: after.marks };
  }

  function addPart(q: number) {
    apply({ outline: outline!.map((parts, i) => (i === q ? [...parts, { ...parts.at(-1)!, level: undefined }] : parts)), sources }, `Part added to question ${q + 1}`);
  }

  function addQuestion() {
    apply({ outline: [...outline!, [fresh(outline!.at(-1)![0])]], sources }, `Question ${outline!.length + 1} added`);
  }

  const total = partsOf(outline).length;
  return (
    <div ref={box} className="flex flex-col gap-3">
      <div className="flex min-h-9 items-center justify-between gap-3">
        <p className="m-0 text-sm text-text-2 tabular-nums">{plural(outline.length, "question")}, {plural(total, "part")}, {plural(outlineMarks(outline), "mark")}</p>
        <button type="button" data-undo onClick={undo} disabled={!undoable.length} className="sw-press min-h-9 rounded-full px-3.5 text-sm font-semibold text-ink-hover hover:bg-ink-soft disabled:pointer-events-none disabled:opacity-40">Undo</button>
        <span role="status" className="sr-only">{said}</span>
      </div>
      <ol className="m-0 flex list-none flex-col gap-3 p-0">
        {outline.map((parts, q) => (
          <li key={q} role="group" aria-label={`Question ${q + 1}`} className="rounded-2xl p-3 shadow-[inset_0_0_0_1px_rgb(21_23_28/0.1)] sm:p-3.5">
            <div className="mb-2 flex items-baseline justify-between gap-3 text-sm">
              <strong className="font-semibold">Question {q + 1}</strong>
              <span className="text-text-2 tabular-nums">{plural(outlineMarks([parts]), "mark")}</span>
            </div>
            <div className="flex flex-col gap-5 sm:gap-2">
              {parts.map((part, p) => {
                const name = `question ${q + 1}${parts.length > 1 ? ` part ${LETTERS[p]}` : ""}`;
                return (
                  <div key={p} className="grid grid-cols-[1.5rem_minmax(0,1fr)_5rem_2.25rem] items-center gap-2 sm:grid-cols-[1.5rem_8.5rem_minmax(0,1fr)_4.75rem_8.25rem_2.25rem]">
                    <span className="text-sm text-text-2">{parts.length > 1 ? `(${LETTERS[p]})` : ""}</span>
                    <Popup hideLabel label={`Command word for ${name}`} value={part.command} onChange={(value) => setCommand(q, p, value)}
                      options={choices.commands.map(({ word }) => ({ value: word, label: word }))} />
                    <Popup hideLabel label={`Marks for ${name}`} value={String(part.marks)} onChange={(value) => setPart(q, p, { marks: Number(value) })} className="sm:order-1"
                      options={marksFor(part.command).map((marks) => ({ value: String(marks), label: String(marks) }))} />
                    <button type="button" aria-label={`Remove ${name}`} disabled={total === 1} onClick={() => removePart(q, p)}
                      className="sw-press grid size-9 place-items-center rounded-full text-text-2 hover:bg-ink-soft hover:text-text disabled:pointer-events-none disabled:opacity-30 sm:order-3">
                      <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M3 3l8 8M11 3l-8 8" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" /></svg>
                    </button>
                    <Popup hideLabel label={`Topic for ${name}`} value={part.topic} onChange={(topic) => setPart(q, p, { topic })} className="col-span-3 col-start-2 sm:col-span-1 sm:col-start-auto"
                      options={ask.topics.map((topic) => ({ value: topic, label: topic }))} />
                    <Popup hideLabel label={`Difficulty of ${name}`} value={part.level ?? ""} onChange={(level) => setPart(q, p, { level: level ? level as AskedPart["level"] : undefined })} className="col-span-3 col-start-2 sm:order-2 sm:col-span-1 sm:col-start-auto"
                      options={LEVELS} />
                  </div>
                );
              })}
            </div>
            {parts.length < choices.most.parts && (
              <button type="button" onClick={() => addPart(q)} aria-label={`Add a part to question ${q + 1}`} className="sw-press mt-2 min-h-9 rounded-full px-3 text-sm font-semibold text-ink-hover hover:bg-ink-soft sm:ml-6">Add a part</button>
            )}
          </li>
        ))}
      </ol>
      {outline.length < choices.most.questions && (
        <button type="button" data-add onClick={addQuestion} className="sw-press min-h-11 rounded-2xl bg-ink-soft text-sm font-semibold text-ink-hover">Add a question</button>
      )}
      {mostSources > choices.sources.min && (
        <Popup label={ask.subject === "ccea-business" ? "Case studies" : "Sources to read"} value={sources === undefined ? "" : String(sources)} onChange={(value) => apply({ outline, sources: value === "" ? undefined : Number(value) })}
          options={[{ value: "", label: "Let Setwise decide" }, ...Array.from({ length: mostSources - choices.sources.min + 1 }, (_, i) => choices.sources.min + i).map((count) => ({ value: String(count), label: count ? String(count) : "None" }))]} />
      )}
      <p className="m-0 text-[13px] leading-relaxed text-text-2 tabular-nums">
        {[...used].map(([topic, marks]) => `${topic}: ${marks}`).join(" · ")}
        {unused.length > 0 && <strong className="block font-semibold text-warn-ink">Not in any question yet: {unused.join(", ")}</strong>}
      </p>
    </div>
  );
}
