"use client";

import { useRef, useState, type ComponentProps } from "react";
import { handOver, savesByShare } from "@/lib/phone/hand-over";
import { readTrouble, tellTrouble } from "@/lib/trouble";

function nameFrom(header: string | null) {
  const full = header?.match(/filename\*=UTF-8''([^;]+)/)?.[1];
  return full ? decodeURIComponent(full) : header?.match(/filename="([^"]+)"/)?.[1] ?? "";
}

export async function saveFile(href: string) {
  try {
    const response = await fetch(href);
    if (response.status === 401) return tellTrouble(readTrouble({ digest: "SIGNED_OUT" }));
    if (response.status === 409) return tellTrouble({ text: await response.text(), signedOut: false });
    if (!response.ok) return tellTrouble({ text: "We couldn't make that file. Try again in a moment.", signedOut: false });
    const blob = await response.blob();
    const name = nameFrom(response.headers.get("content-disposition"));
    if (savesByShare() && await handOver(blob, name)) return tellTrouble(null);
    const address = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = address;
    link.download = name;
    link.click();
    tellTrouble(null);
    setTimeout(() => URL.revokeObjectURL(address), 60000);
  } catch {
    tellTrouble({ text: "The file didn't finish downloading. Check your connection, then try again.", signedOut: false });
  }
}

export function DownloadLink({ href, children, ...props }: Omit<ComponentProps<"a">, "href" | "download" | "onClick"> & { href: string }) {
  const [busy, setBusy] = useState(false);
  const working = useRef(false);

  async function save(event: React.MouseEvent) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (working.current) return;
    working.current = true;
    setBusy(true);
    await saveFile(href);
    working.current = false;
    setBusy(false);
  }

  return (
    <a {...props} href={href} download aria-busy={busy} onClick={save}>
      {children}
      {busy ? <span aria-hidden="true" className="size-4 animate-spin rounded-full border-2 border-current border-r-transparent motion-reduce:animate-none" /> : null}
    </a>
  );
}
