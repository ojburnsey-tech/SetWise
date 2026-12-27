"use client";

import { startTransition, useEffect, useEffectEvent, useMemo, useRef, useState } from "react";
import { latestPaper, savePaperEdit, type PaperNow } from "@/app/actions/edit-paper";
import { questionKey, type PaperContent, type PaperKind } from "@/lib/papers/types";
import { keepDraft, readDraft } from "@/lib/studio/kept-draft";
import { begin, placeOf, printOf, rebase, savedDraft, todoFor, type Draft, type Entries } from "@/lib/studio/pending";
import type { PaperEdit } from "@/lib/studio/revise";
import { readTrouble } from "@/lib/trouble";

type Why = "refused" | "changed" | "same" | "failed" | "offline" | "signedOut" | "stale" | "held";
export type Outcome = { ok: true } | { ok: false; why: Why; text: string };
export type SaveStatus = { kind: "idle" | "saved" | "saving" | "offline" | "failed" | "signedOut" | "held" | "refused" | "clash"; text?: string; place?: string };
export type Clash = { place: string; gone: boolean };
type Job = { version: string; token: string; edit: PaperEdit; join: boolean; label: string; field?: string; reply?: ReturnType<typeof savePaperEdit> };
type Step = { id: string; label: string };
type Steps = { past: Step[]; future: Step[] };

const PAUSE = 700;
const LONGEST_WAIT = 4000;
const SAME_STEP = 12_000;
const LONGEST_STEP = 60_000;
const MOST_STEPS = 100;
const LONGEST_SAVE = 20_000;
const NO_STEPS: Steps = { past: [], future: [] };
const RETRY = new Set(["offline", "failed", "signedOut"]);
const TEXT = {
  offline: "You’re offline. Your changes are kept here and will save when you’re back.",
  failed: "That hasn’t saved yet. We’ll keep trying.",
  changed: "This paper had changed somewhere else. It’s up to date now, so try that again.",
};

const SLOW = new Error("Slow save");

function inTime<T>(reply: Promise<T>) {
  let timer = 0;
  const late = new Promise<never>((_, reject) => { timer = window.setTimeout(() => reject(SLOW), LONGEST_SAVE); });
  return Promise.race([reply, late]).finally(() => window.clearTimeout(timer));
}

