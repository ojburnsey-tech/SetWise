"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

export function AppStage() {
  const path = usePathname();
  const stage =
    path === "/dashboard" ? "home"
    : path === "/library" ? "library"
    : /^\/papers\/(?!new$)[^/]+(\/|$)/.test(path) ? "paper"
    : "page";
  useEffect(() => {
    document.documentElement.dataset.flat = "";
    window.dispatchEvent(new Event("flatchange"));
    return () => {
      delete document.documentElement.dataset.flat;
      window.dispatchEvent(new Event("flatchange"));
    };
  }, []);
  return <span hidden data-app-stage={stage} />;
}
