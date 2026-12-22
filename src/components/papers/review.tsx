"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { editWording, remake, report } from "@/app/actions/papers";
import { Button } from "@/components/ui/button";
import { Notice, Textarea } from "@/components/ui/field";
import { Segmented } from "@/components/ui/segmented";
import type { PaperContent } from "@/lib/papers/types";
import { CaseStudies, PaperHeader, QuestionView } from "./paper-view";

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
}: {
  id: string;
  content: PaperContent;
  levelLabel: string;
  branding: { schoolName?: string | null; crest?: string | null; crestOnPapers?: boolean } | null;
  canEdit: boolean;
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
  const trigger = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (selected === null) return;
    const active = editor.current?.querySelector<HTMLButtonElement>('[role="radio"][aria-checked="true"]');
    active?.focus({ preventScroll: true });
    editor.current?.scrollIntoView({ block: "nearest" });
  }, [selected]);

  function closeEditor() {
    if (pending) return;
    setSelected(null);
    trigger.current?.focus();
  }

  function pick(n: number) {
    if (pending) return;
    setSelected(n);
    setMsg(null);
    setDraft({});
    setReasons(new Set());
    setNote("");
    setWay("same");
    setTab("remake");
  }

  return (
    <div className="grid min-w-0 grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
      <article aria-label="Question paper" className="paper-sheet min-w-0 [overflow-wrap:anywhere] px-6 py-8 text-[15px] leading-[1.55] sm:px-12 sm:py-11">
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
          {content.questions.map((x) => {
            const on = x.number === selected;
            return (
              <div
                key={x.number}
                className={`-mx-3 rounded-lg px-3 py-3 ${on ? "bg-ink-soft shadow-[inset_3px_0_0_#23439A]" : ""} ${canEdit ? "group relative" : ""}`}
              >
                {canEdit ? (
                  <button
                    type="button"
                    disabled={pending}
                    onClick={event => { trigger.current = event.currentTarget; pick(x.number); }}
                    className="mb-2 ml-auto block rounded-xl bg-white px-3 py-2 font-sans text-[13px] font-semibold text-ink-hover shadow-[inset_0_0_0_1px_rgb(35_67_154/0.24)] hover:bg-ink-soft"
                    aria-controls="question-editor"
                    aria-expanded={on}
                    aria-label={`Fix question ${x.number}`}
                  >
                    Fix question {x.number}
                  </button>
                ) : null}
                <QuestionView q={x} />
              </div>
            );
          })}
        </div>
      </article>

      {canEdit ? (
        <aside ref={editor} id="question-editor" aria-label="Fix a question" onKeyDown={event => {
          if (event.key === "Escape" && !Object.keys(draft).length && !note) closeEditor();
        }} className="flex min-w-0 scroll-mt-24 scroll-mb-24 flex-col gap-4 rounded-[26px] bg-white p-5 shadow-md lg:sticky lg:top-24 lg:max-h-[calc(100dvh-7rem)] lg:overflow-y-auto">
          {!q ? (
            <>
              <h2 className="m-0 text-[20px] font-[680] tracking-[-0.02em]">Check every question</h2>
              <p className="m-0 text-text-2">Read the paper through before it goes out. Choose Fix on a question to remake it, report it or change its wording.</p>
            </>
          ) : (
            <>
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
                    disabled={pending || Object.keys(draft).length === 0}
                    onClick={() =>
                      start(async () => {
                        const result = await editWording(id, q.number, Object.entries(draft).map(([label, text]) => ({
                          label, text, expected: q.parts.find(part => part.label === label)?.text,
                        })));
                        if ("error" in result && result.error) {
                          setMsg({ tone: "danger", text: result.error });
                          return;
                        }
                        setDraft({});
                        setMsg({ tone: "info", text: "Saved. Your change is in the history." });
                      })
                    }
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
            </>
          )}
        </aside>
      ) : null}
    </div>
  );
}
