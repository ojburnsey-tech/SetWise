"use client";

import { useEffect, useRef } from "react";

export function useLeaveGuard(active: boolean, warn: (to: HTMLAnchorElement) => void) {
  const tell = useRef(warn);
  useEffect(() => { tell.current = warn; });
  useEffect(() => {
    if (!active) return;
    const leaving = (event: BeforeUnloadEvent) => event.preventDefault();
    const clicked = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = event.target instanceof Element ? event.target.closest("a") : null;
      if (!link?.href || link.target === "_blank" || link.hasAttribute("download") || link.getAttribute("href")?.startsWith("#")) return;
      event.preventDefault();
      event.stopPropagation();
      tell.current(link);
    };
    window.addEventListener("beforeunload", leaving);
    document.addEventListener("click", clicked, true);
    return () => {
      window.removeEventListener("beforeunload", leaving);
      document.removeEventListener("click", clicked, true);
    };
  }, [active]);
}
