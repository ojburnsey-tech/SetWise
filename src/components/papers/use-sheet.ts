"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, type PointerEvent as Press, type RefObject } from "react";
import { project, rubber, spring, tracker } from "@/lib/motion";

const PHONE = "(max-width: 1023px)";
const HALF = 0.54;
const GAP = 68;

const room = () => window.visualViewport?.height ?? window.innerHeight;

function stops() {
  const tall = Math.max(260, room() - GAP);
  return { half: Math.min(tall, Math.max(300, room() * HALF)), tall };
}

export function useSheet(sheetRef: RefObject<HTMLElement | null>, open: boolean, onClose: () => Promise<boolean> | boolean) {
  const now = useRef({ height: 0, down: 0, stop: () => {}, tall: false });
  const close = useRef(onClose);
  useEffect(() => { close.current = onClose; });

  const paint = useCallback(() => {
    const el = sheetRef.current;
    if (!el) return;
    const view = window.visualViewport;
    el.style.height = `${now.current.height}px`;
    el.style.maxHeight = "none";
    el.style.bottom = `${view ? Math.max(0, window.innerHeight - view.height - view.offsetTop) : 0}px`;
    el.style.transform = now.current.down ? `translate3d(0, ${now.current.down}px, 0)` : "";
  }, [sheetRef]);

  const glide = useCallback((height: number, velocity = 0) => {
    const from = { ...now.current };
    const reach = height - (from.height - from.down);
    now.current.stop();
    if (Math.abs(reach) < 0.5) {
      Object.assign(now.current, { height, down: 0, stop: () => {} });
      return paint();
    }
    now.current.stop = spring(from.height - from.down, height, (shown) => {
      now.current.height = Math.max(shown, Math.min(from.height, height));
      now.current.down = now.current.height - shown;
      paint();
    }, { velocity, response: 0.34, damping: velocity ? 0.86 : 1, done: () => {
      now.current.height = height;
      now.current.down = 0;
      paint();
    } });
  }, [paint]);

  const sink = useCallback((velocity = 0) => new Promise<void>((done) => {
    if (!window.matchMedia(PHONE).matches || !sheetRef.current) return done();
    now.current.stop();
    now.current.stop = spring(now.current.down, now.current.height + 24, (down) => {
      now.current.down = down;
      paint();
    }, { velocity, response: 0.3, done });
  }), [paint, sheetRef]);

  useLayoutEffect(() => {
    const el = sheetRef.current;
    if (!open || !el) return;
    const phone = window.matchMedia(PHONE);
    const abort = new AbortController();
    const { signal } = abort;
    const fit = () => {
      if (!phone.matches) {
        now.current.stop();
        for (const name of ["height", "max-height", "bottom", "transform"]) el.style.removeProperty(name);
        return;
      }
      glide(now.current.tall ? stops().tall : stops().half);
    };
    if (phone.matches) {
      now.current = { height: stops().half, down: stops().half, stop: () => {}, tall: false };
      paint();
      glide(stops().half);
    }
    phone.addEventListener("change", fit, { signal });
    window.visualViewport?.addEventListener("resize", fit, { signal });
    window.visualViewport?.addEventListener("scroll", () => { if (phone.matches) paint(); }, { signal });
    el.addEventListener("focusin", (event) => {
      if (!phone.matches || !(event.target as HTMLElement).matches("input, textarea, [contenteditable]")) return;
      now.current.tall = true;
      glide(stops().tall);
    }, { signal });
    return () => {
      abort.abort();
      now.current.stop();
    };
  }, [open, sheetRef, glide, paint]);

  function grab(event: Press<HTMLElement>) {
    if (!window.matchMedia(PHONE).matches || event.button !== 0 || (event.target as HTMLElement).closest("button, a, input")) return;
    now.current.stop();
    const start = event.clientY;
    const from = now.current.height - now.current.down;
    const speed = tracker();
    const abort = new AbortController();
    const { signal } = abort;
    const { half, tall } = stops();
    event.currentTarget.setPointerCapture(event.pointerId);
    const shownAt = (y: number) => {
      const shown = from + start - y;
      return shown > tall ? tall + rubber(shown - tall, tall) : shown;
    };
    window.addEventListener("pointermove", (move) => {
      const shown = shownAt(move.clientY);
      speed.add(shown);
      now.current.height = Math.max(shown, half);
      now.current.down = now.current.height - shown;
      paint();
    }, { signal });
    const end = async (event: PointerEvent) => {
      abort.abort();
      const shown = shownAt(event.clientY);
      const velocity = speed.velocity();
      const rest = shown + project(velocity);
      if (Math.abs(event.clientY - start) < 4) {
        now.current.tall = !now.current.tall;
        return glide(now.current.tall ? tall : half);
      }
      const lets = !now.current.tall || shown < half * 0.85;
      if (rest < half * 0.6 && lets && (await close.current())) return;
      now.current.tall = Math.abs(rest - tall) < Math.abs(rest - half);
      glide(now.current.tall ? tall : half, velocity);
    };
    window.addEventListener("pointerup", (event) => void end(event), { signal });
    window.addEventListener("pointercancel", () => {
      abort.abort();
      glide(now.current.tall ? tall : half);
    }, { signal });
  }

  return { grab, sink };
}
