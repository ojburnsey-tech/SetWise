"use client";

import Image from "next/image";
import Link from "next/link";
import { useActionState, useEffect, useRef, useState, type ReactNode } from "react";
import { createPaper } from "@/app/actions/papers";
import { SubjectLevel } from "@/components/app/subject-level";
import { Button } from "@/components/ui/button";
import { Check, Notice } from "@/components/ui/field";
import { Panel } from "@/components/ui/panel";
import { Popup } from "@/components/ui/popup";
import { unitTitle } from "@/lib/curriculum/levels";
import type { SubjectLite, UnitLite } from "@/lib/curriculum/lite";
import { KIND_CREDITS, KIND_LABEL, type PaperKind } from "@/lib/papers/types";
import { PRESETS } from "./create-form";

type Props = {
  requestId: string;
  subjects: SubjectLite[];
  mine: string[];
  defaultSubjectLevel: string;
  designs: { id: string; name: string }[];
  remaining: number;
};

const STEPS = [
  { title: "Which exam is it for?", why: "Every unit has its own exam. Setwise follows that exam's layout and command words, and writes its own questions." },
  { title: "What have you taught them?", why: "Only the topics you tick get tested, so nobody meets something they haven't covered. Two is plenty for a quiz." },
  { title: "How long have you got?", why: "Start small. A quiz is the quickest to make and to check." },
  { title: "How should it look?", why: "Pick the design pupils will see. The questions stay the same, and you can switch later." },
  { title: "Ready to write it?", why: "You'll see the questions arrive, then the mark scheme. Read it all before your class does. You can change any question you don't like." },
];

const KINDS: { kind: PaperKind; use: string }[] = [
  { kind: "quiz", use: "A starter, or a check at the end of a lesson" },
  { kind: "class-test", use: "Short and longer questions, for one lesson" },
  { kind: "booklet", use: "Plenty of practice for homework or revision" },
  { kind: "mock", use: "As long as the real exam" },
];

const credits = (n: number) => `${n} credit${n === 1 ? "" : "s"}`;
const startingTopics = (unit?: UnitLite) => new Set(unit?.topics.slice(0, 2));

function Fresh({ id, children }: { id: string; children: ReactNode }) {
  return (
    <div key={id} className="sw-write">
      {children}
    </div>
  );
}

