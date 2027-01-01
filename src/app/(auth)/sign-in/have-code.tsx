"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { readAsked } from "@/lib/phone/asked";

export function HaveCode() {
  const [email, setEmail] = useState<string | null>(null);
  useEffect(() => {
    queueMicrotask(() => setEmail(readAsked()?.email ?? null));
  }, []);
  if (!email) return null;
  return (
    <p className="m-0 rounded-2xl bg-ink-soft px-4 py-3 text-sm wrap-anywhere">
      We sent a code to {email}. <Link href="/check-email" className="font-semibold">Type the code</Link>
    </p>
  );
}
