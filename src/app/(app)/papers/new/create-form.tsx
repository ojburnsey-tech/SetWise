"use client";

import { ActionForm, useSafeAction } from "@/components/ui/action-form";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { createPaper } from "@/app/actions/papers";
import { TemplatePicker } from "@/components/papers/template-picker";
import { SubjectLevel } from "@/components/app/subject-level";
import { Button, ButtonLink } from "@/components/ui/button";
import { Check, Field, Input, Notice, Textarea } from "@/components/ui/field";
import { ProNote } from "@/components/app/pro-note";
import { DraftCover } from "./draft-cover";
import { MockSplit, QuestionMix } from "./question-mix";
import { examPace, keepTopics, outlineMarks } from "@/lib/papers/outline";
import { Panel } from "@/components/ui/panel";
import { Popup } from "@/components/ui/popup";
import { Segmented } from "@/components/ui/segmented";
import { unitTitle } from "@/lib/curriculum/levels";
import { readPreference } from "@/lib/studio/preferences";
import { paperChoices, sizeFor, topicsFor, unitsFor, type Options } from "@/lib/studio/paper-choices";
import { countCredits, creditsFor, MARKS_PER_CREDIT, needsPro } from "@/lib/credits-plans";
import { pounds, PRO_PENCE } from "@/lib/legal/offer";
import { mostMarks, QUIZ_MARKS, type PaperKind } from "@/lib/papers/types";

type Props = Options & { requestId: string; mine: string[]; remaining: number; pro: boolean };

function fmt(iso: string) {
  const d = new Date(iso);
  return d.toLocaleString("en-GB", { timeZone: "Europe/London", weekday: "long", hour: "numeric", minute: "2-digit" });
}

