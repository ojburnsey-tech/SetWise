"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useInstalled } from "@/lib/phone/installed";
import { TROUBLE_EVENT, type Trouble } from "@/lib/trouble";

export function TroubleNotice() {
  const [trouble, setTrouble] = useState<Trouble | null>(null);
  const installed = useInstalled();
  const router = useRouter();
  useEffect(() => {
    const show = (event: Event) => setTrouble((event as CustomEvent<Trouble | null>).detail);
    window.addEventListener(TROUBLE_EVENT, show);
    return () => window.removeEventListener(TROUBLE_EVENT, show);
  }, []);
  return (
    <div role="alert" className="pointer-events-none fixed inset-x-3 bottom-[calc(92px+env(safe-area-inset-bottom))] z-[70] flex justify-center md:bottom-5">
      {trouble ? (
        <div className="sw-pop pointer-events-auto flex max-w-[560px] items-center gap-3 rounded-[20px] bg-[#1b1e25] py-3 pr-3 pl-5 text-sm text-white shadow-[0_12px_36px_rgb(20_30_60/0.32)]">
          <span>
            {installed && trouble.signedOut ? "You've been signed out. Sign in again and we'll bring you back here." : trouble.text}
            {trouble.signedOut ? <> <a href="/sign-in" {...(installed ? { onClick: (event: React.MouseEvent) => {
              event.preventDefault();
              setTrouble(null);
              router.push(`/sign-in?next=${encodeURIComponent(window.location.pathname)}`);
            } } : { target: "_blank", rel: "noreferrer" })} className="font-semibold text-white underline">Sign in</a></> : null}
          </span>
          <button type="button" onClick={() => setTrouble(null)} className="sw-press h-9 shrink-0 rounded-full bg-white/14 px-3.5 font-semibold hover:bg-white/22">Close</button>
        </div>
      ) : null}
    </div>
  );
}
