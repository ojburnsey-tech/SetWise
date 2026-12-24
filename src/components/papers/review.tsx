"use client";

import { ViewTransition, useEffect, useLayoutEffect, useRef, useState, useTransition } from "react";
import { editWording, remake, report } from "@/app/actions/papers";
import { Button, ButtonLink } from "@/components/ui/button";
import { Notice, Textarea } from "@/components/ui/field";
import { Segmented } from "@/components/ui/segmented";
import { calm } from "@/lib/motion";
import type { PaperContent } from "@/lib/papers/types";
import { MoreMenu } from "./more-menu";
import { PaperBar } from "./paper-bar";
import { CaseStudies, PaperHeader, QuestionView } from "./paper-view";
import { QuestionMap } from "./question-map";
import { RedPen } from "./red-pen";

const WAYS = [
  { id: "same", title: "Same topic, new wording", note: "Keeps the marks and the skill tested" },
  { id: "easier", title: "Easier", note: "Fewer steps, clearer prompt" },
  { id: "harder", title: "Harder", note: "Same marks, less help in the wording" },
  { id: "different", title: "Different angle", note: "Same source or topic, new aspect" },
];

const REASONS = ["Wrong fact", "Marks don't add up", "Not on the specification", "Wording unclear", "Too close to a real paper", "Something else"];

