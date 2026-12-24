"use client";

import Link from "next/link";
import { useActionState, useEffect, useState } from "react";
import { createPaper } from "@/app/actions/papers";
import { SubjectLevel } from "@/components/app/subject-level";
import { Button, ButtonLink } from "@/components/ui/button";
import { Check, Field, Input, Notice, Textarea } from "@/components/ui/field";
import { Popup } from "@/components/ui/popup";
import { Segmented } from "@/components/ui/segmented";
import { unitTitle } from "@/lib/curriculum/levels";
import type { SubjectLite, UnitLite } from "@/lib/curriculum/lite";
import { KIND_CREDITS, KIND_LABEL, type PaperKind } from "@/lib/papers/types";

type Props = {
  requestId: string;
  classes: { id: string; name: string; subjectLevel: string; topics: string[] }[];
  templates: { id: string; name: string }[];
  subjects: SubjectLite[];
  mine: string[];
  initialClass?: string;
  suggestedTopic?: string;
  suggestedUnit?: string;
  defaultSubjectLevel: string;
  welcome: boolean;
  remaining: number;
  defaultTemplate: string;
};

const PRESETS: Record<PaperKind, { marks: number; minutes: number }> = {
  quiz: { marks: 10, minutes: 10 },
  "class-test": { marks: 40, minutes: 30 },
  booklet: { marks: 60, minutes: 60 },
  mock: { marks: 80, minutes: 90 },
};

function fmt(iso: string) {
  const d = new Date(iso);
  return d.toLocaleString("en-GB", { timeZone: "Europe/London", weekday: "long", hour: "numeric", minute: "2-digit" });
}

