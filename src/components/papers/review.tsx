"use client";

import { ViewTransition, useEffect, useLayoutEffect, useRef, useState, useTransition } from "react";
import { remake, report } from "@/app/actions/papers";
import { Button, ButtonLink } from "@/components/ui/button";
import { Notice, Textarea } from "@/components/ui/field";
import { Segmented } from "@/components/ui/segmented";
import { calm } from "@/lib/motion";
import { useItems } from "@/components/figures/use-items";
import type { Item, ItemRef, ItemSet } from "@/lib/figures/items";
import { caseStudyFor, type PaperContent } from "@/lib/papers/types";
import { keepQuestion } from "@/app/actions/question-bank";
import { savePaperEdit } from "@/app/actions/edit-paper";
import { draftFor, draftProblem, frontDraftFor, markProblem, slimDraft, sourceDraftFor, type FrontDraft, type QuestionDraft, type SourceDraft } from "@/lib/studio/editing";
import { answersToCheck, changesIn, withLine } from "@/lib/studio/keep-up";
import type { PaperEdit } from "@/lib/studio/revise";
import { keepDraft, readDraft, type Side } from "@/lib/studio/kept-draft";
import { caughtTrouble } from "@/lib/trouble";
import { useLeaveGuard } from "@/lib/use-leave-guard";
import { AddQuestion } from "./add-question";
import { AnswerChecks, type NewLine } from "./answer-checks";
import { FrontFields, SourceFields } from "./place-fields";
import { QuestionFields } from "./question-fields";
import { Between } from "./between";
import { MoreMenu } from "./more-menu";
import { PaperBar } from "./paper-bar";
import { CaseStudyView, PaperHeader, QuestionView } from "./paper-view";
import { QuestionMap } from "./question-map";
import { RedPen } from "./red-pen";
import { RichText } from "./rich-text";
import { SwapName } from "./swap-name";
import { useReorder } from "./use-reorder";
import { Wording } from "./wording";

const WAYS = [
  { id: "same", title: "Same topic, new wording", note: "Keeps the marks and the skill tested" },
  { id: "easier", title: "Easier", note: "Fewer steps, clearer prompt" },
  { id: "harder", title: "Harder", note: "Same marks, less help in the wording" },
  { id: "different", title: "Different angle", note: "Same source or topic, new aspect" },
];

const sideId = (side: Side) => (side.kind === "front" ? "paper-front" : `source-${side.index}`);
const sameSide = (a: Side | null, b: Side) => a !== null && sideId(a) === sideId(b);

