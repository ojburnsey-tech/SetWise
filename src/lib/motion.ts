export type SpringOptions = { velocity?: number; response?: number; damping?: number; done?: () => void };

export function calm() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function spring(from: number, to: number, apply: (value: number) => void, { velocity = 0, response = 0.4, damping = 1, done }: SpringOptions = {}) {
  if (calm()) {
    apply(to);
    done?.();
    return () => {};
  }
  const w = (2 * Math.PI) / response;
  const near = Math.max(0.0005, Math.min(0.4, Math.abs(to - from) * 0.001));
  let x = from;
  let v = velocity;
  let last = performance.now();
  let frame = 0;
  const step = (now: number) => {
    let left = Math.min(0.05, Math.max(0, (now - last) / 1000));
    last = now;
    while (left > 0) {
      const dt = Math.min(0.004, left);
      left -= dt;
      v += (-w * w * (x - to) - 2 * damping * w * v) * dt;
      x += v * dt;
    }
    if (Math.abs(x - to) < near && Math.abs(v) < near * 20) {
      apply(to);
      done?.();
      return;
    }
    apply(x);
    frame = requestAnimationFrame(step);
  };
  frame = requestAnimationFrame(step);
  return () => cancelAnimationFrame(frame);
}

export function project(velocity: number) {
  return velocity * 0.25;
}

export function rubber(over: number, size: number) {
  return (over * size * 0.55) / (size + 0.55 * Math.abs(over));
}

export function tracker() {
  let points: { t: number; p: number }[] = [];
  return {
    add(p: number) {
      points = [...points, { t: performance.now(), p }].slice(-6);
    },
    velocity() {
      const a = points[0];
      const b = points.at(-1);
      if (!a || !b || b.t === a.t || performance.now() - b.t > 80) return 0;
      return ((b.p - a.p) / (b.t - a.t)) * 1000;
    },
  };
}

export function dragScroll(el: HTMLElement, land: (at: number) => number) {
  let stop = () => {};
  let abort: AbortController | null = null;
  const free = () => {
    stop();
    stop = () => {};
    el.style.scrollSnapType = "";
  };
  const go = (to: number, velocity = 0) => {
    free();
    el.style.scrollSnapType = "none";
    stop = spring(el.scrollLeft, to, (x) => (el.scrollLeft = x), { velocity, response: 0.42, done: () => (el.style.scrollSnapType = "") });
  };
  const down = (e: PointerEvent) => {
    if (e.pointerType !== "mouse" || e.button !== 0 || (e.target as HTMLElement).closest("input, textarea, select")) return;
    if (el.scrollWidth <= el.clientWidth + 1) return;
    e.stopPropagation();
    free();
    const x = e.clientX;
    const from = el.scrollLeft;
    const speed = tracker();
    let live = false;
    abort?.abort();
    abort = new AbortController();
    const { signal } = abort;
    window.addEventListener("pointermove", (m) => {
      if (!live && Math.abs(m.clientX - x) < 8) return;
      if (!live) {
        live = true;
        el.style.scrollSnapType = "none";
        el.style.cursor = "grabbing";
      }
      el.scrollLeft = from - (m.clientX - x);
      speed.add(el.scrollLeft);
    }, { signal });
    const end = () => {
      abort?.abort();
      el.style.cursor = "";
      if (!live) return;
      const swallow = (c: MouseEvent) => {
        c.preventDefault();
        c.stopPropagation();
      };
      el.addEventListener("click", swallow, { capture: true, once: true });
      setTimeout(() => el.removeEventListener("click", swallow, true), 0);
      const v = speed.velocity();
      go(land(el.scrollLeft + project(v)), v);
    };
    window.addEventListener("pointerup", end, { signal });
    window.addEventListener("pointercancel", end, { signal });
  };
  const still = (e: Event) => e.preventDefault();
  el.addEventListener("pointerdown", down);
  el.addEventListener("dragstart", still);
  el.addEventListener("wheel", free, { passive: true });
  el.addEventListener("touchstart", free, { passive: true });
  return {
    go,
    destroy() {
      abort?.abort();
      free();
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("dragstart", still);
      el.removeEventListener("wheel", free);
      el.removeEventListener("touchstart", free);
    },
  };
}
