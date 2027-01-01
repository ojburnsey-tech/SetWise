"use client";

import { useEffect, useRef, useState } from "react";
import { TOAST_EVENT, type Toast } from "@/lib/toast";

export function Toasts() {
  const [shown, setShown] = useState<{ toast: Toast; key: number; leaving: boolean } | null>(null);
  const timer = useRef(0);
  const count = useRef(0);

  function leave(after: number) {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      setShown((now) => now && { ...now, leaving: true });
      timer.current = window.setTimeout(() => setShown(null), 180);
    }, after);
  }

  useEffect(() => {
    const show = (event: Event) => {
      const toast = (event as CustomEvent<Toast | null>).detail;
      window.clearTimeout(timer.current);
      if (!toast) return setShown(null);
      setShown({ toast, key: ++count.current, leaving: false });
      leave(toast.action || toast.tone ? 9000 : 4500);
    };
    window.addEventListener(TOAST_EVENT, show);
    return () => {
      window.removeEventListener(TOAST_EVENT, show);
      window.clearTimeout(timer.current);
    };
  }, []);

  const hold = () => window.clearTimeout(timer.current);
  return (
    <div role="status" aria-live="polite" className="pointer-events-none fixed inset-x-3 bottom-[calc(92px+env(safe-area-inset-bottom))] z-[80] flex justify-center md:bottom-5 print:hidden">
      {shown ? (
        <div key={shown.key} onPointerEnter={hold} onFocus={hold} onPointerLeave={() => leave(3000)} onBlur={() => leave(3000)}
          className={`sw-toast pointer-events-auto flex max-w-[520px] items-center gap-3 rounded-full bg-[#1b1e25] py-2 pr-2 pl-5 text-[15px] text-white shadow-[0_12px_36px_rgb(20_30_60/0.32)] ${shown.leaving ? "sw-toast-out" : ""}`}>
          <span className="min-w-0 py-1.5 pr-3">{shown.toast.text}</span>
          {shown.toast.action ? (
            <button type="button" className="sw-press h-9 shrink-0 rounded-full bg-white/16 px-4 font-semibold hover:bg-white/24"
              onClick={() => {
                const { action } = shown.toast;
                window.clearTimeout(timer.current);
                setShown(null);
                action?.run();
              }}>
              {shown.toast.action.label}
            </button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
