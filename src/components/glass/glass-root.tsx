"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { mountGlass } from "@/lib/glass/engine";

export function GlassRoot({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (!root.current || !canvas.current) return;
    const h = mountGlass(root.current, canvas.current);
    return () => h?.destroy();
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
    const h = mountGlass(root.current, canvas.current, { menu: true });
    return () => h?.destroy();
  }, []);
  return (
    <div ref={root} data-glass-menu className={`sw-menu relative isolate overflow-hidden ${className}`} style={style}>
      <canvas ref={canvas} aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 h-full w-full" />
      <div data-glass aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 rounded-[inherit]" />
      {children}
    </div>
  );
}
