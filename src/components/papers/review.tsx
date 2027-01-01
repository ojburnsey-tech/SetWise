"use client";

import { useRouter } from "next/navigation";
import { startTransition, ViewTransition, useEffect, useEffectEvent, useLayoutEffect, useMemo, useRef, useState, useTransition } from "react";
import { remake, report } from "@/app/actions/papers";
import { Button, ButtonLink } from "@/components/ui/button";
import { Notice, Textarea } from "@/components/ui/field";
import { Segmented } from "@/components/ui/segmented";
import { calm } from "@/lib/motion";
import { useItems } from "@/components/figures/use-items";
import type { Item, ItemRef, ItemSet } from "@/lib/figures/items";
import { lastCheck, type Finding } from "@/lib/papers/last-check";
import { caseStudyFor, KIND_LABEL, QUIZ_MARKS, questionKey, type PaperContent, type PaperKind } from "@/lib/papers/types";
import { plainWords } from "@/lib/papers/wording";
import { printPaper } from "@/lib/print-paper";
import { keepQuestion } from "@/app/actions/question-bank";
import { draftFor, frontDraftFor, markProblem, sourceDraftFor, type FrontDraft, type QuestionDraft, type SourceDraft } from "@/lib/studio/editing";
import { answersToCheck, changesIn, withLine } from "@/lib/studio/keep-up";
import { changedPlace, todoFor, type Side } from "@/lib/studio/pending";
import type { PaperEdit } from "@/lib/studio/revise";
import { showToast } from "@/lib/toast";
import { caughtTrouble } from "@/lib/trouble";
import { useLeaveGuard } from "@/lib/use-leave-guard";
import { AddQuestion } from "./add-question";
import { AnswerChecks, type NewLine } from "./answer-checks";
import { FrontFields, SourceFields } from "./place-fields";
import { QuestionFields } from "./question-fields";
import { Between } from "./between";
import { MoreMenu } from "./more-menu";
import { CheckPill, LastCheck } from "./last-check";
import { PaperBar } from "./paper-bar";
import { CaseStudyView, PaperHeader, QuestionView } from "./paper-view";
import { QuestionMap } from "./question-map";
import { RedPen } from "./red-pen";
import { RichText } from "./rich-text";
import { ClashCard, SaveState, UndoRedo } from "./save-state";
import { SwapName } from "./swap-name";
import { usePaperSaver } from "./use-paper-saver";
import { useReorder } from "./use-reorder";
import { useSheet } from "./use-sheet";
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
  content: incoming,
  kind,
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
  kind: PaperKind;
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
  const [side, setSide] = useState<Side | null>(null);
  const [opened, setOpened] = useState<{ place: string; content: PaperContent } | null>(null);
  const [settled, setSettled] = useState<ReadonlySet<string>>(new Set());
  const [offered, setOffered] = useState<ReadonlySet<string>>(new Set());
  const [adding, setAdding] = useState<{ at?: number } | null>(null);
  const [swapping, setSwapping] = useState(false);
  const [checking, setChecking] = useState<"look" | "print" | null>(null);
  const [looking, setLooking] = useState(false);
  const [signedOut, setSignedOut] = useState(false);
  const [said, setSaid] = useState("");
  const acting = useRef(false);
  const kindNote = useRef("");
  const retry = useRef<{ input: string; token: string } | null>(null);
  const router = useRouter();

  const place = selected !== null ? `question-${selected}` : side ? sideId(side) : null;
  const saver = usePaperSaver({ id, version, contentVersion, content: incoming, kind, enabled: canEdit, active: place, onTurn: turned, onRenumber: (from, to) => setSelected((was) => (was === from ? to : was)), onKind: kindChanged });
  const { live, entries, status, steps, clash, dirty } = saver;
  const { content } = live;
  const q = content.questions.find((x) => x.number === selected);
  const mine = (at: string) => (looking && clash?.place === at ? undefined : entries[at]);
  const questionDraft = (number: number) => { const entry = mine(`question-${number}`); return entry?.kind === "question" ? entry.value : null; };
  const draft = q ? questionDraft(q.number) : null;
  const frontEntry = mine("paper-front");
  const front = frontEntry?.kind === "front" ? frontEntry.value : null;
  const sourceDraft = (index: number) => { const entry = mine(`source-${index}`); return entry?.kind === "source" ? entry.value : null; };
  const source = side?.kind === "source" ? sourceDraft(side.index) : null;

  const refocus = useRef<string | null>(null);
  const editor = useRef<HTMLElement>(null);
  const trigger = useRef<HTMLElement>(null);
  const column = useRef<HTMLDivElement>(null);
  const typing = useRef<string | null>(null);
  const [top, setTop] = useState(0);
  const [marked, setMarked] = useState(false);
  const hasScheme = content.questions.some((x) => x.markScheme.length);

  const { grab: grabSheet, sink } = useSheet(editor, canEdit && place !== null, () => closeEditor());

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
    if (trigger.current?.id === "add-question" || (window.matchMedia("(max-width: 1023px)").matches && typing.current === null)) jump(place);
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

  function jump(id: string) {
    const block = document.getElementById(id);
    if (!block) return;
    window.scrollTo({ top: block.getBoundingClientRect().top + window.scrollY - 120, behavior: calm() ? "auto" : "smooth" });
  }

  const original = q ? draftFor(q) : null;
  const fields = draft ?? original;
  const originalFront = frontDraftFor(content);
  const originalSource = side?.kind === "source" && content.caseStudies[side.index] ? sourceDraftFor(content.caseStudies[side.index]) : null;
  const sourceFields = originalSource && (source ?? originalSource);
  const asked = side?.kind === "source" ? content.questions.filter((x) => caseStudyFor(content, x) === side.index) : [];
  const items: ItemSet | null = fields ? { tables: fields.tables ?? [], figures: fields.figures ?? {} } : sourceFields && { tables: sourceFields.tables, figures: sourceFields.figures };
  const { edit: editItem, editor: itemEditor, list: itemList } = useItems(canEdit ? items : null, (next) => {
    setSettled(new Set());
    if (fields) update({ ...fields, ...next });
    else if (sourceFields) updateSource({ ...sourceFields, ...next });
  });

  const baseline = opened && opened.place === place ? opened.content : content;
  const baseQuestion = (number: number) => {
    const now = content.questions.find((x) => x.number === number);
    return now && baseline.questions.find((x) => questionKey(x) === questionKey(now));
  };
  const wasQuestion = q && baseQuestion(q.number);
  const wasSource = side?.kind === "source" ? baseline.caseStudies[side.index] : null;
  const wasFields = wasQuestion && draftFor(wasQuestion);
  const wasSourceFields = wasSource && sourceDraftFor(wasSource);
  const checks = wasFields && fields
    ? answersToCheck(changesIn(wasFields, fields), fields, wasFields, { settled, offered }).map((check) => ({ ...check, question: q!.number }))
    : wasSourceFields && sourceFields
      ? asked.flatMap((x) => {
          const from = baseQuestion(x.number);
          const was = draftFor(from ?? x);
          const now = sourceFields.questions.find((d) => d.number === x.number)?.draft ?? draftFor(x);
          return answersToCheck(changesIn(wasSourceFields, sourceFields), now, was, { settled, offered }).map((check) => ({ ...check, question: x.number }));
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

  useLeaveGuard(dirty, (link) => {
    const to = link.href;
    void saver.flush().then((ok) => {
      if (!ok) return showToast({ text: "Your last change hasn’t saved yet.", tone: "problem", action: { label: "Leave anyway", run: () => go(to) } });
      go(to);
    });
  });

  function go(to: string) {
    const url = new URL(to);
    if (url.origin === window.location.origin) router.push(url.pathname + url.search + url.hash);
    else window.location.assign(to);
  }

  function began() {
    setMsg(null);
    if (place && opened?.place !== place) {
      setOpened({ place, content });
      setSettled(new Set());
      setOffered(new Set());
    }
  }

  function update(next: QuestionDraft) {
    if (!q) return;
    began();
    saver.edit({ kind: "question", number: q.number, key: questionKey(q), value: next });
  }

  function updateFront(next: FrontDraft) {
    began();
    saver.edit({ kind: "front", value: next });
  }

  function updateSource(next: SourceDraft) {
    if (side?.kind !== "source") return;
    began();
    saver.edit({ kind: "source", index: side.index, value: next });
  }

  function kindChanged(now: PaperKind, was: PaperKind) {
    const name = KIND_LABEL[now].toLowerCase();
    kindNote.current = was === "quiz" ? `This is now a ${name}, because a quick quiz stops at ${QUIZ_MARKS} marks.` : was === "mock" ? `This is now a ${name}, because a full mock has the same marks as the live exam.` : `This is a ${name} again.`;
    window.setTimeout(() => {
      if (kindNote.current) showToast({ text: kindNote.current });
      kindNote.current = "";
    }, 500);
  }

  function reset() {
    setOpened(null);
    setSettled(new Set());
    setOffered(new Set());
    setMsg(null);
  }

  function turned(before: PaperContent, after: PaperContent) {
    reset();
    const at = changedPlace(before, after);
    setSelected((was) => (was === null ? null : at?.startsWith("question-") ? Number(at.slice(9)) : was > after.questions.length ? null : was));
    if (at) window.setTimeout(() => show(at), 60);
  }

  function show(at: string) {
    const block = document.getElementById(at);
    if (!block) return;
    const { top, bottom } = block.getBoundingClientRect();
    if (top > window.innerHeight - 140 || bottom < 120) jump(at);
    block.classList.remove("sw-changed");
    void block.offsetWidth;
    block.classList.add("sw-changed");
    window.setTimeout(() => block.classList.remove("sw-changed"), 1200);
  }

  async function step(back: boolean) {
    const result = back ? await saver.undo() : await saver.redo();
    if (!result.ok) {
      if (result.text) showToast({ text: result.text, tone: "problem" });
      return;
    }
    if (result.label) setSaid(`${back ? "Undone" : "Redone"}: ${result.label}`);
  }

  const keys = useEffectEvent((event: KeyboardEvent) => {
    const key = event.key.toLowerCase();
    if (!canEdit || !(event.metaKey || event.ctrlKey) || event.altKey || (key !== "z" && key !== "y") || document.querySelector("dialog[open], [data-quick-look]")) return;
    const back = key === "z" && !event.shiftKey;
    const field = (event.target as HTMLElement).closest?.("input, textarea, [contenteditable]");
    if (!field) {
      event.preventDefault();
      void step(back);
      return;
    }
    let worked = false;
    const heard = () => { worked = true; };
    field.addEventListener("input", heard, { once: true });
    window.setTimeout(() => {
      field.removeEventListener("input", heard);
      if (!worked) void step(back);
    }, 30);
  });
  useEffect(() => {
    const listen = (event: KeyboardEvent) => keys(event);
    window.addEventListener("keydown", listen);
    return () => window.removeEventListener("keydown", listen);
  }, []);

  function commit(edit: PaperEdit, label: string, done: string, after?: () => void) {
    if (pending || acting.current) return;
    acting.current = true;
    setMsg(null);
    setSignedOut(false);
    start(async () => {
      try {
        const result = await saver.act(edit, label);
        startTransition(() => {
          if (result.ok) {
            reset();
            after?.();
            const also = kindNote.current;
            kindNote.current = "";
            showToast({ text: also ? `${done.replace(/\.$/, "")}. ${also}` : done, action: { label: "Undo", run: () => void step(true) } });
            return;
          }
          setSignedOut(result.why === "signedOut");
          const text = result.why === "held" ? "Finish or undo the change you’re making first." : result.text;
          if (adding || swapping || place) setMsg({ tone: "danger", text });
          else showToast({ text, tone: "problem" });
        });
      } finally {
        acting.current = false;
      }
    });
  }

  const list = useRef<HTMLDivElement>(null);
  const grab = useReorder(!pending, (from, to) => move(from, to));
  function move(from: number, to: number) {
    commit({ kind: "move", number: from, to }, `moving question ${from}`, `Question ${from} is now question ${to}`, () => setSelected((was) => (was === null ? null : to)));
  }
  const startsPage = (x: PaperContent["questions"][number]) => !content.fit && x.newPage === true;
  const starts = content.questions.filter(startsPage).map((x) => x.number);
  const breakPages = (next: number[]) => commit({ kind: "pages", starts: next, fit: false }, "the page breaks", "Page breaks changed. Preview shows the real pages.");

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
        if (!(await saver.flush())) return setMsg({ tone: "danger", text: "Finish the change you’re making first." });
        const result = await keepQuestion(id, saver.now().contentVersion, number);
        setMsg(result?.error ? { tone: "danger", text: result.error } : { tone: "info", text: result?.message ?? "Saved." });
      } catch (e) {
        setMsg({ tone: "danger", text: explain(e) });
      }
    });
  }

  function beginAdding(button: HTMLElement, at?: number) {
    if (pending || !leave()) return;
    trigger.current = button;
    setSelected(null);
    setSide(null);
    setMsg(null);
    setSignedOut(false);
    setAdding({ at });
  }

  function unfinished() {
    const entry = place ? entries[place] : null;
    const todo = entry && todoFor(content, entry);
    return todo && "problem" in todo ? todo.problem : entry?.refused?.value === JSON.stringify(entry?.value) ? entry?.refused?.text ?? null : null;
  }

  async function closeEditor() {
    if (!leave()) return false;
    const from = place;
    await sink();
    setSelected(null);
    setSide(null);
    const button = document.querySelector<HTMLButtonElement>(`#${from} button[aria-controls="question-editor"]`);
    (button ?? trigger.current)?.focus({ preventScroll: true });
    return true;
  }

  function leave() {
    if (pending) return false;
    if (unfinished() || (clash && clash.place === place)) {
      document.querySelector("[data-unfinished]")?.animate([{ transform: "translateX(0)" }, { transform: "translateX(-6px)" }, { transform: "translateX(5px)" }, { transform: "translateX(0)" }], { duration: calm() ? 0 : 260 });
      return false;
    }
    void saver.flush();
    reset();
    setSignedOut(false);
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

  const findings = useMemo(() => (canEdit ? lastCheck(content) : []), [canEdit, content]);
  const trust = (number: number) => commit({ kind: "trust", number }, `checking question ${number}`, `Question ${number} marked as checked`);

  async function print() {
    if (!(await saver.flush())) return showToast({ text: "Finish or save your last change before printing.", tone: "problem" });
    setChecking(null);
    void printPaper(id);
  }

  function askToPrint() {
    if (findings.length) setChecking("print");
    else void print();
  }

  function goTo(finding: Finding) {
    setChecking(null);
    const at: Side | null = finding.place === "paper-front" ? { kind: "front" } : finding.place.startsWith("source-") ? { kind: "source", index: Number(finding.place.slice(7)) } : null;
    trigger.current = null;
    if (finding.answer) setMarked(true);
    if (at ? !pickSide(at) : !pick(finding.number!)) return;
    window.setTimeout(() => show(finding.place), 80);
  }

  function askRemake(number: number) {
    setChecking(null);
    if (!pick(number)) return;
    setTab("report");
    setReasons(new Set(["Wrong fact"]));
    window.setTimeout(() => jump(`question-${number}`), 80);
  }

  const past = steps.past.at(-1)?.label;
  const future = steps.future.at(-1)?.label;
  const stuck = unfinished();
  const trouble = status.kind === "offline" || status.kind === "failed" || status.kind === "signedOut" ? status : null;
  const clashed = clash ? entries[clash.place] : undefined;
  const clashName = clashed?.kind === "question" ? `Question ${clashed.number}` : clashed?.kind === "source" ? "This source" : "The title and instructions";
  const clashWords = clashed?.kind === "question" ? [clashed.value.stem ?? "", ...clashed.value.parts.flatMap((part) => [part.text, ...part.guidance]), clashed.value.modelAnswer].map(plainWords).filter(Boolean).join("\n\n")
    : clashed?.kind === "source" ? [clashed.value.title, ...clashed.value.body].map(plainWords).join("\n\n") : clashed?.kind === "front" ? [clashed.value.title, ...clashed.value.instructions].join("\n") : "";
  const history = (className: string) => canEdit && <UndoRedo className={className} past={past} future={future} busy={pending} undo={() => void step(true)} redo={() => void step(false)} />;

  const feedback = (
    <>
      {stuck && (
        <div data-unfinished className="flex shrink-0 items-center gap-2 rounded-2xl bg-warn-bg py-2 pr-2 pl-3.5 text-sm text-warn-ink">
          <span className="min-w-0 flex-1" role="status">{stuck}</span>
          <Button size="sm" variant="ghost" onClick={() => place && saver.drop(place)}>Put it back</Button>
        </div>
      )}
      {trouble && <Notice>{trouble.text}{trouble.kind === "signedOut" ? <> <a href="/sign-in" target="_blank" rel="noreferrer" className="font-semibold underline">Sign in in another tab</a></> : null}</Notice>}
      {msg && <Notice tone={msg.tone}>{msg.text}</Notice>}
      {signedOut && <a href="/sign-in" target="_blank" rel="noreferrer" className="font-semibold underline">Sign in in another tab</a>}
    </>
  );

  return (
    <>
      {adding && (
        <AddQuestion id={id} at={adding.at} topics={topics} defaultTopic={defaultTopic} sources={content.caseStudies.map(c => c.title)}
          pending={pending} save={edit => commit(edit, "adding a question", "Question added", () => {
            setAdding(null);
            setSide(null);
            setTab("edit");
            if (edit.kind === "add" || edit.kind === "bank") setSelected(edit.at ?? content.questions.length + 1);
          })} close={() => { setAdding(null); setMsg(null); }}>
          {feedback}
        </AddQuestion>
      )}
      {swapping && (
        <SwapName content={content} pending={pending} save={(find, to) => commit({ kind: "swap", find, to }, `changing “${find}”`, `Changed to “${to}” everywhere`, () => setSwapping(false))} close={() => { setSwapping(false); setMsg(null); }}>
          {feedback}
        </SwapName>
      )}
      {clash && clashed && (
        <ClashCard clash={clash} name={clashName} words={clashWords} looking={looking} look={setLooking}
          mine={() => { setLooking(false); saver.keepMine(); }}
          theirs={() => { setLooking(false); reset(); saver.drop(clash.place); }} />
      )}
      {checking && (
        <LastCheck findings={findings} printing={checking === "print"} go={goTo} trust={trust} remake={askRemake} print={() => void print()} close={() => setChecking(null)} />
      )}
      <p className="sr-only" role="status">{said}</p>
      <PaperBar {...bar} crowded>
        <SaveState status={status} className="max-lg:hidden" />
        {history("max-md:hidden")}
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
        {menu.length ? <MoreMenu groups={menu} actions={canEdit ? [{ label: "Print", run: askToPrint }, { label: "Print the mark scheme", run: () => void saver.flush().then((ok) => { if (ok) void printPaper(id, "markscheme"); }) }] : []} /> : null}
        {canEdit ? <ButtonLink href={`/papers/${id}/share`} variant="quiet" className="h-10! rounded-full! px-4! text-sm! max-sm:hidden">Share</ButtonLink> : null}
        {canEdit ? <Button variant="quiet" className="h-10! rounded-full! px-4! text-sm! max-lg:hidden" onClick={askToPrint}>Print</Button> : null}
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
          {canEdit && <SaveState status={status} className="lg:hidden" />}
          {history("md:hidden -my-1")}
          {canEdit && <CheckPill findings={findings} open={() => setChecking("look")} />}
          <ButtonLink href={`/papers/${id}/preview`} variant="outline" size="sm" className="sm:hidden">Preview</ButtonLink>
          <span className="basis-full sm:hidden" />
          <ButtonLink href={`/papers/new?like=${id}`} prefetch={false} variant="ghost" className="rounded-full! px-2!" size="sm">Make another like this</ButtonLink>
          {canEdit && <Button id="add-question" variant="outline" size="sm" className="rounded-full!" disabled={pending} onClick={e => beginAdding(e.currentTarget)}>Add a question</Button>}
          {canEdit && <Button variant="outline" size="sm" className="rounded-full!" disabled={pending} onClick={() => { setMsg(null); setSwapping(true); }}>Change a name</Button>}
          {!q && !side && !adding && !swapping && (msg || trouble) && <div className="w-full">{feedback}</div>}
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
            ))(front ?? originalFront, canEdit && side?.kind === "front")}
          </div>
          {content.caseStudies.map((cs, i) => {
            const here: Side = { kind: "source", index: i };
            const on = sameSide(side, here);
            const shown = on && sourceFields ? sourceFields : sourceDraft(i);
            return (
              <div key={i} id={sideId(here)} onClick={(event) => tapped(event, () => !on && pickSide(here))} className={`mt-2 ${block(on)}`}>
                {opener("Edit this source", on, () => pickSide(here))}
                <CaseStudyView
                  cs={shown ? { title: shown.title, body: shown.body, tables: shown.tables, figures: shown.figures } : cs}
                  onItem={canEdit ? (ref, item, from) => openItem(here, ref, item, from) : undefined}
                  title={<Words plain name="title" label="Title of the source" max={160} value={shown?.title ?? cs.title} on={canEdit && on} pending={pending} onChange={(title) => shown && updateSource({ ...shown, title: title.replace(/\n/g, " ") })} />}
                  paragraph={(text, k) => <Words name={`body-${k}`} label={`Paragraph ${k + 1} on the page`} max={8000} value={text} on={canEdit && on} pending={pending} onChange={(next) => shown && updateSource({ ...shown, body: shown.body.map((old, n) => (n === k ? next : old)) })} />}
                />
              </div>
            );
          })}
          <div ref={list} className={canEdit ? "mt-3 flex flex-col" : "mt-6 flex flex-col gap-2"}>
              {content.questions.map((x, i) => {
              const own = questionDraft(x.number);
              const on = x.number === selected;
              return (
                <div key={x.number} data-row>
                {canEdit && (i > 0 || content.caseStudies.length > 0) ? (
                  <Between
                    before={x.number}
                    starts={startsPage(x)}
                    disabled={pending}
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
                      disabled={pending}
                      aria-label={`Move question ${x.number}. Drag it, or use the up and down arrow keys.`}
                      onPointerDown={(event) => grab(event, list.current)}
                      onKeyDown={(event) => {
                        const to = x.number + (event.key === "ArrowUp" ? -1 : event.key === "ArrowDown" ? 1 : 0);
                        if (to === x.number) return;
                        event.preventDefault();
                        if (to < 1 || to > content.questions.length) return;
                        refocus.current = `#question-${to} [data-move]`;
                        move(x.number, to);
                      }}
                      className="absolute top-2 -left-0.5 hidden h-10 w-6 cursor-grab touch-none place-items-center rounded-md text-text-2 hover:bg-[rgb(21_23_28/0.08)] active:cursor-grabbing sm:grid pointer-fine:opacity-0 pointer-fine:group-hover:opacity-100 pointer-fine:focus-visible:opacity-100"
                    >
                      <svg width="8" height="16" viewBox="0 0 8 16" fill="currentColor" aria-hidden="true">{[2, 8, 14].flatMap((y) => [1.5, 6.5].map((cx) => <circle key={`${cx}-${y}`} cx={cx} cy={y} r="1.4" />))}</svg>
                    </button>
                  ) : null}
                  {opener(`Fix question ${x.number}`, on, () => pick(x.number))}
                  {canEdit && (own ?? draftFor(x)).parts.map(part => {
                    const issue = markProblem(part);
                    return issue ? <div key={part.label} className="mb-2 font-sans"><Notice>Question {x.number}{part.label} · {issue}</Notice></div> : null;
                  })}
                  <QuestionView
                    q={own ? { ...x, stem: own.stem, tables: own.tables, figures: own.figures } : x}
                    onItem={canEdit ? (ref, item, from) => openItem(x.number, ref, item, from) : undefined}
                    opening={(stem) => <Words name="stem" label={`Introduction to question ${x.number}`} max={6000} value={own?.stem ?? stem} on={on && canEdit} pending={pending} onChange={(text) => fields && update({ ...fields, stem: text })} />}
                    wording={(pt) => (
                      <Words
                        name={pt.label}
                        label={`Wording of question ${x.number}${x.parts.length > 1 ? ` part ${pt.label}` : ""}`}
                        value={own?.parts.find((p) => p.label === pt.label)?.text ?? pt.text}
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
                  {canEdit && (x.check?.state === "doubt" || x.check?.state === "unchecked") ? (
                    <div className="mt-3 grid gap-2.5 rounded-2xl bg-warn-bg p-3.5 font-sans text-sm text-warn-ink">
                      <p className="m-0">{x.check.state === "doubt" ? <><b>Check this answer.</b> When we answered this question a second time, we didn’t agree with the mark scheme.</> : <><b>Not double-checked.</b> Our second check couldn’t finish on this question, so read its mark scheme before you use it.</>}</p>
                      {x.check.notes?.length ? <ul className="m-0 grid gap-1 pl-4.5">{x.check.notes.map((line) => <li key={line}>{line}</li>)}</ul> : null}
                      <div className="flex flex-wrap gap-2">
                        <Button size="sm" variant="outline" disabled={pending} onClick={() => trust(x.number)}>The answer is right</Button>
                        <Button size="sm" variant="ghost" disabled={pending} onClick={() => { setMarked(true); pick(x.number); }}>Edit it</Button>
                        <Button size="sm" variant="ghost" disabled={pending} onClick={() => askRemake(x.number)}>Remake for free</Button>
                      </div>
                    </div>
                  ) : null}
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
          if (event.key === "Escape" && !note) void closeEditor();
          if (event.key !== "Tab" || window.matchMedia("(min-width: 1024px)").matches) return;
          const stops = Array.from(event.currentTarget.querySelectorAll<HTMLElement>("button, input, textarea, summary, select, a, [contenteditable]"))
            .filter(el => el.tabIndex >= 0 && !el.matches(":disabled") && el.getClientRects().length);
          if (event.target === stops[event.shiftKey ? 0 : stops.length - 1]) {
            event.preventDefault();
            stops[event.shiftKey ? stops.length - 1 : 0]?.focus();
          }
        }} style={{ ["--at" as string]: `${top}px` }} className="sw-panel fixed inset-x-0 bottom-0 z-50 flex max-h-[78dvh] min-w-0 flex-col gap-3 overflow-clip rounded-t-[24px] bg-white px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] shadow-[0_0_0_0.5px_rgb(21_23_28/0.1),0_16px_50px_rgb(20_30_60/0.24)] max-lg:will-change-transform lg:sticky lg:inset-x-auto lg:top-20 lg:bottom-auto lg:mt-(--at) lg:z-10 lg:max-h-[calc(100dvh-7rem)] lg:w-[320px] lg:rounded-[22px]">
              <div onPointerDown={grabSheet} className="-mx-5 shrink-0 touch-none px-5 pt-2 max-lg:cursor-grab lg:pt-5">
              <div aria-hidden="true" className="mx-auto mb-2 h-1.5 w-10 rounded-full bg-[rgb(21_23_28/0.18)] lg:hidden" />
              <div className="flex items-center gap-2">
                <h2 className="m-0 text-[20px] font-[680] tracking-[-0.02em] outline-none" tabIndex={-1}>{q ? `Question ${q.number}` : side?.kind === "front" ? "Title and instructions" : "Source"}</h2>
                <SaveState status={status} className="mr-auto max-lg:pl-1 lg:hidden" />
                <span className="max-lg:hidden lg:mr-auto" />
                {history("md:hidden -my-1")}
                <Button variant="ghost" size="sm" disabled={pending} onClick={() => void closeEditor()}>
                  Done
                </Button>
              </div>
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
              <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-1 py-1 -mx-1">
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
                    disabled={pending}
                    onClick={() =>
                      start(async () => {
                        setMsg(null);
                        if (!(await saver.flush())) return setMsg({ tone: "danger", text: "Finish the change you’re making first." });
                        const now = saver.now().version;
                        const input = JSON.stringify(["remake", q.number, way, now]);
                        if (retry.current?.input !== input) retry.current = { input, token: crypto.randomUUID() };
                        const r = await remake(id, q.number, way, retry.current.token, now).then((answer) => {
                          retry.current = null;
                          return answer;
                        }, (e) => ({ error: explain(e) }));
                        if (!r?.error) reset();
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
                    <Button size="sm" className="px-1!" variant="quiet" aria-label={`Move question ${q.number} up`} disabled={q.number === 1}
                      onClick={() => move(q.number, q.number - 1)}>↑ Up</Button>
                    <Button size="sm" className="px-1!" variant="quiet" aria-label={`Move question ${q.number} down`} disabled={q.number === content.questions.length}
                      onClick={() => move(q.number, q.number + 1)}>↓ Down</Button>
                    <Button size="sm" className="px-1! text-danger-ink!" variant="ghost" aria-label={`Remove question ${q.number}`} disabled={content.questions.length === 1}
                      onClick={() => commit({ kind: "remove", number: q.number }, `removing question ${q.number}`, `Question ${q.number} removed`, () => setSelected(Math.min(q.number, content.questions.length - 1)))}>Remove</Button>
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
                    disabled={pending || reasons.size === 0}
                    onClick={() =>
                      start(async () => {
                        if (!(await saver.flush())) return setMsg({ tone: "danger", text: "Finish the change you’re making first." });
                        const r = await report(id, q.number, [...reasons], note, true, saver.now().version).catch(e => ({ error: explain(e) }));
                        if (!r?.error) {
                          setReasons(new Set());
                          setNote("");
                          reset();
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
              {q && (
                <div className="shrink-0 border-t border-line pt-3">
                  <Button variant="ghost" size="sm" className="w-full" disabled={pending} onClick={() => keep(q.number)}>Save to question bank</Button>
                </div>
              )}
              {checks.length > 0 && <p className="m-0 shrink-0 text-[13px] font-semibold text-warn-ink">{checks.length} {checks.length === 1 ? "line" : "lines"} still to check</p>}
        </aside>
      ) : null}
      {itemEditor}
      </div>
      </div>
    </>
  );
}