export function CreateForm(p: Props) {
  const [state, action, pending] = useSafeAction(createPaper, undefined);
  const [dismissed, setDismissed] = useState<typeof state>();
  const [requestId, setRequestId] = useState(p.requestId);
  useEffect(() => () => setRequestId(crypto.randomUUID()), []);
  const [form, setForm] = useState(() => paperChoices(p));
  const { classId, subjectLevel: sl, unit: unitCode, topics, kind, minutes, title, template, focus, includeModelAnswers, outline, sources } = form;
  const [steps, setSteps] = useState(() => Boolean(p.suggestedSteps) && form.source === "coverage" && form.kind === "class-test");
  const [choosing, setChoosing] = useState(Boolean(form.outline) || steps);
  const own = choosing && kind !== "mock";
  const marks = own && outline ? outlineMarks(outline) : form.marks;
  const cls = p.classes.find(c => c.id === classId);
  const [subjectId, level] = sl.split(":");
  const subject = p.subjects.find(s => s.id === subjectId)?.name ?? "";
  const units = unitsFor(p.subjects, sl);
  const unit = units.find(u => u.code === unitCode);
  const settings = useMemo(() => p.subjects.find(s => s.id === subjectId)?.settings ?? [], [p.subjects, subjectId]);
  const understood = useMemo(() => readPreference(focus, [...settings, ...topics]), [focus, settings, topics]);
  const cost = creditsFor(marks);
  const pace = examPace(marks, unit);
  const chosen = unit?.topics.filter(t => topics.includes(t)) ?? [];
  const size = own && marks > mostMarks(kind) ? `That's ${marks} marks. ${kind === "quiz" ? "A quiz" : "A paper"} can have up to ${mostMarks(kind)}.` : own && outline && marks < 5 ? "A paper needs at least 5 marks." : "";
  const waiting = own && !outline;
  const locked = needsPro(kind) && !p.pro;

  function patch(next: Partial<typeof form>) {
    setForm(previous => ({ ...previous, ...next }));
  }

  function chooseUnit(code: string) {
    setSteps(false);
    const next = units.find(u => u.code === code);
    const nextKind = kind === "mock" && !next?.mock ? "class-test" : kind;
    patch({ outline: undefined, sources: undefined, marks, unit: code, topics: topicsFor(next, cls?.topics), source: "default",
      ...(kind === "mock" ? { kind: nextKind, ...sizeFor(nextKind, next) } : {}) });
  }

  function chooseKind(value: string) {
    const kind = value as PaperKind;
    setSteps(false);
    patch({ kind, outline: undefined, sources: undefined, ...sizeFor(kind, unit) });
  }

  function chooseTopics(next: string[]) {
    const known = unit?.topics.filter(t => next.includes(t)) ?? [];
    patch({ topics: next, ...(outline ? { outline: keepTopics(outline, known) } : {}) });
  }

  function chooseWho(value: string) {
    const mine = value === "own";
    setChoosing(mine);
    setSteps(false);
    if (!mine) patch({ marks });
    else if (outline && outlineMarks(outline) !== form.marks) patch({ outline: undefined, sources: undefined });
  }

  if (state?.limit && state !== dismissed) {
    return (
      <div className="flex flex-col gap-4">
        <h2 className="m-0 text-[24px] font-[680] tracking-[-0.025em]">{state.limit.cost > state.limit.most ? "This paper is bigger than your allowance" : "You've used your allowance for now"}</h2>
        <p className="m-0 text-text-2">
          This paper needs {countCredits(state.limit.cost)} and you have {state.limit.remaining} left. {state.limit.cost > state.limit.most ? `Your plan allows ${state.limit.most} at a time, so choose fewer marks.` : `Your credits refill on ${fmt(state.limit.resetsAt)}.`}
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
              <span className="block font-semibold">Move to a paid plan for more</span>
              <span className="text-sm text-text-2">Pro is {pounds(PRO_PENCE)} a month. Cancel in two clicks.</span>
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

  return (
    <ActionForm failed={Boolean(state?.error)} action={action} className="grid min-w-0 grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(300px,350px)] lg:items-start lg:gap-12 max-lg:[&_:focus]:scroll-mb-48">
      <Panel className="flex min-w-0 flex-col gap-6 max-sm:p-4">
        <input type="hidden" name="requestId" value={requestId} />
        {steps && <Notice tone="info">This homework has three steps: question 1 is easier, question 2 is the usual level and question 3 is harder. Pupils can start wherever suits them. Change anything you like.</Notice>}
        {form.source === "repeat" && (
          <Notice tone="info">Your choices are filled in. Press Write my paper to ask for fresh questions. The original stays as it is.</Notice>
        )}
        <section className="grid gap-4 sm:grid-cols-2">
          <Popup
            label="Who it's for"
            name="classId"
            value={classId}
            onChange={id => { setChoosing(false); setSteps(false); setForm(paperChoices(p, { classId: id, subjectLevel: sl })); }}
            options={[{ value: "none", label: "No particular class" }, ...(p.classes.length ? (["-"] as const) : []), ...p.classes.map((c) => ({ value: c.id, label: c.name }))]}
          />
          <SubjectLevel
            subjects={p.subjects}
            mine={[...p.mine, ...p.classes.map((c) => c.subjectLevel)]}
            value={sl}
            onChange={value => {
              if (value === sl) return;
              setChoosing(false); setSteps(false);
              setForm(paperChoices(p, { classId: "none", subjectLevel: value }));
            }}
          />
        </section>

        <section className="flex flex-col gap-3">
          <Popup label="Unit" name="unit" value={unit?.code ?? ""} onChange={chooseUnit} options={units.map((u) => ({ value: u.code, label: unitTitle(u) }))} />
          <fieldset className="m-0 border-0 p-0">
            <legend className="mb-2 text-sm font-semibold">
              Topics to test
              {form.source === "recent" ? <span className="font-normal text-text-2"> · your last choices for {cls?.name ?? subject}</span> :
                cls && form.source === "default" && unit?.topics.some(t => cls.topics.includes(t)) && <span className="font-normal text-text-2"> · from what {cls.name} has covered</span>}
            </legend>
            <div className="grid gap-2 sm:grid-cols-2">
              {unit?.topics.map((t) => (
                <Check key={t} name="topics" value={t} checked={topics.includes(t)} onChange={e => chooseTopics(e.target.checked ? [...topics,t] : topics.filter(x => x !== t))} label={t} />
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
          {locked ? <ProNote>Revision booklets and full mocks are part of every paid plan. Quizzes and class tests are free.</ProNote> : null}
          {unit?.mock === false ? (
            <p className="m-0 text-sm text-text-2">There's no full mock here, because this unit is assessed by coursework, practical or performance work, or by a paper that relies on recordings or pictures. Quizzes, class tests and booklets still work.</p>
          ) : null}
          {kind === "mock" && unit ? (
            <p className="m-0 rounded-2xl bg-ink-soft px-4 py-3 text-sm">
              <input type="hidden" name="marks" value={unit.examMarks} />
              <input type="hidden" name="minutes" value={unit.examMinutes} />
              <strong>{unit.examMarks} marks in {unit.examMinutes} minutes</strong>, the same as the real {unit.code} exam. For any other length, choose a class test.
            </p>
          ) : <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Total marks" hint={kind === "quiz" ? `up to ${QUIZ_MARKS}, 1 credit for every ${MARKS_PER_CREDIT}` : `1 credit for every ${MARKS_PER_CREDIT}`} htmlFor="marks">
              {own ? <output id="marks" className="flex h-11 items-center px-1 text-[15px] tabular-nums"><input type="hidden" name="marks" value={marks} />{outline ? `${marks}, added up from your questions` : "Adding up…"}</output> :
              <Input id="marks" name="marks" type="number" inputMode="numeric" required min={5} max={mostMarks(kind)} value={marks || ""} onChange={(e) => patch({ marks: Number(e.target.value) })} />}
            </Field>
            <Field label="Time in minutes" hint={pace ? `about ${pace} at exam pace` : undefined} htmlFor="minutes">
              <Input id="minutes" name="minutes" type="number" inputMode="numeric" required min={5} max={180} value={minutes || ""} onChange={(e) => patch({ minutes: Number(e.target.value) })} />
            </Field>
          </div>}
        </section>

        {kind === "mock" && unit ? <MockSplit key={unit.code} ask={{ subject: subjectId, unit: unit.code, kind, marks: unit.examMarks, topics: unit.topics }} /> : unit && (
          <section className="flex flex-col gap-3">
            <span className="text-sm font-semibold">Questions</span>
            <Segmented label="Who chooses the questions" value={own ? "own" : "setwise"} onChange={chooseWho}
              options={[{ value: "setwise", label: "Setwise chooses" }, { value: "own", label: "I'll choose" }]} />
            {!own ? <p className="m-0 text-sm text-text-2">Setwise picks the mark sizes and command words the exam uses. Choose your own to see every question before you spend a credit.</p> :
              !chosen.length ? <p className="m-0 text-sm text-text-2">Choose at least one topic first.</p> : <>
              <QuestionMix ask={{ subject: subjectId, unit: unit.code, kind, marks: form.marks, topics: chosen, steps }} outline={outline} sources={sources} onChange={mix => patch(mix)} />
              {outline && <input type="hidden" name="outline" value={JSON.stringify(outline)} />}
              {sources !== undefined && <input type="hidden" name="sources" value={sources} />}
            </>}
          </section>
        )}

        <TemplatePicker templates={p.templates} subject={subject} kind={kind} preferred={form.preferredTemplate}
          value={template} onChange={template => patch({ template })} />
        <details className="rounded-2xl p-4 shadow-[inset_0_0_0_1px_rgb(21_23_28/0.1)]">
          <summary className="cursor-pointer font-semibold">More options</summary>
          <div className="mt-4 flex flex-col gap-4">
            <Field label="Title" hint="Optional" htmlFor="title">
              <Input id="title" name="title" maxLength={120} value={title} onChange={e => patch({ title: e.target.value })} placeholder="We'll name it from the topics" />
            </Field>
            <Field label="Context or skill to practise" hint="Optional. Use a topic or setting from your subject, or words such as harder or no calculations. Leave out pupil details." htmlFor="focus">
              <Textarea id="focus" name="focus" rows={3} maxLength={400} value={focus} onChange={e => patch({ focus: e.target.value })} placeholder="For example: set it in a bakery, no calculations" aria-describedby="focus-read" />
              <span id="focus-read" role="status" className="mt-1.5 block text-[13px] text-text-2 empty:hidden">
                {!focus.trim() ? null : understood.length ? <>Setwise will read this as: {understood.map((value, i) => <span key={value}>{i ? ", " : ""}<strong className="font-semibold text-text">{value}</strong></span>)}. Anything else is left out.</> : `Setwise didn't recognise this, so it won't change the paper. Try a topic, harder${settings.length ? `, or a setting such as ${settings[0]}` : ""}.`}
              </span>
            </Field>
            <Check name="includeModelAnswers" checked={includeModelAnswers} onChange={e => patch({ includeModelAnswers: e.target.checked })} label="Include model answers in the mark scheme" />
          </div>
        </details>
      </Panel>
      <div className="contents lg:sticky lg:top-20 lg:flex lg:flex-col lg:gap-4">
        <div role="region" aria-label="Your paper so far" className="mx-auto w-full max-w-[340px] lg:w-[clamp(236px,calc((100dvh-317px)/1.414),340px)]">
          <DraftCover subject={level + " " + subject} unit={unit} kind={kind}
            marks={marks} minutes={minutes} topics={unit?.topics.filter(t => topics.includes(t))} title={title} outline={own ? outline : undefined} design={p.templates.find(t => t.id === template)?.name} />
        </div>
        <div className="sticky bottom-21 z-20 flex flex-col gap-2 rounded-[20px] md:bottom-3 max-lg:bg-white max-lg:p-3 max-lg:shadow-lg">
          {state?.error && <Notice tone="danger">{state.error}</Notice>}
          {size && <Notice>{size}</Notice>}
          {state?.pro && !locked && <ProNote>Revision booklets and full mocks are part of every paid plan.</ProNote>}
          <div className="flex items-center justify-between gap-3 lg:flex-col">
            <span className="min-w-0 text-sm leading-snug text-text-2">
              <strong className="block text-text lg:hidden">{marks || "…"} marks · {minutes || "…"} min</strong>
              {topics.length === 0 ? "Choose at least one topic" : <>Uses {countCredits(cost)} · {p.remaining} left</>}
            </span>
            <Button type="submit" size="lg" className="shrink-0 rounded-full! lg:w-full" disabled={pending || locked || waiting || Boolean(size) || topics.length === 0}>
              {pending ? "Starting…" : "Write my paper"}
            </Button>
          </div>
        </div>
      </div>
    </ActionForm>
  );
}
