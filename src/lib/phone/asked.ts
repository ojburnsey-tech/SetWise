"use client";

const PLACE = "setwise:asked";
const LIFE_MS = 15 * 60 * 1000;

export type Asked = { email: string; next: string };

export function keepAsked(asked: Asked) {
  try {
    localStorage.setItem(PLACE, JSON.stringify({ ...asked, at: Date.now() }));
  } catch {
    return;
  }
}

export function readAsked(now = Date.now()): Asked | null {
  try {
    const kept = JSON.parse(localStorage.getItem(PLACE) ?? "null") as (Asked & { at: number }) | null;
    if (!kept || typeof kept.email !== "string" || typeof kept.next !== "string" || !(now - kept.at < LIFE_MS)) {
      localStorage.removeItem(PLACE);
      return null;
    }
    return { email: kept.email, next: /^\/(?![\\/])/.test(kept.next) ? kept.next : "/dashboard" };
  } catch {
    return null;
  }
}

export function forgetAsked() {
  try {
    localStorage.removeItem(PLACE);
  } catch {
    return;
  }
}
