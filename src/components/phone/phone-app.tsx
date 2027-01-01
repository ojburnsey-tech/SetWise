"use client";

import { useEffect, useEffectEvent, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import { isInstalled, useInstalled } from "@/lib/phone/installed";
import { renewNotices } from "@/lib/phone/notices";
import { fillPocket } from "@/lib/phone/pocket";

const AWAY_MS = 2 * 60 * 1000;
const REFILL_MS = 60 * 1000;
const LISTS = ["/dashboard", "/library"];

export function PhoneApp() {
  const path = usePathname();
  const router = useRouter();
  const installed = useInstalled();
  const filled = useRef(0);
  const left = useRef(0);

  const refill = useEffectEvent(() => {
    if (!isInstalled() || !navigator.onLine || Date.now() - filled.current < REFILL_MS) return;
    filled.current = Date.now();
    void fillPocket();
  });
  const back = useEffectEvent(() => {
    if (document.visibilityState === "hidden") {
      left.current = Date.now();
      return;
    }
    if (isInstalled() && left.current && Date.now() - left.current > AWAY_MS && LISTS.includes(path)) router.refresh();
    refill();
  });

  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register(`/sw.js?v=${process.env.NEXT_PUBLIC_BUILD}`, { scope: "/", updateViaCache: "none" }).catch(() => null);
  }, []);

  useEffect(() => {
    if (!installed) return;
    void navigator.storage?.persist?.().catch(() => false);
    void renewNotices();
  }, [installed]);

  useEffect(() => {
    refill();
  }, [path, installed]);

  useEffect(() => {
    const listen = () => back();
    document.addEventListener("visibilitychange", listen);
    window.addEventListener("online", listen);
    return () => {
      document.removeEventListener("visibilitychange", listen);
      window.removeEventListener("online", listen);
    };
  }, []);

  return null;
}