export function Guide(p: Props) {
  const [state, action, pending] = useActionState(createPaper, undefined);
  const [requestId, setRequestId] = useState(p.requestId);
  useEffect(() => () => setRequestId(crypto.randomUUID()), []);
  const [step, setStep] = useState(0);
  const [subjectLevel, setSubjectLevel] = useState(p.defaultSubjectLevel);
  const [subjectId, level] = subjectLevel.split(":");
  const subject = p.subjects.find((s) => s.id === subjectId);
  const units = subject?.units.filter((u) => u.level === level) ?? [];
  const [unitCode, setUnitCode] = useState(units[0]?.code ?? "");
  const unit = units.find((u) => u.code === unitCode) ?? units[0];
  const [topics, setTopics] = useState(() => startingTopics(unit));
  const [kind, setKind] = useState<PaperKind>("quiz");
  const [design, setDesign] = useState(p.designs[0].id);
  const [answers, setAnswers] = useState(true);
  const heading = useRef<HTMLHeadingElement>(null);
  const movedAt = useRef(0);

  const size = kind === "mock" && unit ? { marks: unit.examMarks, minutes: unit.examMinutes } : PRESETS[kind];
  const chosen = unit?.topics.filter((t) => topics.has(t)) ?? [];
  const last = step === STEPS.length - 1;
  const designName = p.designs.find((d) => d.id === design)?.name;

  function move(to: number) {
    movedAt.current = Date.now();
    setStep(to);
    requestAnimationFrame(() => {
      heading.current?.focus({ preventScroll: true });
      heading.current?.scrollIntoView({ block: "nearest" });
    });
  }

  function pickUnit(next: UnitLite | undefined) {
    setUnitCode(next?.code ?? "");
    setTopics(startingTopics(next));
    if (!next?.mock && kind === "mock") setKind("quiz");
  }

  function pickSubject(value: string) {
    setSubjectLevel(value);
    const [id, l] = value.split(":");
    pickUnit(p.subjects.find((s) => s.id === id)?.units.find((u) => u.level === l));
  }

  function toggle(topic: string, on: boolean) {
    const next = new Set(topics);
    if (on) next.add(topic);
    else next.delete(topic);
    setTopics(next);
  }

  return (
    <div className="mx-auto max-w-[980px]">
      <div className="mb-4 flex items-center justify-between gap-4 px-1">
        <p className="m-0 text-sm font-semibold">Your first paper</p>
        <Link href="/papers/new" className="rounded-lg px-2 py-1.5 text-sm font-semibold no-underline hover:bg-ink-soft">
          Skip the guide
        </Link>
      </div>
      <div className="grid items-start gap-6 md:grid-cols-[minmax(0,1fr)_340px] md:gap-8">
        <Panel className="p-6 sm:p-8">
          <form
            action={action}
            onSubmit={(e) => {
              if (!last) {
                e.preventDefault();
                move(step + 1);
              } else if (Date.now() - movedAt.current < 500) e.preventDefault();
            }}
            className="flex flex-col gap-6 md:min-h-[430px]"
          >
            <input type="hidden" name="requestId" value={requestId} />
            <input type="hidden" name="subjectLevel" value={subjectLevel} />
            <input type="hidden" name="unit" value={unit?.code ?? ""} />
            <input type="hidden" name="kind" value={kind} />
            <input type="hidden" name="marks" value={size.marks} />
            <input type="hidden" name="minutes" value={size.minutes} />
            <input type="hidden" name="templateId" value={design} />
            <input type="hidden" name="includeModelAnswers" value={answers ? "on" : "off"} />
            {chosen.map((t) => (
              <input key={t} type="hidden" name="topics" value={t} />
            ))}

            <div className="flex gap-1.5" role="img" aria-label={`Step ${step + 1} of ${STEPS.length}`}>
              {STEPS.map((s, i) => (
                <span key={s.title} className={`h-1.5 flex-1 rounded-full transition-colors duration-300 ${i <= step ? "bg-ink" : "bg-[rgb(35_67_154/0.14)]"}`} />
              ))}
            </div>

            <div key={step} className={`flex flex-1 flex-col gap-5 ${step ? "sw-write" : ""}`}>
              <div>
                <h1 ref={heading} tabIndex={-1} className="tracking-display m-0 scroll-mt-32 text-[28px] leading-[1.12] font-[680] outline-none sm:text-[32px]">
                  {STEPS[step].title}
                </h1>
                <p className="m-0 mt-2 max-w-[48ch] text-[16px] text-text-2">{STEPS[step].why}</p>
              </div>

              {step === 0 ? (
                <div className="flex flex-col gap-4">
                  <SubjectLevel subjects={p.subjects} mine={p.mine} value={subjectLevel} onChange={pickSubject} />
                  <Popup label="Unit" value={unit?.code ?? ""} onChange={(code) => pickUnit(units.find((u) => u.code === code))} options={units.map((u) => ({ value: u.code, label: unitTitle(u) }))} />
                </div>
              ) : null}

              {step === 1 ? (
                <fieldset className="m-0 border-0 p-0">
                  <legend className="sr-only">Topics to test</legend>
                  <div className="grid gap-x-4 gap-y-1 sm:grid-cols-2">
                    {unit?.topics.map((t) => (
                      <div key={t} className="py-1">
                        <Check checked={topics.has(t)} onChange={(e) => toggle(t, e.target.checked)} label={t} />
                      </div>
                    ))}
                  </div>
                </fieldset>
              ) : null}

              {step === 2 ? (
                <fieldset className="m-0 flex flex-col gap-2 border-0 p-0">
                  <legend className="sr-only">What to make</legend>
                  {KINDS.filter((k) => k.kind !== "mock" || unit?.mock).map(({ kind: k, use }) => {
                    const s = k === "mock" && unit ? { marks: unit.examMarks, minutes: unit.examMinutes } : PRESETS[k];
                    const cost = KIND_CREDITS[k];
                    return (
                      <label
                        key={k}
                        className="flex cursor-pointer items-center gap-3 rounded-2xl px-4 py-3 shadow-[inset_0_0_0_1px_rgb(21_23_28/0.14)] hover:bg-ink-soft has-checked:bg-ink-soft has-checked:shadow-[inset_0_0_0_2px_var(--color-ink)] has-disabled:cursor-not-allowed has-disabled:text-text-3"
                      >
                        <input type="radio" checked={kind === k} disabled={cost > p.remaining} onChange={() => setKind(k)} className="size-[18px] shrink-0 accent-[var(--color-ink)]" />
                        <span className="min-w-0 flex-1">
                          <span className="block font-semibold">{KIND_LABEL[k]}</span>
                          <span className="block text-sm text-text-2">{use}</span>
                        </span>
                        <span className="shrink-0 text-right text-sm text-text-2">
                          <span className="block">{s.minutes} min</span>
                          <span className="block">{credits(cost)}</span>
                        </span>
                      </label>
                    );
                  })}
                  <p className="m-0 mt-1 text-sm text-text-3">Credits pay for writing. You have {p.remaining}. Editing and downloading are free.</p>
                </fieldset>
              ) : null}

              {step === 3 ? (
                <fieldset className="m-0 grid grid-cols-3 gap-3 border-0 p-0">
                  <legend className="sr-only">Design</legend>
                  {p.designs.map((d) => (
                    <label key={d.id} className="cursor-pointer rounded-2xl p-2 text-center hover:bg-ink-soft has-checked:bg-ink-soft has-checked:shadow-[inset_0_0_0_2px_var(--color-ink)] has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ink">
                      <input type="radio" checked={design === d.id} onChange={() => setDesign(d.id)} className="sr-only" />
                      <span className="relative block aspect-[1/1.414]">
                        <Image src={`/templates/${d.id}/1.webp`} alt="" fill sizes="160px" className="object-contain drop-shadow-[0_1px_3px_rgb(21_23_28/0.25)]" />
                      </span>
                      <span className="mt-1.5 block text-sm font-semibold">{d.name}</span>
                    </label>
                  ))}
                </fieldset>
              ) : null}

              {last ? (
                <div className="flex flex-col gap-4">
                  {state?.error ? <Notice tone="danger">{state.error}</Notice> : null}
                  {state?.limit ? (
                    <Notice>
                      This needs {credits(state.limit.cost)} and you have {state.limit.remaining} left. Go back and pick something shorter, or <Link href="/plans">see the plans</Link>.
                    </Notice>
                  ) : null}
                  <Check checked={answers} onChange={(e) => setAnswers(e.target.checked)} label="Add model answers to the mark scheme, so you can show pupils what full marks looks like" />
                  <p className="m-0 text-sm text-text-2">
                    Uses {credits(KIND_CREDITS[kind])} of your {p.remaining}. {designName} design.
                  </p>
                </div>
              ) : null}
            </div>

            <div className="sticky bottom-22 z-10 -mx-3 flex items-center justify-between gap-3 rounded-[20px] bg-white p-3 md:static md:m-0 md:bg-transparent md:p-0">
              {step ? (
                <Button variant="ghost" size="lg" disabled={pending} onClick={() => move(step - 1)}>
                  Back
                </Button>
              ) : (
                <span />
              )}
              <Button type="submit" size="lg" className="min-w-32" disabled={pending || (step > 0 && !chosen.length)}>
                {pending ? "Starting…" : last ? "Write my paper" : "OK"}
              </Button>
            </div>
          </form>
        </Panel>

        <div aria-hidden="true" className="mx-auto w-full max-w-[340px] md:sticky md:top-24">
          {step === 3 ? (
            <div key={design} className="sw-write relative aspect-[1/1.414]">
              <Image src={`/templates/${design}/1.webp`} alt="" fill sizes="340px" className="object-contain drop-shadow-[0_8px_24px_rgb(20_30_60/0.18)]" />
            </div>
          ) : (
            <div className="paper-sheet flex aspect-[1/1.414] flex-col overflow-hidden p-7 text-[12px] leading-[1.45]">
              <Fresh id={subjectLevel}>
                <p className="m-0 font-bold">
                  {level} {subject?.name}
                </p>
              </Fresh>
              <Fresh id={`${subjectLevel}${unit?.code}`}>
                <p className="m-0 mt-1 line-clamp-3 text-[19px] leading-[1.2] font-bold">{unit ? unitTitle(unit) : ""}</p>
              </Fresh>
              {step >= 2 ? (
                <Fresh id={`${kind}${size.marks}`}>
                  <p className="m-0 mt-1.5">
                    {KIND_LABEL[kind]}. Time: {size.minutes} minutes. Total marks: {size.marks}
                  </p>
                </Fresh>
              ) : null}
              <div className="my-3 h-0.5 shrink-0 bg-[#111]" />
              {step >= 1 ? (
                <ol className="m-0 flex list-none flex-col gap-4 p-0">
                  {chosen.slice(0, 5).map((t, i) => (
                    <li key={t} className="sw-write flex gap-2.5">
                      <b>{i + 1}</b>
                      <span className="min-w-0 flex-1">
                        <span className="line-clamp-2">{t}</span>
                        <span className="answer-line block !h-5" />
                        <span className="answer-line block !h-5" />
                      </span>
                    </li>
                  ))}
                </ol>
              ) : null}
              {step >= 1 && chosen.length > 5 ? <p className="m-0 mt-3">and {chosen.length - 5} more</p> : null}
            </div>
          )}
          <p className="m-0 mt-3 text-center text-sm text-text-3">{step === 3 ? "An example page in this design" : "Your paper so far"}</p>
        </div>
      </div>
    </div>
  );
}
