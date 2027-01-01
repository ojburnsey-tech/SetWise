"use client";

import { forgetPhone, savePhone } from "@/app/actions/phone";
import { attempt } from "@/lib/trouble";

export type NoticeState = "unsupported" | "blocked" | "off" | "on";

const able = () => typeof window !== "undefined" && "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;

async function current() {
  const worker = await navigator.serviceWorker.getRegistration("/");
  return (await worker?.pushManager.getSubscription()) ?? null;
}

const keyBytes = (text: string) => Uint8Array.from(atob(text.replace(/-/g, "+").replace(/_/g, "/")), (letter) => letter.charCodeAt(0));

function sameKey(subscription: PushSubscription, key: string) {
  const used = subscription.options.applicationServerKey;
  if (!used) return true;
  const mine = new Uint8Array(used);
  const wanted = keyBytes(key);
  return mine.length === wanted.length && mine.every((byte, i) => byte === wanted[i]);
}

export async function noticeState(): Promise<NoticeState> {
  if (!able()) return "unsupported";
  if (Notification.permission === "denied") return "blocked";
  return Notification.permission === "granted" && (await current()) ? "on" : "off";
}

export async function turnOnNotices(key: string): Promise<{ state: NoticeState; error?: string }> {
  if (!able()) return { state: "unsupported" };
  const allowed = await Notification.requestPermission();
  if (allowed === "denied") return { state: "blocked" };
  if (allowed !== "granted") return { state: "off" };
  try {
    const worker = await navigator.serviceWorker.ready;
    const old = await worker.pushManager.getSubscription();
    if (old && !sameKey(old, key)) await old.unsubscribe();
    const subscription = await worker.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: keyBytes(key) });
    const saved = await savePhone(JSON.parse(JSON.stringify(subscription)));
    if (saved.error) {
      await subscription.unsubscribe();
      return { state: "off", error: saved.error };
    }
    return { state: "on" };
  } catch {
    return { state: "off", error: "Notifications couldn't be turned on. Check your connection, then try again." };
  }
}

export async function turnOffNotices() {
  if (!able()) return true;
  const subscription = await current().catch(() => null);
  if (!subscription) return true;
  const told = await attempt(() => forgetPhone(subscription.endpoint));
  await subscription.unsubscribe().catch(() => false);
  return told;
}

export async function renewNotices() {
  if (!able() || Notification.permission !== "granted") return;
  const subscription = await current().catch(() => null);
  if (subscription) await savePhone(JSON.parse(JSON.stringify(subscription))).catch(() => null);
}
