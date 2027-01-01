"use client";

import { useSyncExternalStore } from "react";
import { isApple } from "@/lib/platform";

type InstallPrompt = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: "accepted" | "dismissed" }> };

let waiting: InstallPrompt | null = null;
const listeners = new Set<() => void>();
const tell = () => listeners.forEach((run) => run());

if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    waiting = event as InstallPrompt;
    tell();
  });
  window.addEventListener("appinstalled", () => {
    waiting = null;
    tell();
  });
}

function subscribe(run: () => void) {
  listeners.add(run);
  const mode = window.matchMedia("(display-mode: standalone)");
  mode.addEventListener("change", run);
  return () => {
    listeners.delete(run);
    mode.removeEventListener("change", run);
  };
}

export function isInstalled() {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(display-mode: standalone)").matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;
}

export function isIPhone() {
  if (typeof navigator === "undefined") return false;
  return /iphone|ipad|ipod/i.test(navigator.userAgent) || (isApple() && navigator.maxTouchPoints > 1);
}

export function useInstalled() {
  return useSyncExternalStore(subscribe, isInstalled, () => false);
}

export function useInstallPrompt() {
  return useSyncExternalStore(subscribe, () => waiting !== null, () => false);
}

export async function askToInstall() {
  const prompt = waiting;
  if (!prompt) return false;
  waiting = null;
  await prompt.prompt();
  const { outcome } = await prompt.userChoice;
  tell();
  return outcome === "accepted";
}