export function Review({
  id,
  content,
  levelLabel,
  branding,
  canEdit,
  bar,
  colour,
  menu,
  notice,
}: {
  id: string;
  content: PaperContent;
  levelLabel: string;
  branding: { schoolName?: string | null; crest?: string | null; crestOnPapers?: boolean } | null;
  canEdit: boolean;
  bar: { back: string; backLabel: string; title: string; detail: string };
  colour: string;
  menu: { href: string; label: string }[][];
  notice?: React.ReactNode;
}) {
  const [selected, setSelected] = useState<number | null>(null);
  const [tab, setTab] = useState("remake");
  const [way, setWay] = useState("same");
  const [reasons, setReasons] = useState<Set<string>>(new Set());
  const [note, setNote] = useState("");
  const [msg, setMsg] = useState<{ tone: "info" | "danger"; text: string } | null>(null);
  const [pending, start] = useTransition();
  const q = content.questions.find((x) => x.number === selected);
  const [draft, setDraft] = useState<Record<string, string>>({});

  const editor = useRef<HTMLElement>(null);
  const trigger = useRef<HTMLElement>(null);
  const side = useRef<HTMLDivElement>(null);
  const typing = useRef<string | null>(null);
  const [top, setTop] = useState(0);
  const [marked, setMarked] = useState(false);
  const hasScheme = content.questions.some((x) => x.markScheme.length);

  useLayoutEffect(() => {
    if (selected === null || !side.current || !editor.current) return;
    const block = document.getElementById(`question-${selected}`)?.getBoundingClientRect();
    if (!block) return;
    const from = side.current.getBoundingClientRect().top;
    const lowest = window.innerHeight - 24 - editor.current.offsetHeight;
    setTop(Math.max(0, Math.max(80, Math.min(block.top, lowest)) - from));
  }, [selected]);

  useEffect(() => {
    if (selected === null) return;
    if (typing.current !== null) {
      const field = document.querySelector<HTMLTextAreaElement>(`#question-${selected} textarea[data-part="${CSS.escape(typing.current)}"]`);
      typing.current = null;
      if (field && field.offsetWidth) {
        field.focus({ preventScroll: true });
        field.setSelectionRange(field.value.length, field.value.length);
        return;
      }
    }
    editor.current?.querySelector<HTMLButtonElement>('[role="radio"][aria-checked="true"]')?.focus({ preventScroll: true });
  }, [selected]);

  function jump(n: number) {
    const block = document.getElementById(`question-${n}`);
    if (!block) return;
    window.scrollTo({ top: block.getBoundingClientRect().top + window.scrollY - 120, behavior: calm() ? "auto" : "smooth" });
  }

  const dirty = q ? q.parts.some((pt) => draft[pt.label] !== undefined && draft[pt.label] !== pt.text) : false;

  function save() {
    if (!q || !dirty) return;
    start(async () => {
      const result = await editWording(id, q.number, q.parts.filter((pt) => draft[pt.label] !== undefined && draft[pt.label] !== pt.text).map((pt) => ({ label: pt.label, text: draft[pt.label], expected: pt.text })));
      if ("error" in result && result.error) {
        setMsg({ tone: "danger", text: result.error });
        return;
      }
      setDraft({});
      setMsg({ tone: "info", text: "Saved. Your change is in the history." });
    });
  }

  function closeEditor() {
    if (pending) return;
    setDraft({});
    setSelected(null);
    trigger.current?.focus();
  }

  function pick(n: number) {
    if (pending || n === selected) return;
    if (dirty) {
      setMsg({ tone: "danger", text: "Save this wording or undo it before you move on." });
      return;
    }
    setSelected(n);
    setMsg(null);
    setDraft({});
    setReasons(new Set());
    setNote("");
    setWay("same");
    setTab("remake");
  }

  return (
    <>
      <PaperBar {...bar}>
        {hasScheme ? (
          <button
            type="button"
            aria-pressed={marked}
            onClick={() => setMarked((m) => !m)}
            className={`sw-press h-10 rounded-full px-3.5 text-sm font-semibold whitespace-nowrap sm:px-4 ${marked ? "bg-[#b3261b] text-white" : "bg-[rgb(21_23_28/0.06)] hover:bg-[rgb(21_23_28/0.1)]"}`}
          >
            Mark scheme
          </button>
        ) : (
          <ButtonLink href={`/papers/${id}/mark-scheme`} variant="ghost" size="sm">Mark scheme</ButtonLink>
        )}
        {menu.length ? <MoreMenu groups={menu} /> : null}
        {canEdit ? <ButtonLink href={`/papers/${id}/share`} variant="quiet" className="h-10! rounded-full! px-4! text-sm! max-sm:hidden">Share</ButtonLink> : null}
        <ButtonLink href={`/papers/${id}/download`} className="h-10! rounded-full! px-3.5! text-sm! sm:px-4!">Download</ButtonLink>
      </PaperBar>
      <div className="grid min-w-0 grid-cols-1 gap-6 px-3 pt-6 pb-32 sm:px-6 lg:grid-cols-[minmax(0,1fr)_330px] xl:grid-cols-[minmax(110px,1fr)_minmax(0,760px)_minmax(330px,1fr)] md:pb-16">
        <div className="hidden xl:block">
          <QuestionMap questions={content.questions} colour={colour} onJump={jump} />
        </div>
        <div className="min-w-0">
        {notice}
        <ViewTransition name={`paper-${id}`} share="sheet" default="none">
        <article aria-label="Question paper" className="paper-sheet mx-auto w-full max-w-[760px] min-w-0 [overflow-wrap:anywhere] px-6 py-8 text-[15px] leading-[1.55] sm:px-14 sm:py-12">
          <PaperHeader c={content} levelLabel={levelLabel} branding={branding} />
          <div className="rounded border border-[#111] p-3 text-[14px]">
            <p className="m-0 mb-1 font-bold">Instructions to candidates</p>
            <ul className="m-0 pl-5">
              {content.instructions.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </div>
          <CaseStudies c={content} />
          <div className="mt-6 flex flex-col gap-2">
            {content.questions.map((x, i) => {
              const on = x.number === selected;
              return (
                <div
                  key={x.number}
                  id={`question-${x.number}`}
                  onClick={(e) => {
                    if (!canEdit || on || (e.target as HTMLElement).closest("button, a") || window.getSelection()?.toString()) return;
                    trigger.current = e.currentTarget.querySelector("button");
                    typing.current = (e.target as HTMLElement).closest<HTMLElement>("[data-wording]")?.dataset.wording ?? null;
                    pick(x.number);
                  }}
                  className={`relative -mx-3 rounded-lg px-3 py-3 transition-colors sm:-mx-6 sm:px-6 ${on ? "bg-[#e9edf7]" : canEdit ? "group cursor-pointer hover:bg-[#f4f6fa]" : ""}`}
                >
                  {canEdit ? (
                    <button
                      type="button"
                      disabled={pending}
                      onClick={(event) => {
                        trigger.current = event.currentTarget;
                        pick(x.number);
                      }}
                      className="mb-2 ml-auto block rounded-full bg-white px-3.5 py-1.5 font-sans text-[13px] font-semibold text-ink-hover shadow-[0_0_0_1px_rgb(35_67_154/0.24),0_2px_8px_rgb(20_30_60/0.12)] hover:bg-[#f4f6fa] lg:absolute lg:bottom-full lg:right-3 lg:mb-0 lg:opacity-0 lg:group-hover:opacity-100 lg:focus-visible:opacity-100"
                      aria-controls="question-editor"
                      aria-expanded={on}
                      aria-label={`Fix question ${x.number}`}
                    >
                      Fix question {x.number}
                    </button>
                  ) : null}
                  <QuestionView
                    q={x}
                    wording={(pt) =>
                      on && canEdit ? (
                        <>
                          <textarea
                            data-part={pt.label}
                            rows={1}
                            maxLength={2000}
                            disabled={pending}
                            aria-label={`Wording of question ${x.number}${x.parts.length > 1 ? ` part ${pt.label}` : ""}`}
                            value={draft[pt.label] ?? pt.text}
                            onChange={(e) => {
                              setMsg(null);
                              setDraft((d) => ({ ...d, [pt.label]: e.target.value }));
                            }}
                            className="wording m-0 hidden w-full border-0 p-0 text-inherit [font:inherit] lg:block"
                          />
                          <span className="lg:hidden">{draft[pt.label] ?? pt.text}</span>
                        </>
                      ) : (
                        <span data-wording={pt.label}>{pt.text}</span>
                      )
                    }
                    answer={(pt, blank) => (
                      <RedPen point={marked ? x.markScheme.find((m) => m.label === pt.label) : undefined} wait={Math.min(i * 130, 900)}>
                        {blank}
                      </RedPen>
                    )}
                  />
                </div>
              );
            })}
          </div>
        </article>
        </ViewTransition>
        </div>

      <div ref={side} className="relative min-w-0">
      {canEdit && !q ? <p className="m-0 text-sm text-text-2 max-lg:hidden">Read the paper through before it goes out. Click a question to change its wording, remake it or report it.</p> : null}
      {canEdit && q ? (
        <aside ref={editor} id="question-editor" aria-label="Fix a question" onKeyDown={event => {
          if (event.key === "Escape" && !dirty && !note) closeEditor();
        }} style={{ ["--at" as string]: `${top}px` }} className="sw-pop fixed inset-x-0 bottom-0 z-50 flex max-h-[70dvh] min-w-0 flex-col gap-4 overflow-y-auto rounded-t-[24px] bg-white p-5 shadow-[0_0_0_0.5px_rgb(21_23_28/0.1),0_16px_50px_rgb(20_30_60/0.24)] lg:absolute lg:inset-x-auto lg:top-(--at) lg:bottom-auto lg:left-0 lg:z-10 lg:max-h-[calc(100dvh-7rem)] lg:w-[320px] lg:rounded-[22px]">
              <div className="flex items-center justify-between">
                <h2 className="m-0 text-[20px] font-[680] tracking-[-0.02em]">Question {q.number}</h2>
                <Button variant="ghost" size="sm" disabled={pending} onClick={closeEditor}>
                  Done
                </Button>
              </div>
              <Segmented
                label="What to do"
                value={tab}
                onChange={setTab}
                options={[
                  { value: "remake", label: "Remake" },
                  { value: "edit", label: "Edit" },
                  { value: "report", label: "Report" },
                ]}
              />
              {msg ? <Notice tone={msg.tone}>{msg.text}</Notice> : null}
              {dirty && tab !== "edit" ? (
                <div className="flex gap-2">
                  <Button size="sm" disabled={pending} onClick={save} className="flex-1">Save wording</Button>
                  <Button size="sm" variant="ghost" disabled={pending} onClick={() => { setDraft({}); setMsg(null); }}>Undo</Button>
                </div>
              ) : null}
              {tab === "remake" ? (
                <div className="flex flex-col gap-2">
                  <p className="m-0 text-sm text-text-2">Only this question changes. The rest of the paper stays as it is.</p>
                  {WAYS.map((w) => (
                    <button
                      key={w.id}
                      type="button"
                      aria-pressed={way === w.id}
                      onClick={() => setWay(w.id)}
                      className={`flex flex-col items-start rounded-[14px] px-3.5 py-2.5 text-left ${way === w.id ? "bg-ink-soft shadow-[inset_0_0_0_1.5px_#23439A]" : "shadow-[inset_0_0_0_1px_rgb(21_23_28/0.12)]"}`}
                    >
                      <span className="font-semibold">{w.title}</span>
                      <span className="text-[13px] text-text-2">{w.note}</span>
                    </button>
                  ))}
                  <Button
                    size="lg"
                    disabled={pending}
                    onClick={() =>
                      start(async () => {
                        setMsg(null);
                        const r = await remake(id, q.number, way, crypto.randomUUID());
                        setMsg(r?.error ? { tone: "danger", text: r.error } : { tone: "info", text: "Done. The old version is in the history if you want it back." });
                      })
                    }
                  >
                    {pending ? "Remaking…" : `Remake question ${q.number}`}
                  </Button>
                  <p className="m-0 text-center text-[13px] text-text-3">Uses 1 credit</p>
                </div>
              ) : null}
              {tab === "edit" ? (
                <div className="flex flex-col gap-3">
                  {q.parts.map((pt) => (
                    <label key={pt.label} className="flex flex-col gap-1.5 text-sm font-semibold">
                      Part {pt.label} [{pt.marks}]
                      <Textarea rows={4} maxLength={2000} value={draft[pt.label] ?? pt.text} onChange={(e) => setDraft((d) => ({ ...d, [pt.label]: e.target.value }))} className="font-normal" />
                    </label>
                  ))}
                  <Button
                    disabled={pending || !dirty}
                    onClick={save}
                  >
                    Save wording
                  </Button>
                  <p className="m-0 text-[13px] text-text-3">Editing is free. Leave out pupil details and check the mark scheme still fits.</p>
                </div>
              ) : null}
              {tab === "report" ? (
                <div className="flex flex-col gap-3">
                  <p className="m-0 text-sm text-text-2">Tell us what needs checking.</p>
                  <p className="m-0 text-sm">One free attempt per question, up to three an hour. Leave out pupil details.</p>
                  <div role="group" aria-label="What's wrong" className="flex flex-wrap gap-2">
                    {REASONS.map((r) => {
                      const on = reasons.has(r);
                      return (
                        <button
                          key={r}
                          type="button"
                          aria-pressed={on}
                          onClick={() => {
                            const n = new Set(reasons);
                            if (on) n.delete(r);
                            else n.add(r);
                            setReasons(n);
                          }}
                          className={`h-9 rounded-full px-3.5 text-sm ${on ? "bg-ink font-semibold text-white" : "bg-white/70 shadow-[inset_0_0_0_1px_rgb(21_23_28/0.14)]"}`}
                        >
                          {r}
                        </button>
                      );
                    })}
                  </div>
                  <Textarea rows={3} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Anything else? Optional" aria-label="Anything else" />
                  <Button
                    disabled={pending || reasons.size === 0}
                    onClick={() =>
                      start(async () => {
                        const r = await report(id, q.number, [...reasons], note, true);
                        setReasons(new Set());
                        setNote("");
                        setMsg(r?.error ? { tone: "danger", text: r.error } : { tone: "info", text: "Thanks. We've remade the question for free." });
                      })
                    }
                  >
                    {pending ? "Sending…" : "Report and remake for free"}
                  </Button>
                </div>
              ) : null}
        </aside>
      ) : null}
      </div>
      </div>
    </>
  );
}
