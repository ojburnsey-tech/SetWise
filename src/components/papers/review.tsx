"use client";

import { ViewTransition, useEffect, useLayoutEffect, useRef, useState, useTransition } from "react";
import { remake, report } from "@/app/actions/papers";
import { Button, ButtonLink } from "@/components/ui/button";
import { Notice, Textarea } from "@/components/ui/field";
import { Segmented } from "@/components/ui/segmented";
import { calm } from "@/lib/motion";
import type { PaperContent } from "@/lib/papers/types";
import { keepQuestion } from "@/app/actions/question-bank";
import { savePaperEdit } from "@/app/actions/edit-paper";
import { draftFor, markProblem, type QuestionDraft } from "@/lib/studio/editing";
import type { PaperEdit } from "@/lib/studio/revise";
import { keepDraft, readDraft } from "@/lib/studio/kept-draft";
import { caughtTrouble } from "@/lib/trouble";
import { useLeaveGuard } from "@/lib/use-leave-guard";
import { AddQuestion } from "./add-question";
import { QuestionFields } from "./question-fields";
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
  version,
  contentVersion,
  topics,
  defaultTopic,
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
  version: string;
  contentVersion: string;
  topics: string[];
  defaultTopic: string;
  content: PaperContent;
  levelLabel: string;
  branding: { schoolName?: string | null; crest?: string | null; crestOnPapers?: boolean } | null;
  canEdit: boolean;
  bar: { back: string; backLabel: string; title: string; detail: string };
  colour: string;
  menu: { href: string; label: string; phone?: boolean }[][];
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
  const [draft, setDraft] = useState<QuestionDraft | null>(null);
  const [editingVersion, setEditingVersion] = useState(version);
  const [undo, setUndo] = useState<{ previous: string; version: string } | null>(null);
  const [adding, setAdding] = useState(false);
  const [signedOut, setSignedOut] = useState(false);
  const retry = useRef<{ input: string; token: string } | null>(null);
  const saving = useRef(false);

  const undoButton = useRef<HTMLButtonElement>(null);
  const editor = useRef<HTMLElement>(null);
  const trigger = useRef<HTMLElement>(null);
  const beforeEdit = useRef<number | null>(null);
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
    if (trigger.current?.id === "add-question") jump(selected);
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

  useEffect(() => {
    if (!pending && undo?.version === version && document.activeElement === document.body) undoButton.current?.focus({ preventScroll: true });
  }, [pending, undo, version]);

  function jump(n: number) {
    const block = document.getElementById(`question-${n}`);
    if (!block) return;
    window.scrollTo({ top: block.getBoundingClientRect().top + window.scrollY - 120, behavior: calm() ? "auto" : "smooth" });
  }

  const original = q ? draftFor(q) : null;
  const fields = draft ?? original;
  const dirty = draft !== null && JSON.stringify(draft) !== JSON.stringify(original);

  useLeaveGuard(dirty, () => {
    setMsg({ tone: "danger", text: pending ? "Wait for the change to finish first." : "Save or discard your changes before leaving this page." });
  });

  useEffect(() => {
    const kept = readDraft(id, version);
    if (!canEdit || !kept) return;
    queueMicrotask(() => {
      setSelected(kept.number);
      setTab("edit");
      setDraft(kept.draft);
      setEditingVersion(version);
      setMsg({ tone: "info", text: "We kept the changes you hadn't saved. Save or discard them." });
    });
  }, [id, version, canEdit]);

  useEffect(() => {
    keepDraft(id, dirty && selected !== null ? { version: editingVersion, number: selected, draft } : null);
  }, [id, dirty, selected, draft, editingVersion]);

  function update(next: QuestionDraft | null) {
    if (!draft) setEditingVersion(version);
    setDraft(next);
    setMsg(null);
  }

  function commit(edit: PaperEdit, expected: string) {
    if (pending || saving.current) return;
    saving.current = true;
    const input = JSON.stringify([expected, edit]);
    if (retry.current?.input !== input) retry.current = { input, token: crypto.randomUUID() };
    const token = retry.current.token;
    setMsg(null);
    setSignedOut(false);
    start(async () => {
      try {
        const result = await savePaperEdit(id, expected, token, edit);
        if ("error" in result) {
          setSignedOut("signedOut" in result && Boolean(result.signedOut));
          setMsg({ tone: "danger", text: result.error });
          return;
        }
        retry.current = null;
        setDraft(null);
        setEditingVersion(result.version);
        if (edit.kind !== "restore") beforeEdit.current = selected;
        if (edit.kind === "add" || edit.kind === "bank") {
          setAdding(false);
          setSelected(content.questions.length+1);
          setTab("edit");
        } else if (edit.kind === "move") {
          setSelected(edit.number + edit.by);
        } else if (edit.kind === "remove") {
          setSelected(Math.min(edit.number, content.questions.length-1));
        } else if (edit.kind === "restore") {
          setSelected(beforeEdit.current);
          if (beforeEdit.current === null) trigger.current?.focus();
        }
        setUndo(edit.kind === "restore" ? null : result);
        const text = edit.kind === "remove" ? "Question removed." : edit.kind === "move" ? "Question moved." :
          edit.kind === "bank" || edit.kind === "add" ? "Question added." :
          edit.kind === "restore" ? "Change undone." : "Saved. Your change is in the history.";
        setMsg({ tone: "info", text });
      } catch {
        setMsg({ tone: "danger", text: "We couldn’t confirm the save. Check your connection and try again here." });
      } finally {
        saving.current = false;
      }
    });
  }

  function explain(error: unknown) {
    const trouble = caughtTrouble(error);
    setSignedOut(trouble.signedOut);
    return trouble.text;
  }

  function keep(number: number) {
    if (pending) return;
    setMsg(null);
    start(async () => {
      try {
        const result = await keepQuestion(id, contentVersion, number);
        setMsg(result?.error ? { tone: "danger", text: result.error } : { tone: "info", text: result?.message ?? "Saved." });
      } catch (e) {
        setMsg({ tone: "danger", text: explain(e) });
      }
    });
  }

  function beginAdding(button: HTMLButtonElement) {
    if (dirty || pending) return;
    trigger.current = button;
    setSelected(null);
    setEditingVersion(version);
    setMsg(null);
    setSignedOut(false);
    setAdding(true);
  }

  function save() {
    if (!q || !dirty || !draft) return;
    if (draft.parts.some(p => !p.text.trim() || !Number.isInteger(p.marks) || p.marks < 1 || p.marks > 160 ||
      !Number.isInteger(p.answerLines) || p.answerLines < 0 || p.answerLines > 60)) {
      setMsg({ tone: "danger", text: "Each part needs wording, 1 to 160 marks and 0 to 60 answer lines." });
      return;
    }
    commit({ kind: "edit", number: q.number, draft }, editingVersion);
  }

  function closeEditor() {
    if (pending || dirty) return;
    setDraft(null);
    setMsg(null);
    setSelected(null);
    const button = document.querySelector<HTMLButtonElement>(`#question-${selected} button[aria-controls="question-editor"]`);
    (button ?? trigger.current)?.focus();
  }

  function pick(n: number) {
    if (pending || n === selected) return;
    if (dirty) {
      setMsg({ tone: "danger", text: "Save or discard your changes before moving on." });
      return;
    }
    setSelected(n);
    setMsg(null);
    setSignedOut(false);
    setEditingVersion(version);
    setDraft(null);
    setReasons(new Set());
    setNote("");
    setWay("same");
    setTab("remake");
  }

  const feedback = (
    <>
      {msg && <Notice tone={msg.tone}>{msg.text}</Notice>}
      {signedOut && <a href="/sign-in" target="_blank" rel="noreferrer" className="font-semibold underline">Sign in in another tab</a>}
    </>
  );

  return (
    <>
      {adding && (
        <AddQuestion id={id} topics={topics} defaultTopic={defaultTopic} sources={content.caseStudies.map(c => c.title)}
          pending={pending} save={edit => commit(edit, editingVersion)} close={() => { setAdding(false); setMsg(null); }}>
          {feedback}
        </AddQuestion>
      )}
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
        <ButtonLink href={`/papers/${id}/preview`} variant="outline" className="h-10! px-4! text-sm! max-sm:hidden">Preview</ButtonLink>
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
        <div className="mx-auto mb-4 flex max-w-[760px] flex-wrap items-center gap-2">
          <span className="mr-auto text-sm font-semibold">{content.questions.length} {content.questions.length === 1 ? "question" : "questions"} · {content.totalMarks} marks</span>
          <ButtonLink href={`/papers/${id}/preview`} variant="outline" size="sm" className="sm:hidden">Preview</ButtonLink>
          <span className="basis-full sm:hidden" />
          <ButtonLink href={`/papers/new?like=${id}`} prefetch={false} variant="ghost" className="rounded-full! px-2!" size="sm">Make another like this</ButtonLink>
          {canEdit && <Button id="add-question" variant="outline" size="sm" className="rounded-full!" disabled={pending || dirty} onClick={e => beginAdding(e.currentTarget)}>Add a question</Button>}
          {!q && !adding && undo?.version === version && (
            <Button size="sm" variant="quiet" disabled={pending} onClick={() => commit({ kind: "restore", previous: undo.previous }, undo.version)}>Undo</Button>
          )}
          {!q && !adding && msg && <div className="w-full">{feedback}</div>}
        </div>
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
                  {canEdit && draftFor(x).parts.map(part => {
                    const issue = markProblem(part);
                    return issue ? <div key={part.label} className="mb-2 font-sans"><Notice>Question {x.number}{part.label} · {issue}</Notice></div> : null;
                  })}
                  <QuestionView
                    q={x}
                    wording={(pt) =>
                      on && canEdit && fields ? (
                        <>
                          <textarea
                            data-part={pt.label}
                            rows={1}
                            maxLength={2000}
                            disabled={pending}
                            aria-label={`Wording of question ${x.number}${x.parts.length > 1 ? ` part ${pt.label}` : ""}`}
                            value={fields.parts.find(p => p.label === pt.label)?.text ?? pt.text}
                            onChange={(e) => {
                              update({ ...fields, parts: fields.parts.map(p => p.label === pt.label ? { ...p, text: e.target.value } : p) });
                            }}
                            className="wording m-0 hidden w-full border-0 p-0 text-inherit [font:inherit] lg:block"
                          />
                          <span className="lg:hidden">{fields.parts.find(p => p.label === pt.label)?.text ?? pt.text}</span>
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
                  {marked && x.modelAnswer && <p className="red-pen whitespace-pre-line"><b>Model answer</b>{"\n"}{x.modelAnswer}</p>}
                </div>
              );
            })}
          </div>
        </article>
        </ViewTransition>
        </div>

      <div ref={side} className="relative min-w-0">
      {canEdit && !q ? <p className="m-0 text-sm text-text-2 max-lg:hidden">Choose a question to edit its wording, marks or answers. You can also remake it or report a problem.</p> : null}
      {canEdit && q && fields ? (
        <aside ref={editor} id="question-editor" aria-label="Fix a question" onKeyDown={event => {
          if (event.key === "Escape" && !dirty && !note) closeEditor();
          if (event.key !== "Tab" || window.matchMedia("(min-width: 1024px)").matches) return;
          const stops = Array.from(event.currentTarget.querySelectorAll<HTMLElement>("button, input, textarea, summary, select, a"))
            .filter(el => el.tabIndex >= 0 && !el.matches(":disabled") && el.getClientRects().length);
          if (event.target === stops[event.shiftKey ? 0 : stops.length - 1]) {
            event.preventDefault();
            stops[event.shiftKey ? stops.length - 1 : 0]?.focus();
          }
        }} style={{ ["--at" as string]: `${top}px` }} className="sw-pop fixed inset-x-0 bottom-0 z-50 flex max-h-[78dvh] min-w-0 flex-col gap-3 overflow-hidden rounded-t-[24px] bg-white p-5 shadow-[0_0_0_0.5px_rgb(21_23_28/0.1),0_16px_50px_rgb(20_30_60/0.24)] lg:sticky lg:inset-x-auto lg:top-20 lg:bottom-auto lg:mt-(--at) lg:z-10 lg:max-h-[calc(100dvh-7rem)] lg:w-[320px] lg:rounded-[22px]">
              <div className="flex items-center justify-between">
                <h2 className="m-0 text-[20px] font-[680] tracking-[-0.02em]">Question {q.number}</h2>
                <Button variant="ghost" size="sm" disabled={pending || dirty} onClick={closeEditor}>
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
              {feedback}
              {!dirty && undo && undo.version === version && (
                <Button ref={undoButton} className="shrink-0" variant="quiet" disabled={pending} onClick={() => commit({ kind: "restore", previous: undo.previous }, undo.version)}>Undo</Button>
              )}
              <div className="min-h-0 overflow-y-auto overscroll-contain px-1 py-1 -mx-1">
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
                    disabled={pending || dirty}
                    onClick={() =>
                      start(async () => {
                        setMsg(null);
                        const input = JSON.stringify(["remake", q.number, way, version]);
                        if (retry.current?.input !== input) retry.current = { input, token: crypto.randomUUID() };
                        const r = await remake(id, q.number, way, retry.current.token, version).then((answer) => {
                          retry.current = null;
                          return answer;
                        }, (e) => ({ error: explain(e) }));
                        if (!r?.error) setDraft(null);
                        setMsg(r?.error ? { tone: "danger", text: r.error } : { tone: "info", text: "Done. The old version is in the history if you want it back." });
                      })
                    }
                  >
                    {pending ? "Remaking…" : `Remake question ${q.number}`}
                  </Button>
                  <p className="m-0 text-center text-[13px] text-text-3">Uses 1 credit</p>
                  <ButtonLink href={`/papers/${id}/change?q=${q.number}`} prefetch={false} variant="outline" className="mt-1">Swap for another question</ButtonLink>
                </div>
              ) : null}
              {tab === "edit" && (
                <fieldset className="m-0 flex min-w-0 flex-col gap-4 border-0 p-0" disabled={pending}>
                  <div className="grid grid-cols-3 gap-1">
                    <Button size="sm" className="px-1!" variant="quiet" aria-label={`Move question ${q.number} up`} disabled={dirty || q.number === 1}
                      onClick={() => commit({ kind: "move", number: q.number, by: -1 }, version)}>↑ Up</Button>
                    <Button size="sm" className="px-1!" variant="quiet" aria-label={`Move question ${q.number} down`} disabled={dirty || q.number === content.questions.length}
                      onClick={() => commit({ kind: "move", number: q.number, by: 1 }, version)}>↓ Down</Button>
                    <Button size="sm" className="px-1! text-danger-ink!" variant="ghost" aria-label={`Remove question ${q.number}`} disabled={dirty || content.questions.length === 1}
                      onClick={() => commit({ kind: "remove", number: q.number }, version)}>Remove</Button>
                  </div>
                  {content.questions.length === 1 && <p className="m-0 text-[13px] text-text-2">Add another question before removing this one.</p>}
                  <QuestionFields draft={fields} onChange={update} />
                </fieldset>
              )}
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
                    disabled={pending || dirty || reasons.size === 0}
                    onClick={() =>
                      start(async () => {
                        const r = await report(id, q.number, [...reasons], note, true, version).catch(e => ({ error: explain(e) }));
                        if (!r?.error) {
                          setReasons(new Set());
                          setNote("");
                          setDraft(null);
                        }
                        setMsg(r?.error ? { tone: "danger", text: r.error } : { tone: "info", text: "Thanks. We've remade the question for free." });
                      })
                    }
                  >
                    {pending ? "Sending…" : "Report and remake for free"}
                  </Button>
                </div>
              ) : null}
              </div>
              {!dirty && tab !== "edit" && (
                <div className="shrink-0 border-t border-line pt-3">
                  <Button variant="ghost" size="sm" className="w-full" disabled={pending} onClick={() => keep(q.number)}>Save to question bank</Button>
                </div>
              )}
              {(dirty || tab === "edit") && (
                <div className="flex shrink-0 gap-2 border-t border-line pt-3">
                  <Button disabled={pending || !dirty} onClick={save} className="flex-1">{pending ? "Saving…" : "Save changes"}</Button>
                  {dirty && <Button variant="ghost" disabled={pending} onClick={() => update(null)}>Discard</Button>}
                </div>
              )}
        </aside>
      ) : null}
      </div>
      </div>
    </>
  );
}