export function usePaperSaver({ id, version, contentVersion, content, kind, enabled, active, onTurn, onRenumber, onKind }: PaperNow & {
  id: string;
  enabled: boolean;
  active: string | null;
  onTurn: (before: PaperContent, after: PaperContent) => void;
  onRenumber: (from: number, to: number | null) => void;
  onKind: (now: PaperKind, was: PaperKind) => void;
}) {
  const [head, setHead] = useState<(PaperNow & { seen: string[] }) | null>(null);
  const live: PaperNow = useMemo(() => (head?.seen.includes(version) ? head : { version, contentVersion, content, kind }), [head, version, contentVersion, content, kind]);
  const [entries, setEntries] = useState<Entries>({});
  const [status, setStatus] = useState<SaveStatus>({ kind: "idle" });
  const [steps, setSteps] = useState<Steps>(NO_STEPS);
  const [clash, setClash] = useState<Clash | null>(null);

  const box = useRef({
    truth: { version, contentVersion, content, kind } as PaperNow,
    seen: [version],
    entries: {} as Entries,
    steps: NO_STEPS,
    clash: null as Clash | null,
    here: null as string | null,
    last: null as { field: string; at: number; began: number } | null,
    unsure: null as Job | null,
    line: Promise.resolve() as Promise<unknown>,
    turning: Promise.resolve() as Promise<unknown>,
    flushing: null as Promise<boolean> | null,
    busy: 0,
    timer: 0,
    waiting: 0,
    tries: 0,
    typing: false,
    rush: false,
    status: "idle" as SaveStatus["kind"],
    active,
    channel: null as BroadcastChannel | null,
  });

  const tell = (next: SaveStatus) => {
    box.current.status = next.kind;
    setStatus(next);
  };
  const write = (next: Entries) => {
    box.current.entries = next;
    setEntries(next);
    keepDraft(id, next);
  };
  const setTrail = (next: Steps) => {
    box.current.steps = next;
    setSteps(next);
  };
  const flag = (next: Clash | null) => {
    box.current.clash = next;
    setClash(next);
  };
  const forget = () => {
    box.current.here = null;
    box.current.last = null;
    setTrail(NO_STEPS);
  };

  function shed() {
    const b = box.current;
    const unsaved = Object.entries(b.entries).filter(([, entry]) => todoFor(b.truth.content, entry));
    if (unsaved.length !== Object.keys(b.entries).length) write(Object.fromEntries(unsaved));
  }

  function adopt(now: PaperNow) {
    const b = box.current;
    if (now.kind !== b.truth.kind) onKind(now.kind, b.truth.kind);
    b.truth = now;
    if (!b.seen.includes(now.version)) b.seen = [...b.seen, now.version];
    const { seen } = b;
    startTransition(() => setHead({ ...now, seen }));
  }

  function renumber(from: Entries, to: Entries) {
    for (const entry of Object.values(from)) {
      if (entry.kind !== "question" || placeOf(entry) !== box.current.active) continue;
      const now = Object.values(to).find((other) => other.kind === "question" && other.key === entry.key);
      if (now?.kind === "question" && now.number !== entry.number) onRenumber(entry.number, now.number);
    }
  }

  function refit() {
    const before = box.current.entries;
    const fitted = rebase(before, box.current.truth.content);
    renumber(before, fitted.entries);
    write(fitted.entries);
    flag(fitted.clash);
    if (fitted.clash) tell({ kind: "clash", place: fitted.clash.place });
    return !fitted.clash;
  }

  async function pull(): Promise<Outcome> {
    let now: Awaited<ReturnType<typeof latestPaper>>;
    try {
      now = await latestPaper(id);
    } catch (error) {
      return missed(error);
    }
    if ("error" in now) return { ok: false, why: now.why, text: now.error };
    if (now.version === box.current.truth.version) return { ok: true };
    const open = box.current.active;
    const key = open?.startsWith("question-") ? box.current.truth.content.questions.find((q) => `question-${q.number}` === open) : null;
    shed();
    adopt(now);
    forget();
    if (key && !box.current.entries[open!]) {
      const place = now.content.questions.find((q) => questionKey(q) === questionKey(key));
      if (place?.number !== key.number) onRenumber(key.number, place?.number ?? null);
    }
    return { ok: true };
  }

  function missed(error: unknown): Outcome {
    if (readTrouble(error).signedOut) return { ok: false, why: "signedOut", text: readTrouble(error).text };
    return navigator.onLine ? { ok: false, why: "failed", text: TEXT.failed } : { ok: false, why: "offline", text: TEXT.offline };
  }

  function note(job: Job, previous: string, saved: string) {
    const b = box.current;
    if (job.edit.kind === "restore") return;
    if (saved !== b.here) {
      setTrail({ past: [...b.steps.past, { id: b.here ?? previous, label: job.label }].slice(-MOST_STEPS), future: [] });
      b.here = saved;
    }
    const at = Date.now();
    b.last = job.field ? { field: job.field, at, began: job.join && b.last ? b.last.began : at } : null;
  }

  async function attempt(job: Job): Promise<Outcome & { previous?: string }> {
    const b = box.current;
    b.busy++;
    try {
      job.reply ??= savePaperEdit(id, job.version, job.token, job.edit, job.join);
      const result = await inTime(job.reply);
      b.unsure = null;
      if ("error" in result) return { ok: false, why: result.why, text: result.error };
      const { previous, saved, ...now } = result;
      if (!job.field) shed();
      adopt(now);
      note(job, previous, saved);
      b.channel?.postMessage(now.version);
      return { ok: true, previous };
    } catch (error) {
      if (error !== SLOW) job.reply = undefined;
      b.unsure = job;
      return missed(error);
    } finally {
      b.busy--;
    }
  }

  async function post(edit: PaperEdit, label: string, field?: string): Promise<Outcome & { previous?: string }> {
    const b = box.current;
    if (b.unsure) {
      const job = b.unsure;
      const settled = await attempt(job);
      if (!settled.ok && RETRY.has(settled.why)) return settled;
      const same = JSON.stringify(job.edit) === JSON.stringify(edit);
      if (settled.ok && job.edit.kind === "restore" && !same) forget();
      if (same) return settled;
      if (settled.ok) {
        if (!job.field) refit();
        return { ok: false, why: "stale", text: "" };
      }
    }
    const { last } = b;
    const join = Boolean(field && last?.field === field && Date.now() - last.at < SAME_STEP && Date.now() - last.began < LONGEST_STEP);
    return attempt({ version: b.truth.version, token: crypto.randomUUID(), edit, join, label, field });
  }

  function run(edit: PaperEdit, label: string, field?: string) {
    const next = box.current.line.then(() => post(edit, label, field));
    box.current.line = next.catch(() => {});
    return next;
  }

  function later() {
    const b = box.current;
    window.clearTimeout(b.timer);
    b.timer = window.setTimeout(() => void flush(), Math.min(30_000, 2000 * 2 ** b.tries++));
  }

  async function settle(): Promise<boolean> {
    const b = box.current;
    await null;
    try {
      for (;;) {
        if (b.clash) return false;
        let next: { place: string; todo: Extract<NonNullable<ReturnType<typeof todoFor>>, { edit: PaperEdit }> } | null = null;
        let stuck: SaveStatus | null = null;
        const kept: Entries = {};
        for (const [place, entry] of Object.entries(b.entries)) {
          const todo = todoFor(b.truth.content, entry);
          if (todo || place === b.active) kept[place] = entry;
          if (!todo) continue;
          if ("problem" in todo) stuck ??= { kind: "held", text: todo.problem, place };
          else if (entry.refused?.value === JSON.stringify(entry.value)) stuck ??= { kind: "refused", text: entry.refused.text, place };
          else next ??= { place, todo };
        }
        if (Object.keys(kept).length !== Object.keys(b.entries).length) write(kept);
        if (!next) {
          b.waiting = 0;
          b.tries = 0;
          if (stuck) {
            tell(stuck);
            return false;
          }
          if (Object.keys(b.entries).length) keepDraft(id, null);
          if (b.status !== "idle") tell({ kind: "saved" });
          return true;
        }
        if (!navigator.onLine) {
          tell({ kind: "offline", text: TEXT.offline });
          return false;
        }
        const { place, todo } = next;
        const sent = JSON.stringify(b.entries[place].value);
        if (b.status !== "failed" && b.status !== "offline") tell({ kind: "saving" });
        const result = await run(todo.edit, todo.label, todo.field);
        const entry = b.entries[place];
        if (result.ok || result.why === "same") {
          b.tries = 0;
          b.waiting = 0;
          if (entry) {
            const was = savedDraft(b.truth.content, entry);
            write({ ...b.entries, [place]: { ...entry, acked: sent, base: was ? printOf(was) : entry.base } });
          }
          if (b.typing && !b.rush) return false;
          continue;
        }
        if (result.why === "stale") continue;
        if (result.why === "changed") {
          const pulled = await pull();
          if (pulled.ok) {
            if (refit()) continue;
            return false;
          }
          tell({ kind: RETRY.has(pulled.why) ? (pulled.why as SaveStatus["kind"]) : "refused", text: pulled.text, place });
          if (RETRY.has(pulled.why)) later();
          return false;
        }
        if (result.why === "refused") {
          if (entry) write({ ...b.entries, [place]: { ...entry, refused: { value: sent, text: result.text } } });
          continue;
        }
        tell({ kind: result.why as SaveStatus["kind"], text: result.text, place });
        later();
        return false;
      }
    } finally {
      b.flushing = null;
      b.rush = false;
    }
  }

  function flush(now = true): Promise<boolean> {
    const b = box.current;
    window.clearTimeout(b.timer);
    b.typing = false;
    if (now) b.rush = true;
    return (b.flushing ??= settle());
  }

  function edit(draft: Draft) {
    const b = box.current;
    const place = placeOf(draft);
    const now = Date.now();
    write({ ...b.entries, [place]: b.entries[place] ? { ...b.entries[place], ...draft } : begin(b.truth.content, draft) });
    b.waiting ||= now;
    if (b.status === "idle" || b.status === "saved" || b.status === "held" || b.status === "refused") tell({ kind: "saving" });
    window.clearTimeout(b.timer);
    b.typing = true;
    b.timer = window.setTimeout(() => {
      if (b.flushing) void b.flushing.then(() => flush(false));
      else void flush(false);
    }, Math.max(0, Math.min(PAUSE, b.waiting + LONGEST_WAIT - now)));
  }

  function drop(place: string) {
    const rest = { ...box.current.entries };
    delete rest[place];
    write(rest);
    if (box.current.clash?.place === place) flag(null);
    if (!box.current.clash && refit()) void flush();
  }

  function keepMine() {
    const b = box.current;
    const entry = b.clash && b.entries[b.clash.place];
    if (!entry) return;
    const was = savedDraft(b.truth.content, entry);
    if (!was) return;
    write({ ...b.entries, [placeOf(entry)]: { ...entry, base: printOf(was) } });
    if (refit()) void flush();
  }

  async function act(edit: PaperEdit, label: string): Promise<Outcome> {
    if (!(await flush())) return { ok: false, why: "held", text: "" };
    tell({ kind: "saving" });
    let result = await run(edit, label);
    if (!result.ok && result.why === "stale") result = await run(edit, label);
    if (result.ok) {
      write({});
      tell({ kind: "saved" });
      return result;
    }
    tell({ kind: "saved" });
    if (result.why === "changed") {
      const pulled = await pull();
      return pulled.ok ? { ok: false, why: "changed", text: TEXT.changed } : pulled;
    }
    return { ok: false, why: result.why, text: result.why === "failed" ? "We couldn’t confirm that change. Check your connection and try again." : result.text };
  }

  async function turn(back: boolean): Promise<Outcome & { label?: string }> {
    const b = box.current;
    if (!(await flush())) {
      const { place, held } = { place: b.active, held: b.status === "held" || b.status === "refused" };
      if (back && held && place && b.entries[place]) {
        drop(place);
        return { ok: true };
      }
      return { ok: false, why: "held", text: "" };
    }
    const target = (back ? b.steps.past : b.steps.future).at(-1);
    if (!target) return { ok: true };
    const before = b.truth.content;
    tell({ kind: "saving" });
    const result = await run({ kind: "restore", previous: target.id, step: true }, "");
    if (!result.ok) {
      tell({ kind: "saved" });
      if (result.why === "changed") {
        await pull();
        return { ok: false, why: "changed", text: TEXT.changed };
      }
      return { ok: false, why: result.why, text: result.why === "failed" ? "We couldn’t confirm that. Check your connection and try again." : result.text };
    }
    const other = { id: b.here ?? result.previous!, label: target.label };
    setTrail(back ? { past: b.steps.past.slice(0, -1), future: [...b.steps.future, other] } : { past: [...b.steps.past, other], future: b.steps.future.slice(0, -1) });
    b.here = target.id;
    b.last = null;
    const { content: after } = b.truth;
    startTransition(() => {
      write({});
      onTurn(before, after);
    });
    tell({ kind: "saved" });
    return { ok: true, label: target.label };
  }

  function step(back: boolean) {
    const next = box.current.turning.then(() => turn(back));
    box.current.turning = next.catch(() => {});
    return next;
  }

  const clean = () => !box.current.clash && Object.values(box.current.entries).every((entry) => !todoFor(box.current.truth.content, entry));
  const refresh = useEffectEvent(async () => {
    if (!enabled || box.current.busy || !clean()) return;
    const was = box.current.truth.version;
    if ((await pull()).ok && box.current.truth.version !== was) refit();
  });
  const again = useEffectEvent(() => {
    if (RETRY.has(box.current.status)) void flush();
  });
  const settleNow = useEffectEvent(() => {
    if (enabled) void flush();
  });
  const arrived = useEffectEvent((now: PaperNow) => {
    const b = box.current;
    if (b.busy || b.seen.includes(now.version)) return;
    shed();
    b.seen = [...b.seen, now.version];
    b.truth = now;
    forget();
    if (Object.keys(b.entries).length) refit();
  });
  const reopen = useEffectEvent(() => {
    const kept = enabled && !Object.keys(box.current.entries).length ? readDraft(id) : null;
    if (!kept) return;
    write(kept);
    if (!refit()) return;
    if (Object.keys(box.current.entries).length) {
      tell({ kind: "saving" });
      void flush();
    }
  });

  useEffect(() => { box.current.active = active; }, [active]);
  useEffect(() => arrived({ version, contentVersion, content, kind }), [version, contentVersion, content, kind]);

  useEffect(() => {
    if (!enabled) return;
    const b = box.current;
    queueMicrotask(() => reopen());
    const abort = new AbortController();
    const { signal } = abort;
    let hidden = 0;
    window.addEventListener("online", () => again(), { signal });
    window.addEventListener("focus", () => again(), { signal });
    window.addEventListener("pagehide", () => settleNow(), { signal });
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        hidden = Date.now();
        settleNow();
        return;
      }
      again();
      if (hidden && Date.now() - hidden > 60_000) void refresh();
    }, { signal });
    const channel = typeof BroadcastChannel === "undefined" ? null : new BroadcastChannel(`setwise:paper:${id}`);
    b.channel = channel;
    if (channel) channel.onmessage = (event) => { if (!b.seen.includes(event.data)) void refresh(); };
    return () => {
      abort.abort();
      settleNow();
      channel?.close();
      b.channel = null;
    };
  }, [id, enabled]);

  const dirty = Object.values(entries).some((entry) => todoFor(live.content, entry));
  const now = () => box.current.truth;
  return { live, now, entries, status, steps, clash, dirty, edit, drop, keepMine, flush, act, undo: () => step(true), redo: () => step(false) };
}
