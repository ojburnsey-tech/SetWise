"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { attachGlass } from "@/lib/glass/activate";

const flat = () => document.documentElement.dataset.flat !== undefined;

function attachUnlessFlat(root: HTMLElement, canvas: HTMLCanvasElement, menu: boolean) {
  let detach: (() => void) | undefined;
  const update = () => {
    detach?.();
    detach = flat() ? undefined : attachGlass(root, canvas, menu);
  };
  update();
  window.addEventListener("flatchange", update);
  return () => {
    window.removeEventListener("flatchange", update);
    detach?.();
  };
}

export function GlassRoot({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (!root.current || !canvas.current) return;
    return attachUnlessFlat(root.current, canvas.current, false);
  }, []);
  return (
    <div ref={root} data-sw-root className="sw-root relative isolate min-h-dvh">
      <canvas ref={canvas} aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 h-dvh w-screen" />
      {children}
    </div>
  );
}

export function GlassMenuSurface({ children, className = "", style }: { children: ReactNode; className?: string; style?: React.CSSProperties }) {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (!root.current || !canvas.current) return;
    return attachUnlessFlat(root.current, canvas.current, true);
  }, []);
  return (
    <div ref={root} data-glass-menu className={`sw-menu relative isolate overflow-hidden ${className}`} style={style}>
      <canvas ref={canvas} aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 h-full w-full" />
      <div data-glass aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 rounded-[inherit]" />
      {children}
    </div>
  );
}