export function CreateForm(p: Props) {
  const [state, action, pending] = useActionState(createPaper, undefined);
  const [dismissed, setDismissed] = useState<typeof state>();
  const [requestId, setRequestId] = useState(p.requestId);
  useEffect(() => () => setRequestId(crypto.randomUUID()), []);
  const startClass = p.classes.find((c) => c.id === p.initialClass);
  const [classId, setClassId] = useState(startClass?.id ?? "none");
  const cls = p.classes.find((c) => c.id === classId);
  const [sl, setSl] = useState(cls?.subjectLevel ?? p.defaultSubjectLevel);
  const [subjectId, level] = sl.split(":");
  const subject = p.subjects.find((s) => s.id === subjectId);
  const units = subject?.units.filter((u) => u.level === level) ?? [];
  const coveredUnit = cls ? units.find((u) => u.topics.some((t) => cls.topics.includes(t))) : undefined;
  const suggestion = startClass && p.suggestedTopic ? units.find(u => u.code === p.suggestedUnit && u.topics.includes(p.suggestedTopic!)) : undefined;
  const [unitCode, setUnitCode] = useState(suggestion?.code ?? coveredUnit?.code ?? units[0]?.code ?? "");
  const unit = units.find((u) => u.code === unitCode) ?? units[0];
  const [topics, setTopics] = useState<Set<string>>(() => {
    if (suggestion && p.suggestedTopic) return new Set([p.suggestedTopic]);
    const fromClass = cls ? unit?.topics.filter((t) => cls.topics.includes(t)) : [];
    return new Set(fromClass?.length ? fromClass : (unit?.topics.slice(0, 2) ?? []));
  });
  const [kind, setKind] = useState<PaperKind>(p.welcome ? "quiz" : "class-test");
  const preset = kind === "mock" && unit ? { marks: unit.examMarks, minutes: unit.examMinutes } : PRESETS[kind];
  const [marks, setMarks] = useState(preset.marks);
  const [minutes, setMinutes] = useState(preset.minutes);
  const cost = KIND_CREDITS[kind];

  function applyUnit(u: UnitLite | undefined, covered: string[]) {
    setUnitCode(u?.code ?? "");
    const t = u?.topics.filter((x) => covered.includes(x)) ?? [];
    setTopics(new Set(t.length ? t : u?.topics.slice(0, 2)));
    if (kind !== "mock" || !u) return;
    const next = u.mock ? { marks: u.examMarks, minutes: u.examMinutes } : PRESETS["class-test"];
    if (!u.mock) setKind("class-test");
    setMarks(next.marks);
    setMinutes(next.minutes);
  }

  function chooseClass(id: string) {
    setClassId(id);
    const c = p.classes.find((x) => x.id === id);
    if (c) {
      setSl(c.subjectLevel);
      const [s, l] = c.subjectLevel.split(":");
      const us = p.subjects.find((x) => x.id === s)?.units.filter((u) => u.level === l) ?? [];
      applyUnit(us.find((x) => x.topics.some((t) => c.topics.includes(t))) ?? us[0], c.topics);
    }
  }

  function chooseUnit(code: string) {
    applyUnit(units.find((x) => x.code === code), cls?.topics ?? []);
  }

  function chooseKind(k: string) {
    const kk = k as PaperKind;
    setKind(kk);
    const pr = kk === "mock" && unit ? { marks: unit.examMarks, minutes: unit.examMinutes } : PRESETS[kk];
    setMarks(pr.marks);
    setMinutes(pr.minutes);
  }

  function toggle(t: string, on: boolean) {
    const n = new Set(topics);
    if (on) n.add(t);
    else n.delete(t);
    setTopics(n);
  }

  if (state?.limit && state !== dismissed) {
    return (
      <div className="flex flex-col gap-4">
        <h2 className="m-0 text-[24px] font-[680] tracking-[-0.025em]">You've used your allowance for now</h2>
        <p className="m-0 text-text-2">
          This paper needs {state.limit.cost} credit{state.limit.cost === 1 ? "" : "s"} and you have {state.limit.remaining} left. More frees up on {fmt(state.limit.resetsAt)}.
        </p>
        <div className="flex flex-col gap-2">
          {state.limit.remaining >= 1 ? (
            <button type="button" onClick={() => { chooseKind("quiz"); setDismissed(state); }} className="rounded-2xl p-4 text-left shadow-[inset_0_0_0_1px_rgb(21_23_28/0.12)] hover:bg-ink-soft">
              <span className="block font-semibold">Make a shorter quiz now</span>
              <span className="text-sm text-text-2">A 10-mark quiz on the same topics uses 1 credit.</span>
            </button>
          ) : null}
          {state.limit.plan === "free" ? (
            <Link href="/plans" className="rounded-2xl p-4 text-text no-underline shadow-[inset_0_0_0_1px_rgb(21_23_28/0.12)] hover:bg-ink-soft">
              <span className="block font-semibold">Move to Pro for more each week</span>
              <span className="text-sm text-text-2">£7.99 a month. Cancel in two clicks.</span>
            </Link>
          ) : null}
        </div>
        <p className="m-0 text-[13px] text-text-3">Opening, editing and downloading papers never counts towards your allowance.</p>
        <div>
          <ButtonLink href="/dashboard" variant="ghost">
            Not now
          </ButtonLink>
        </div>
      </div>
    );
  }

  const settings = (
    <>
      <section className="grid gap-4 sm:grid-cols-2">
        <Popup
          label="Who it's for"
          name="classId"
          value={classId}
          onChange={chooseClass}
          options={[{ value: "none", label: "No particular class" }, ...(p.classes.length ? (["-"] as const) : []), ...p.classes.map((c) => ({ value: c.id, label: c.name }))]}
        />
        <SubjectLevel
          subjects={p.subjects}
          mine={[...p.mine, ...p.classes.map((c) => c.subjectLevel)]}
          value={sl}
          onChange={(v) => {
            setSl(v);
            if (cls && cls.subjectLevel !== v) setClassId("none");
            const [s, l] = v.split(":");
            applyUnit(p.subjects.find((x) => x.id === s)?.units.find((u) => u.level === l), []);
          }}
        />
      </section>

      <section className="flex flex-col gap-3">
        <Popup label="Unit" name="unit" value={unit?.code ?? ""} onChange={chooseUnit} options={units.map((u) => ({ value: u.code, label: unitTitle(u) }))} />
        <fieldset className="m-0 border-0 p-0">
          <legend className="mb-2 text-sm font-semibold">
            Topics to test {cls ? <span className="font-normal text-text-3">· ticked from what {cls.name} has covered</span> : null}
          </legend>
          <div className="grid gap-2 sm:grid-cols-2">
            {unit?.topics.map((t) => (
              <Check key={t} name="topics" value={t} checked={topics.has(t)} onChange={(e) => toggle(t, e.target.checked)} label={t} />
            ))}
          </div>
        </fieldset>
      </section>

      <section className="flex flex-col gap-3">
        <span className="text-sm font-semibold">What to make</span>
        <Segmented
          label="What to make"
          name="kind"
          value={kind}
          onChange={chooseKind}
          options={[
            { value: "quiz", label: "Quiz" },
            { value: "class-test", label: "Class test" },
            { value: "booklet", label: "Booklet" },
            ...(unit?.mock === false ? [] : [{ value: "mock", label: "Full mock" }]),
          ]}
        />
        {unit?.mock === false ? (
          <p className="m-0 text-sm text-text-2">There's no full mock here, because this unit is assessed by coursework, practical or performance work, or by a paper that relies on recordings or pictures. Quizzes, class tests and booklets still work.</p>
        ) : null}
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Total marks" htmlFor="marks">
            <Input id="marks" name="marks" type="number" min={5} max={160} value={marks} onChange={(e) => setMarks(Number(e.target.value))} />
          </Field>
          <Field label="Time in minutes" htmlFor="minutes">
            <Input id="minutes" name="minutes" type="number" min={5} max={180} value={minutes} onChange={(e) => setMinutes(Number(e.target.value))} />
          </Field>
        </div>
      </section>

      <details className="rounded-2xl p-4 shadow-[inset_0_0_0_1px_rgb(21_23_28/0.1)]">
        <summary className="cursor-pointer font-semibold">More options</summary>
        <div className="mt-4 flex flex-col gap-4">
          <Field label="Title" hint="Optional" htmlFor="title">
            <Input id="title" name="title" placeholder="We'll name it from the topics" />
          </Field>
          <Popup label="Template" name="templateId" defaultValue={p.defaultTemplate} options={p.templates.map((t) => ({ value: t.id, label: t.name }))} />
          <Field label="Context or skill to practise" hint="Optional. Use a topic or setting from your subject, or a word such as harder. Leave out pupil details." htmlFor="focus">
            <Textarea id="focus" name="focus" rows={3} placeholder="For example: include one calculation, and make it harder" />
          </Field>
          <Check name="includeModelAnswers" defaultChecked label="Include model answers in the mark scheme" />
        </div>
      </details>
    </>
  );

  return (
    <form action={action} className="flex flex-col gap-5">
      <input type="hidden" name="requestId" value={requestId} />
      {state?.error ? <Notice tone="danger">{state.error}</Notice> : null}
      {p.welcome ? (
        <>
          <section aria-label="Your paper" aria-live="polite">
            <p className="m-0 text-sm font-semibold text-ink">{KIND_LABEL[kind]} · {marks} marks · {minutes} minutes</p>
            <h2 className="mt-1 text-[22px] leading-tight font-[680]">{subject?.name} {level}</h2>
            <p className="mt-1 text-text-2">{unit && unitTitle(unit)}</p>
            <ul className="mt-3 mb-0 list-disc space-y-1 pl-5 marker:text-ink">
              {Array.from(topics).map(topic => <li key={topic}>{topic}</li>)}
            </ul>
          </section>
          <details>
            <summary className="cursor-pointer py-2 font-semibold text-ink">Change paper settings</summary>
            <div className="mt-3 flex flex-col gap-6">{settings}</div>
          </details>
        </>
      ) : settings}
      {topics.size === 0 ? <Notice>Choose at least one topic{p.welcome ? " in Change paper settings" : ""} to start.</Notice> : null}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5">
        <span className="text-sm text-text-2">
          Uses {cost} credit{cost === 1 ? "" : "s"} · you have {p.remaining} left
        </span>
        <Button type="submit" size="lg" className={p.welcome ? "max-sm:w-full" : undefined} disabled={pending || topics.size === 0}>
          {pending ? "Starting…" : "Write my paper"}
        </Button>
      </div>
    </form>
  );
}
