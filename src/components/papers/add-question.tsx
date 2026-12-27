import { useEffect, useRef, useState, type ReactNode } from "react";
import { questionsForPaper } from "@/app/actions/edit-paper";
import { Button } from "@/components/ui/button";
import { Input, inputClass, Notice } from "@/components/ui/field";
import { Segmented } from "@/components/ui/segmented";
import { blankPart, type QuestionDraft } from "@/lib/studio/editing";
import type { PaperEdit } from "@/lib/studio/revise";
import { plainWords } from "@/lib/papers/wording";
import { searchBank, type BankItem } from "@/lib/studio/types";
import { useItems } from "@/components/figures/use-items";
import { useLeaveGuard } from "@/lib/use-leave-guard";
import { QuestionFields } from "./question-fields";

type Props = {
  id: string;
  at?: number;
  topics: string[];
  defaultTopic: string;
  sources: string[];
  pending: boolean;
  children: ReactNode;
  save: (edit: PaperEdit) => void;
  close: () => void;
};

export function AddQuestion({ id, at, topics, defaultTopic, sources, pending, children, save, close }: Props) {
  const box = useRef<HTMLDialogElement>(null);
  const [mode, setMode] = useState("write");
  const [topic, setTopic] = useState(topics.includes(defaultTopic) ? defaultTopic : topics[0]);
  const [source, setSource] = useState(-1);
  const [bank, setBank] = useState<BankItem[] | null>();
  const [query, setQuery] = useState("");
  const [draft, setDraft] = useState<QuestionDraft>({ parts: [blankPart(0)], modelAnswer: "" });
  const [discard, setDiscard] = useState(false);
  const { editor, list } = useItems({ tables: draft.tables ?? [], figures: draft.figures ?? {} }, items => { setDraft({ ...draft, ...items }); setDiscard(false); });
  const dirty = draft.parts.some(p => p.text || p.guidance.some(Boolean) || p.levels.length) || draft.modelAnswer || draft.stem || draft.tables?.length || Object.keys(draft.figures ?? {}).length;
  useLeaveGuard(Boolean(dirty), () => setDiscard(true));
  function dismiss() {
    if (pending) return;
    if (dirty && !discard) setDiscard(true);
    else close();
  }
  useEffect(() => {
    const dialog = box.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  async function loadBank() {
    setBank(undefined);
    try {
      setBank(await questionsForPaper(id));
    } catch {
      setBank(null);
    }
  }
  const matches = bank ? searchBank(bank, query) : [];
  return (
    <dialog ref={box} aria-labelledby="add-heading" onCancel={e => { e.preventDefault(); dismiss(); }}
      className="sw-pop m-auto max-h-[90dvh] w-[min(94vw,540px)] max-w-none overflow-hidden rounded-[22px] border-0 bg-white p-0 text-text shadow-xl backdrop:bg-black/30 open:flex open:flex-col">
      <div className="flex shrink-0 items-center justify-between gap-2 px-5 pt-4">
        <h2 className="m-0 text-xl font-semibold" id="add-heading">{at ? `Add a question before question ${at}` : "Add a question"}</h2>
        <Button size="sm" variant="ghost" disabled={pending} onClick={dismiss}>{discard ? "Discard and close" : "Cancel"}</Button>
      </div>
      <div className="grid shrink-0 gap-2 px-5 py-3">
        <Segmented label="Question source" value={mode} onChange={value => {
          setMode(value);
          if (value === "bank" && !bank) void loadBank();
        }} options={[{ value: "write", label: "Write my own" }, { value: "bank", label: "Question bank" }]} />
        {discard && <Notice>Your draft will be lost. Choose Discard and close to leave it.</Notice>}
        {children}
      </div>
      <div className="min-h-0 overflow-y-auto overscroll-contain px-5 py-2">
        {mode === "bank" ? (
          <div className="grid gap-3 pb-4">
            {bank === undefined ? <p role="status">Finding questions for this unit…</p> : bank === null ? (
              <Button variant="outline" onClick={loadBank}>Try loading your bank again</Button>
            ) : !bank.length ? <p>No saved questions for this unit yet. Write your own or save one from another paper.</p> : (
              <>
                <Input type="search" aria-label="Find a saved question" placeholder="Search wording, topics or tags" value={query} onChange={e => setQuery(e.target.value)} />
                {!matches.length && <Button variant="quiet" onClick={() => setQuery("")}>Clear search</Button>}
                {matches.map(item => (
                  <button key={item.id} type="button" disabled={pending} onClick={() => save({ kind: "bank", saved: item.id, at })}
                    className="sw-press grid gap-1 rounded-xl border border-line p-3 text-left text-sm [overflow-wrap:anywhere] hover:bg-ink-soft">
                    <span className="font-semibold text-ink">Add question · {item.marks} {item.marks === 1 ? "mark" : "marks"}</span>
                    <span>{item.texts.join(" ")}</span>
                    <span className="text-text-2">{[item.context, ...item.tags].filter(Boolean).join(" · ")}</span>
                  </button>
                ))}
              </>
            )}
          </div>
        ) : (
          <fieldset className="m-0 grid min-w-0 gap-4 border-0 p-0 pb-4" disabled={pending}>
            <label className="grid min-w-0 gap-1 text-sm font-semibold">
              Topic
              <select className={inputClass} value={topic} onChange={e => setTopic(e.target.value)}>
                {topics.map(t => <option key={t}>{t}</option>)}
              </select>
            </label>
            {sources.length > 0 && (
              <label className="grid min-w-0 gap-1 text-sm font-semibold">
                Source
                <select className={inputClass} value={source} onChange={e => setSource(Number(e.target.value))}>
                  <option value={-1}>No source needed</option>
                  {sources.map((title,i) => <option key={i} value={i}>{title}</option>)}
                </select>
              </label>
            )}
            <QuestionFields draft={draft} onChange={next => { setDraft(next); setDiscard(false); }}>{list}</QuestionFields>
            <div className="flex flex-wrap gap-1">
              <Button variant="outline" disabled={draft.parts.length >= 26} onClick={() => setDraft({ ...draft, parts: [...draft.parts, blankPart(draft.parts.length)] })}>Add a part</Button>
              {draft.parts.length > 1 && <Button variant="ghost" onClick={() => setDraft({ ...draft, parts: draft.parts.slice(0, -1) })}>Remove last part</Button>}
            </div>
          </fieldset>
        )}
      </div>
      {mode === "write" && (
        <div className="grid shrink-0 border-t border-line p-4">
          <Button disabled={pending || draft.parts.some(p => !plainWords(p.text).trim())} onClick={() => save({ kind: "add", topic, source, draft, at })}>
            {pending ? "Adding…" : "Add to paper"}
          </Button>
        </div>
      )}
      {editor}
    </dialog>
  );
}
