"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/field";
import { authClient } from "@/lib/auth-client";

export function ConfirmAddress({ email, invite }: { email: string; invite: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);

  async function send() {
    setBusy(true);
    setProblem(null);
    const back = `/invite/${invite}`;
    const { error } = await authClient.signIn.magicLink({ email, callbackURL: back, newUserCallbackURL: back, errorCallbackURL: "/sign-in?error=link" })
      .catch(() => ({ error: { message: "We couldn’t send your link. Check your connection and try again." } }));
    setBusy(false);
    if (error) return setProblem(error.message ?? "We couldn't send the link. Try again in a minute.");
    router.push("/check-email");
  }

  return (
    <>
      <p className="m-0 text-text-2">Before you join, confirm that {email} is yours. We'll email you a link that brings you back here.</p>
      {problem ? <Notice tone="danger">{problem}</Notice> : null}
      <Button type="button" size="lg" className="w-full" disabled={busy} onClick={send}>{busy ? "Sending…" : "Email me a link"}</Button>
    </>
  );
}
