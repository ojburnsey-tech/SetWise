"use client";

import { usePathname } from "next/navigation";

export function AppStage() {
  const path = usePathname();
  const stage =
    path === "/dashboard" ? "home"
    : path === "/library" ? "library"
    : /^\/papers\/(?!new$)[^/]+$/.test(path) ? "paper"
    : "page";
  return <span hidden data-app-stage={stage} />;
}
