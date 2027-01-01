"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input, Notice } from "@/components/ui/field";
import { authClient } from "@/lib/auth-client";
import { forgetAsked, readAsked, type Asked } from "@/lib/phone/asked";

const LENGTH = 6;

function explain(error: { code?: string; status?: number }) {
  if (error.code === "TOO_MANY_ATTEMPTS") return { text: "That's too many wrong tries, so this code has stopped working. Send yourself a new email.", spent: true };
  if (error.code === "OTP_EXPIRED") return { text: "That code has expired. Send yourself a new email.", spent: true };
  if (error.status === 429) return { text: "Too many tries. Wait a minute, then try again.", spent: false };
  if (error.code === "INVALID_OTP") return { text: "That code isn't right. Check the newest email from us.", spent: false };
  return { text: "We couldn't check that code. Check your connection, then try again.", spent: false };
}

export function CodeForm() {
  const [asked, setAsked] = useState<Asked | null>(null);
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<{ text: string; spent: boolean } | null>(null);
  const working = useRef(false);

  useEffect(() => {
    queueMicrotask(() => setAsked(readAsked()));
  }, []);

  async function check(value: string) {
    if (!asked || working.current || value.length !== LENGTH) return;
    working.current = true;
    setBusy(true);
    setProblem(null);
    const { error } = await authClient.signIn.emailOtp({ email: asked.email, otp: value }).catch(() => ({ error: {} }));
    if (!error) {
      forgetAsked();
      window.location.replace(asked.next);
      return;
    }
    working.current = false;
    setBusy(false);
    const trouble = explain(error);
    setProblem(trouble);
    if (trouble.spent) forgetAsked();
  }

  if (!asked) return null;
  return (
    <form
      noValidate
      className="mt-5 flex flex-col gap-3"
      onSubmit={(event) => {
        event.preventDefault();
        if (code.length !== LENGTH) return setProblem({ text: "Type all six numbers from the email.", spent: false });
        void check(code);
      }}
    >
      {problem ? <Notice tone="danger">{problem.text} {problem.spent ? <a href="/sign-in" className="font-semibold">Start again</a> : null}</Notice> : null}
      <label htmlFor="code" className="text-sm font-semibold wrap-anywhere">Code sent to {asked.email}</label>
      <Input
        id="code"
        name="code"
        inputMode="numeric"
        autoComplete="one-time-code"
        pattern="[0-9 ]*"
        placeholder="123 456"
        value={code}
        aria-invalid={problem ? true : undefined}
        className="text-[22px] tracking-[0.2em]"
        onChange={(event) => {
          const next = event.target.value.replace(/\D/g, "").slice(0, LENGTH);
          setCode(next);
          if (next.length === LENGTH && next !== code) void check(next);
        }}
      />
      <Button type="submit" size="lg" disabled={busy || problem?.spent}>{busy ? "Checking…" : "Sign in with the code"}</Button>
    </form>
  );
}
