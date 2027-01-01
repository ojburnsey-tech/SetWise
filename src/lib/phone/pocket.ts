"use client";

import type { Pocket } from "./types";

const STORE = "setwise-pocket";
const KEY = "/pocket.json";
export const POCKET_EVENT = "setwise:pocket";

const usable = () => typeof window !== "undefined" && "caches" in window;
const changed = () => window.dispatchEvent(new Event(POCKET_EVENT));
let running: Promise<void> | null = null;
let era = 0;

export async function readPocket(): Promise<Pocket | null> {
  if (!usable()) return null;
  try {
    const kept = await (await caches.open(STORE)).match(KEY);
    const pocket = kept ? ((await kept.json()) as Pocket) : null;
    return pocket && Array.isArray(pocket.papers) ? pocket : null;
  } catch {
    return null;
  }
}

export async function emptyPocket() {
  era++;
  if (!usable()) return;
  try {
    await caches.delete(STORE);
  } catch {
    return;
  } finally {
    changed();
  }
}

async function fill() {
  const began = era;
  const now = await readPocket();
  const response = await fetch(`/api/phone/papers?have=${encodeURIComponent(now?.version ?? "")}`, { cache: "no-store" }).catch(() => null);
  if (!response) return;
  if (response.status === 401) return emptyPocket();
  if (!response.ok || began !== era) return;
  const pocket = response.status === 204 ? now && { ...now, savedAt: new Date().toISOString() } : ((await response.json()) as Pocket);
  if (!pocket || began !== era) return;
  try {
    await (await caches.open(STORE)).put(KEY, new Response(JSON.stringify(pocket), { headers: { "content-type": "application/json" } }));
  } catch {
    return;
  }
  if (began !== era) await caches.delete(STORE);
  changed();
}

export function fillPocket() {
  if (!usable()) return Promise.resolve();
  running ??= fill().finally(() => {
    running = null;
  });
  return running;
}