function Words({ name, label, value, on, pending, max = 2000, plain, onChange }: { name: string; label: string; value: string; on: boolean; pending: boolean; max?: number; plain?: boolean; onChange: (text: string) => void }) {
  if (!on) return <span data-wording={name}><Wording text={value} /></span>;
  return (
    <>
      {plain ? <textarea
        data-part={name}
        rows={1}
        maxLength={max}
        disabled={pending}
        aria-label={label}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="wording m-0 hidden w-full border-0 p-0 text-inherit [font:inherit] lg:block"
      /> : <RichText name={name} label={label} max={max} disabled={pending} value={value} onChange={onChange} look="wording" className="max-lg:hidden" />}
      <span className="lg:hidden"><Wording text={value} /></span>
    </>
  );
}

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
  const [tab, setTab] = useState("edit");
  const [way, setWay] = useState("same");
  const [reasons, setReasons] = useState<Set<string>>(new Set());
  const [note, setNote] = useState("");
  const [msg, setMsg] = useState<{ tone: "info" | "danger"; text: string } | null>(null);
  const [pending, start] = useTransition();
  const q = content.questions.find((x) => x.number === selected);
  const [draft, setDraft] = useState<QuestionDraft | null>(null);
  const [editingVersion, setEditingVersion] = useState(version);
  const [undo, setUndo] = useState<{ previous: string; version: string } | null>(null);
  const [side, setSide] = useState<Side | null>(null);
  const [front, setFront] = useState<FrontDraft | null>(null);
  const [source, setSource] = useState<SourceDraft | null>(null);
  const [settled, setSettled] = useState<ReadonlySet<string>>(new Set());
  const [offered, setOffered] = useState<ReadonlySet<string>>(new Set());
  const [adding, setAdding] = useState<{ at?: number } | null>(null);
  const [swapping, setSwapping] = useState(false);
  const [signedOut, setSignedOut] = useState(false);
  const retry = useRef<{ input: string; token: string } | null>(null);
  const saving = useRef(false);

  const refocus = useRef<string | null>(null);
  const undoButton = useRef<HTMLButtonElement>(null);
  const editor = useRef<HTMLElement>(null);
  const trigger = useRef<HTMLElement>(null);
  const beforeEdit = useRef<number | null>(null);
  const column = useRef<HTMLDivElement>(null);
  const typing = useRef<string | null>(null);
  const [top, setTop] = useState(0);
  const [marked, setMarked] = useState(false);
  const hasScheme = content.questions.some((x) => x.markScheme.length);

  const place = selected !== null ? `question-${selected}` : side ? sideId(side) : null;

  useLayoutEffect(() => {
    if (place === null || !column.current || !editor.current) return;
    const block = document.getElementById(place)?.getBoundingClientRect();
    if (!block) return;
    const from = column.current.getBoundingClientRect().top;
    const lowest = window.innerHeight - 24 - editor.current.offsetHeight;
    setTop(Math.max(0, Math.max(80, Math.min(block.top, lowest)) - from));
  }, [place]);

  useEffect(() => {
    if (place === null) return;
    if (trigger.current?.id === "add-question") jump(place);
    if (typing.current !== null) {
      const field = document.querySelector<HTMLElement>(`#${place} [data-part="${CSS.escape(typing.current)}"]`);
      typing.current = null;
      if (field && field.offsetWidth) {
        field.focus({ preventScroll: true });
        if (field instanceof HTMLTextAreaElement) field.setSelectionRange(field.value.length, field.value.length);
        else window.getSelection()?.setPosition(field, field.childNodes.length);
        return;
      }
    }
    if (document.querySelector("dialog[open]")) return;
    const [first] = [...(editor.current?.querySelectorAll<HTMLElement>('[role="radio"][aria-checked="true"], h2') ?? [])].reverse();
    first?.focus({ preventScroll: true });
  }, [place]);

  useEffect(() => {
    if (pending || !refocus.current) return;
    document.querySelector<HTMLElement>(refocus.current)?.focus();
    refocus.current = null;
  }, [pending, version]);

  useEffect(() => {
    if (!pending && undo?.version === version && document.activeElement === document.body) undoButton.current?.focus({ preventScroll: true });
  }, [pending, undo, version]);

  function jump(id: string) {
    const block = document.getElementById(id);
    if (!block) return;
    window.scrollTo({ top: block.getBoundingClientRect().top + window.scrollY - 120, behavior: calm() ? "auto" : "smooth" });
  }

  const original = q ? draftFor(q) : null;
  const fields = draft ?? original;
  const originalFront = frontDraftFor(content);
  const originalSource = side?.kind === "source" && content.caseStudies[side.index] ? sourceDraftFor(content.caseStudies[side.index]) : null;
  const changed = (now: unknown, was: unknown) => now !== null && JSON.stringify(now) !== JSON.stringify(was);
  const dirty = changed(draft, original) || changed(front, originalFront) || changed(source, originalSource);
  const sourceFields = originalSource && (source ?? originalSource);
  const asked = side?.kind === "source" ? content.questions.filter((x) => caseStudyFor(content, x) === side.index) : [];
  const items: ItemSet | null = fields ? { tables: fields.tables ?? [], figures: fields.figures ?? {} } : sourceFields && { tables: sourceFields.tables, figures: sourceFields.figures };
  const { edit: editItem, editor: itemEditor, list: itemList } = useItems(canEdit ? items : null, (next) => {
    setSettled(new Set());
    if (fields) update({ ...fields, ...next });
    else if (sourceFields) updateSource({ ...sourceFields, ...next });
  });

  const checks = original && fields
    ? answersToCheck(changesIn(original, fields), fields, original, { settled, offered }).map((check) => ({ ...check, question: q!.number }))
    : originalSource && sourceFields
      ? asked.flatMap((x) => {
          const was = draftFor(x);
          const now = sourceFields.questions.find((d) => d.number === x.number)?.draft ?? was;
          return answersToCheck(changesIn(originalSource, sourceFields), now, was, { settled, offered }).map((check) => ({ ...check, question: x.number }));
        })
      : [];

  function changeLines(lines: NewLine[]) {
    setOffered(new Set([...offered, ...lines.flatMap(({ check, text }) => (text === check.next ? [text] : []))]));
    if (fields) {
      update(lines.reduce((next, { check, text }) => withLine(next, check.id, text), fields));
      return;
    }
    if (!sourceFields) return;
    const drafts = new Map(sourceFields.questions.map((d) => [d.number, d.draft]));
    for (const { check, text } of lines) {
      const now = drafts.get(check.question) ?? draftFor(content.questions.find((x) => x.number === check.question)!);
      drafts.set(check.question, withLine(now, check.id, text));
    }
    updateSource({ ...sourceFields, questions: [...drafts].map(([number, draft]) => ({ number, draft })) });
  }

  useLeaveGuard(dirty, () => {
    setMsg({ tone: "danger", text: pending ? "Wait for the change to finish first." : "Save or discard your changes before leaving this page." });
  });

  useEffect(() => {
    const kept = readDraft(id, version);
    if (!canEdit || !kept) return;
    queueMicrotask(() => {
      setSelected(kept.number);
      setSide(kept.side ?? null);
      setTab("edit");
      setDraft(kept.draft);
      setFront(kept.front ?? null);
      setSource(kept.source ?? null);
      setEditingVersion(version);
      setMsg({ tone: "info", text: "We kept the changes you hadn't saved. Save or discard them." });
    });
  }, [id, version, canEdit]);

  useEffect(() => {
    keepDraft(id, dirty ? { version: editingVersion, number: selected, draft, side, front, source } : null);
  }, [id, dirty, selected, draft, side, front, source, editingVersion]);

  function began() {
    if (!draft && !front && !source) setEditingVersion(version);
    setMsg(null);
  }

  function update(next: QuestionDraft) {
    began();
    setDraft(next);
  }

  function updateFront(next: FrontDraft) {
    began();
    setFront(next);
  }

  function updateSource(next: SourceDraft) {
    began();
    setSource(next);
  }

  function discardAll() {
    setDraft(null);
    setFront(null);
    setSource(null);
    setSettled(new Set());
    setOffered(new Set());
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
        discardAll();
        setEditingVersion(result.version);
        if (edit.kind !== "restore") beforeEdit.current = selected;
        if (edit.kind === "add" || edit.kind === "bank") {
          setAdding(null);
          setSide(null);
          setSelected(edit.at ?? content.questions.length+1);
          setTab("edit");
        } else if (edit.kind === "move") {
          setSelected((was) => (was === null ? null : edit.to));
        } else if (edit.kind === "remove") {
          setSelected(Math.min(edit.number, content.questions.length-1));
        } else if (edit.kind === "restore") {
          setSelected(beforeEdit.current);
          if (beforeEdit.current === null) trigger.current?.focus();
        }
        if (edit.kind === "swap") setSwapping(false);
        setUndo(edit.kind === "restore" ? null : result);
        const text = edit.kind === "remove" ? "Question removed." : edit.kind === "move" ? "Question moved." :
          edit.kind === "bank" || edit.kind === "add" ? "Question added." :
          edit.kind === "pages" ? "Page breaks changed. Preview shows the real pages." : edit.kind === "swap" ? `Changed to “${edit.to}” everywhere.` :
          edit.kind === "restore" ? "Change undone." : "Saved. Your change is in the history.";
        setMsg({ tone: "info", text });
      } catch {
        setMsg({ tone: "danger", text: "We couldn’t confirm the save. Check your connection and try again here." });
      } finally {
        saving.current = false;
      }
    });
  }

  const list = useRef<HTMLDivElement>(null);
  const grab = useReorder(!pending, (from, to) => commit({ kind: "move", number: from, to }, version));
  const startsPage = (x: PaperContent["questions"][number]) => !content.fit && x.newPage === true;
  const starts = content.questions.filter(startsPage).map((x) => x.number);
  const breakPages = (next: number[]) => commit({ kind: "pages", starts: next, fit: false }, version);

  function moveBreak(from: number, to: number) {
    const first = content.caseStudies.length ? 1 : 2;
    if (to < first || to > content.questions.length || starts.includes(to)) return;
    refocus.current = `[data-gap="${to}"] button`;
    breakPages(starts.map((n) => (n === from ? to : n)));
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

  function beginAdding(button: HTMLElement, at?: number) {
    if (dirty || pending) return;
    trigger.current = button;
    setSelected(null);
    setSide(null);
    setEditingVersion(version);
    setMsg(null);
    setSignedOut(false);
    setAdding({ at });
  }

  function save() {
    if (!dirty) return;
    const refuse = (text: string) => setMsg({ tone: "danger", text });
    if (q && draft && original) {
      const problem = draftProblem(draft);
      if (problem) return refuse(problem);
      commit({ kind: "edit", number: q.number, draft: slimDraft(draft, original) }, editingVersion);
    } else if (front) {
      if (!front.title.trim()) return refuse("Give the paper a title.");
      commit({ kind: "front", ...front }, editingVersion);
    } else if (side?.kind === "source" && source && originalSource) {
      if (!source.title.trim()) return refuse("Give this source a title.");
      const questions = source.questions.flatMap(({ number, draft }) => {
        const was = draftFor(content.questions.find((x) => x.number === number)!);
        return changed(draft, was) ? [{ number, draft: slimDraft(draft, was) }] : [];
      });
      const { title, body, tables, figures } = source;
      commit({ kind: "source", index: side.index, questions, source: {
        title, body,
        ...(changed(tables, originalSource.tables) ? { tables } : {}),
        ...(changed(figures, originalSource.figures) ? { figures } : {}),
      } }, editingVersion);
    }
  }

  function closeEditor() {
    if (pending || dirty) return;
    discardAll();
    setSelected(null);
    setSide(null);
    const button = document.querySelector<HTMLButtonElement>(`#${place} button[aria-controls="question-editor"]`);
    (button ?? trigger.current)?.focus();
  }

  function leave() {
    if (pending) return false;
    if (dirty) {
      setMsg({ tone: "danger", text: "Save or discard your changes before moving on." });
      return false;
    }
    discardAll();
    setSignedOut(false);
    setEditingVersion(version);
    return true;
  }

  function pickSide(next: Side) {
    if (sameSide(side, next)) return true;
    if (!leave()) return false;
    setSelected(null);
    setSide(next);
    return true;
  }

  function openItem(at: number | Side, ref: ItemRef, item: Item, from: HTMLElement) {
    trigger.current = from;
    if (typeof at === "number" ? pick(at) : pickSide(at)) editItem(ref, item, from);
  }

  function tapped(event: React.MouseEvent<HTMLElement>, open: () => boolean) {
    if (!canEdit || (event.target as HTMLElement).closest("button, a, textarea, [contenteditable]") || window.getSelection()?.toString()) return;
    const block = event.currentTarget;
    const wording = (event.target as HTMLElement).closest<HTMLElement>("[data-wording]")?.dataset.wording ?? null;
    if (open()) {
      trigger.current = block.querySelector("button");
      typing.current = wording;
    }
  }

  const block = (on: boolean) => `relative -mx-3 rounded-lg px-3 py-3 transition-colors sm:-mx-6 sm:px-6 ${on ? "bg-[#e9edf7]" : canEdit ? "group cursor-pointer hover:bg-[#f4f6fa]" : ""}`;
  const opener = (name: string, on: boolean, open: () => boolean) => canEdit && (
    <button
      type="button"
      disabled={pending}
      onClick={(event) => {
        trigger.current = event.currentTarget;
        open();
      }}
      className="mb-2 ml-auto block rounded-full bg-white px-3.5 py-1.5 font-sans text-[13px] font-semibold text-ink-hover shadow-[0_0_0_1px_rgb(35_67_154/0.24),0_2px_8px_rgb(20_30_60/0.12)] hover:bg-[#f4f6fa] lg:absolute lg:bottom-full lg:right-3 lg:mb-0 lg:opacity-0 lg:group-hover:opacity-100 lg:focus-visible:opacity-100"
      aria-controls="question-editor"
      aria-expanded={on}
    >
      {name}
    </button>
  );

  function pick(n: number) {
    if (n === selected) return !pending;
    if (!leave()) return false;
    setSide(null);
    setSelected(n);
    setReasons(new Set());
    setNote("");
    setWay("same");
    setTab("edit");
    return true;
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
        <AddQuestion id={id} at={adding.at} topics={topics} defaultTopic={defaultTopic} sources={content.caseStudies.map(c => c.title)}
          pending={pending} save={edit => commit(edit, editingVersion)} close={() => { setAdding(null); setMsg(null); }}>
          {feedback}
        </AddQuestion>
      )}
      {swapping && (
        <SwapName content={content} pending={pending} save={(find, to) => commit({ kind: "swap", find, to }, version)} close={() => { setSwapping(false); setMsg(null); }}>
          {feedback}
        </SwapName>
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
          <QuestionMap questions={content.questions} colour={colour} onJump={(n) => jump(`question-${n}`)} />
        </div>
        <div className="min-w-0">
        {notice}
        <div className="mx-auto mb-4 flex max-w-[760px] flex-wrap items-center gap-2">
          <span className="mr-auto text-sm font-semibold">{content.questions.length} {content.questions.length === 1 ? "question" : "questions"} · {content.totalMarks} marks</span>
          <ButtonLink href={`/papers/${id}/preview`} variant="outline" size="sm" className="sm:hidden">Preview</ButtonLink>
          <span className="basis-full sm:hidden" />
          <ButtonLink href={`/papers/new?like=${id}`} prefetch={false} variant="ghost" className="rounded-full! px-2!" size="sm">Make another like this</ButtonLink>
          {canEdit && <Button id="add-question" variant="outline" size="sm" className="rounded-full!" disabled={pending || dirty} onClick={e => beginAdding(e.currentTarget)}>Add a question</Button>}
          {canEdit && <Button variant="outline" size="sm" className="rounded-full!" disabled={pending || dirty} onClick={() => { setMsg(null); setSwapping(true); }}>Change a name</Button>}
          {!q && !side && !adding && undo?.version === version && (
            <Button ref={undoButton} size="sm" variant="quiet" disabled={pending} onClick={() => commit({ kind: "restore", previous: undo.previous }, undo.version)}>Undo</Button>
          )}
          {!q && !side && !adding && !swapping && msg && <div className="w-full">{feedback}</div>}
        </div>
        <ViewTransition name={`paper-${id}`} share="sheet" default="none">
        <article aria-label="Question paper" className="paper-sheet mx-auto w-full max-w-[760px] min-w-0 [overflow-wrap:anywhere] px-6 py-8 text-[15px] leading-[1.55] sm:px-14 sm:py-12">
          <div id="paper-front" onClick={(event) => tapped(event, () => !sameSide(side, { kind: "front" }) && pickSide({ kind: "front" }))} className={block(side?.kind === "front")}>
            {opener("Edit title and instructions", side?.kind === "front", () => pickSide({ kind: "front" }))}
            {(({ title, instructions }: FrontDraft, on: boolean) => (
              <>
                <PaperHeader c={content} levelLabel={levelLabel} branding={branding} heading={<Words plain name="title" label="Title of the paper" max={120} value={title} on={on} pending={pending} onChange={(text) => updateFront({ title: text.replace(/\n/g, " "), instructions })} />} />
                <div className="rounded border border-[#111] p-3 text-[14px]">
                  <p className="m-0 mb-1 font-bold">Instructions to candidates</p>
                  <ul className="m-0 pl-5">
                    {instructions.map((line, i) => (
                      <li key={i}><Words plain name={`line-${i}`} label={`Instruction ${i + 1} on the page`} max={400} value={line} on={on} pending={pending} onChange={(text) => updateFront({ title, instructions: instructions.map((old, k) => (k === i ? text : old)) })} /></li>
                    ))}
                  </ul>
                </div>
              </>
            ))(side?.kind === "front" && front ? front : originalFront, canEdit && side?.kind === "front")}
          </div>
          {content.caseStudies.map((cs, i) => {
            const here: Side = { kind: "source", index: i };
            const on = sameSide(side, here);
            const shown = on && sourceFields ? sourceFields : null;
            return (
              <div key={i} id={sideId(here)} onClick={(event) => tapped(event, () => !on && pickSide(here))} className={`mt-2 ${block(on)}`}>
                {opener("Edit this source", on, () => pickSide(here))}
                <CaseStudyView
                  cs={shown ? { title: shown.title, body: shown.body, tables: shown.tables, figures: shown.figures } : cs}
                  onItem={canEdit ? (ref, item, from) => openItem(here, ref, item, from) : undefined}
                  title={<Words plain name="title" label="Title of the source" max={160} value={shown?.title ?? cs.title} on={canEdit && shown !== null} pending={pending} onChange={(title) => shown && updateSource({ ...shown, title: title.replace(/\n/g, " ") })} />}
                  paragraph={(text, k) => <Words name={`body-${k}`} label={`Paragraph ${k + 1} on the page`} max={8000} value={text} on={canEdit && shown !== null} pending={pending} onChange={(next) => shown && updateSource({ ...shown, body: shown.body.map((old, n) => (n === k ? next : old)) })} />}
                />
              </div>
            );
          })}
          <div ref={list} className={canEdit ? "mt-3 flex flex-col" : "mt-6 flex flex-col gap-2"}>
            {content.questions.map((x, i) => {
              const on = x.number === selected;
              return (
                <div key={x.number} data-row>
                {canEdit && (i > 0 || content.caseStudies.length > 0) ? (
                  <Between
                    before={x.number}
                    starts={startsPage(x)}
                    disabled={pending || dirty}
                    onAdd={(from) => beginAdding(from, x.number)}
                    onStart={(start) => breakPages(start ? [...starts, x.number] : starts.filter((n) => n !== x.number))}
                    onMove={(to) => moveBreak(x.number, to)}
                  />
                ) : null}
                <div
                  id={`question-${x.number}`}
                  onClick={(event) => tapped(event, () => !on && pick(x.number))}
                  className={block(on)}
                >
                  {canEdit && content.questions.length > 1 ? (
                    <button
                      type="button"
                      data-move
                      disabled={pending || dirty}
                      aria-label={`Move question ${x.number}. Drag it, or use the up and down arrow keys.`}
                      onPointerDown={(event) => grab(event, list.current)}
                      onKeyDown={(event) => {
                        const to = x.number + (event.key === "ArrowUp" ? -1 : event.key === "ArrowDown" ? 1 : 0);
                        if (to === x.number) return;
                        event.preventDefault();
                        if (to < 1 || to > content.questions.length) return;
                        refocus.current = `#question-${to} [data-move]`;
                        commit({ kind: "move", number: x.number, to }, version);
                      }}
                      className="absolute top-2 -left-0.5 hidden h-10 w-6 cursor-grab touch-none place-items-center rounded-md text-text-2 hover:bg-[rgb(21_23_28/0.08)] active:cursor-grabbing sm:grid pointer-fine:opacity-0 pointer-fine:group-hover:opacity-100 pointer-fine:focus-visible:opacity-100"
                    >
                      <svg width="8" height="16" viewBox="0 0 8 16" fill="currentColor" aria-hidden="true">{[2, 8, 14].flatMap((y) => [1.5, 6.5].map((cx) => <circle key={`${cx}-${y}`} cx={cx} cy={y} r="1.4" />))}</svg>
                    </button>
                  ) : null}
                  {opener(`Fix question ${x.number}`, on, () => pick(x.number))}
                  {canEdit && draftFor(x).parts.map(part => {
                    const issue = markProblem(part);
                    return issue ? <div key={part.label} className="mb-2 font-sans"><Notice>Question {x.number}{part.label} · {issue}</Notice></div> : null;
                  })}
                  <QuestionView
                    q={on && fields ? { ...x, stem: fields.stem, tables: fields.tables, figures: fields.figures } : x}
                    onItem={canEdit ? (ref, item, from) => openItem(x.number, ref, item, from) : undefined}
                    opening={(stem) => <Words name="stem" label={`Introduction to question ${x.number}`} max={6000} value={stem} on={on && canEdit} pending={pending} onChange={(text) => fields && update({ ...fields, stem: text })} />}
                    wording={(pt) => (
                      <Words
                        name={pt.label}
                        label={`Wording of question ${x.number}${x.parts.length > 1 ? ` part ${pt.label}` : ""}`}
                        value={on && fields ? fields.parts.find((p) => p.label === pt.label)?.text ?? pt.text : pt.text}
                        on={on && canEdit}
                        pending={pending}
                        onChange={(text) => fields && update({ ...fields, parts: fields.parts.map((p) => (p.label === pt.label ? { ...p, text } : p)) })}
                      />
                    )}
                    answer={(pt, blank) => (
                      <RedPen point={marked ? x.markScheme.find((m) => m.label === pt.label) : undefined} wait={Math.min(i * 130, 900)}>
                        {blank}
                      </RedPen>
                    )}
                  />
                  {marked && x.modelAnswer && <p className="red-pen whitespace-pre-line"><b>Model answer</b>{"\n"}{x.modelAnswer}</p>}
                </div>
                </div>
              );
            })}
          </div>
        </article>
        </ViewTransition>
        </div>

      <div ref={column} className="relative min-w-0">
      {canEdit && !q && !side ? <p className="m-0 text-sm text-text-2 max-lg:hidden">Tap anything on the paper to change it: the title, a source, a question, a table or a graph. Point between two questions to add one or start a new page.</p> : null}
      {canEdit && (q || side) ? (
        <aside ref={editor} id="question-editor" aria-label={q ? "Fix a question" : "Edit this part"} onKeyDown={event => {
          if (event.key === "Escape" && !dirty && !note) closeEditor();
          if (event.key !== "Tab" || window.matchMedia("(min-width: 1024px)").matches) return;
          const stops = Array.from(event.currentTarget.querySelectorAll<HTMLElement>("button, input, textarea, summary, select, a, [contenteditable]"))
            .filter(el => el.tabIndex >= 0 && !el.matches(":disabled") && el.getClientRects().length);
          if (event.target === stops[event.shiftKey ? 0 : stops.length - 1]) {
            event.preventDefault();
            stops[event.shiftKey ? stops.length - 1 : 0]?.focus();
          }
        }} style={{ ["--at" as string]: `${top}px` }} className="sw-pop fixed inset-x-0 bottom-0 z-50 flex max-h-[78dvh] min-w-0 flex-col gap-3 overflow-hidden rounded-t-[24px] bg-white p-5 shadow-[0_0_0_0.5px_rgb(21_23_28/0.1),0_16px_50px_rgb(20_30_60/0.24)] lg:sticky lg:inset-x-auto lg:top-20 lg:bottom-auto lg:mt-(--at) lg:z-10 lg:max-h-[calc(100dvh-7rem)] lg:w-[320px] lg:rounded-[22px]">
              <div className="flex items-center justify-between">
                <h2 className="m-0 text-[20px] font-[680] tracking-[-0.02em] outline-none" tabIndex={-1}>{q ? `Question ${q.number}` : side?.kind === "front" ? "Title and instructions" : "Source"}</h2>
                <Button variant="ghost" size="sm" disabled={pending || dirty} onClick={closeEditor}>
                  Done
                </Button>
              </div>
              {q && <Segmented
                label="What to do"
                value={tab}
                onChange={setTab}
                options={[
                  { value: "edit", label: "Edit" },
                  { value: "remake", label: "Remake" },
                  { value: "report", label: "Report" },
                ]}
              />}
              {feedback}
              {!dirty && undo && undo.version === version && (
                <Button ref={undoButton} className="shrink-0" variant="quiet" disabled={pending} onClick={() => commit({ kind: "restore", previous: undo.previous }, undo.version)}>Undo</Button>
              )}
              <div className="min-h-0 overflow-y-auto overscroll-contain px-1 py-1 -mx-1">
              {!q && (
                <fieldset className="m-0 flex min-w-0 flex-col gap-4 border-0 p-0" disabled={pending}>
                  <AnswerChecks checks={checks} change={changeLines} settle={(texts) => setSettled(new Set([...settled, ...texts]))} />
                  {side?.kind === "front" && <FrontFields draft={front ?? originalFront} onChange={updateFront} />}
                  {sourceFields && <SourceFields draft={sourceFields} onChange={updateSource}>{itemList}</SourceFields>}
                </fieldset>
              )}
              {q && tab === "remake" ? (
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
              {q && fields && tab === "edit" && (
                <fieldset className="m-0 flex min-w-0 flex-col gap-4 border-0 p-0" disabled={pending}>
                  <div className="grid grid-cols-3 gap-1">
                    <Button size="sm" className="px-1!" variant="quiet" aria-label={`Move question ${q.number} up`} disabled={dirty || q.number === 1}
                      onClick={() => commit({ kind: "move", number: q.number, to: q.number - 1 }, version)}>↑ Up</Button>
                    <Button size="sm" className="px-1!" variant="quiet" aria-label={`Move question ${q.number} down`} disabled={dirty || q.number === content.questions.length}
                      onClick={() => commit({ kind: "move", number: q.number, to: q.number + 1 }, version)}>↓ Down</Button>
                    <Button size="sm" className="px-1! text-danger-ink!" variant="ghost" aria-label={`Remove question ${q.number}`} disabled={dirty || content.questions.length === 1}
                      onClick={() => commit({ kind: "remove", number: q.number }, version)}>Remove</Button>
                  </div>
                  {content.questions.length === 1 && <p className="m-0 text-[13px] text-text-2">Add another question before removing this one.</p>}
                  <AnswerChecks checks={checks} change={changeLines} settle={(texts) => setSettled(new Set([...settled, ...texts]))} />
                  <QuestionFields draft={fields} onChange={update}>{itemList}</QuestionFields>
                </fieldset>
              )}
              {q && tab === "report" ? (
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
              {q && !dirty && (
                <div className="shrink-0 border-t border-line pt-3">
                  <Button variant="ghost" size="sm" className="w-full" disabled={pending} onClick={() => keep(q.number)}>Save to question bank</Button>
                </div>
              )}
              {checks.length > 0 && <p className="m-0 shrink-0 text-[13px] font-semibold text-warn-ink">{checks.length} {checks.length === 1 ? "line" : "lines"} still to check</p>}
              {dirty && (
                <div className="flex shrink-0 gap-2 border-t border-line pt-3">
                  <Button disabled={pending || !dirty} onClick={save} className="flex-1">{pending ? "Saving…" : "Save changes"}</Button>
                  {dirty && <Button variant="ghost" disabled={pending} onClick={discardAll}>Discard</Button>}
                </div>
              )}
        </aside>
      ) : null}
      {itemEditor}
      </div>
      </div>
    </>
  );
}
