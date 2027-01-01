"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { keepAsked } from "@/lib/phone/asked";
import { authClient } from "@/lib/auth-client";
import { HaveCode } from "./have-code";
import { Button } from "@/components/ui/button";
import { Input, Notice } from "@/components/ui/field";

const ERRORS: Record<string, string> = {
  link: "That sign-in link has expired or was already used. Links work once and last 15 minutes. Send yourself a new one below.",
  EXPIRED_TOKEN: "That sign-in link has expired. Send yourself a new one below.",
  INVALID_TOKEN: "That sign-in link isn't valid any more. Send yourself a new one below.",
  account_not_linked: "You already have an account with that address. Sign in with an email link below, or the way you signed in before.",
  access_denied: "Sign-in was cancelled. You can try again, or use an email link instead.",
  blocked: "Your school's account settings blocked that sign-in. Ask your IT team to allow Setwise, or use an email link instead.",
};

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
      <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
    </svg>
  );
}

function MicrosoftIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 21 21" aria-hidden="true">
      <path fill="#F25022" d="M1 1h9v9H1z" />
      <path fill="#7FBA00" d="M11 1h9v9h-9z" />
      <path fill="#00A4EF" d="M1 11h9v9H1z" />
      <path fill="#FFB900" d="M11 11h9v9h-9z" />
    </svg>
  );
}

const social =
  "sw-press flex h-12 w-full items-center justify-center gap-2.5 rounded-[15px] bg-white font-semibold text-text shadow-[inset_0_0_0_1px_rgb(21_23_28/0.14)] hover:bg-white/80 disabled:opacity-50";

type Providers = { google: boolean; microsoft: boolean };

export function SignInForm(providers: Providers) {
  const params = useSearchParams();
  return <SignInFields {...providers} err={params.getAll("error").find((code) => code !== "blocked") ?? params.get("error")} target={params.get("next") ?? ""} />;
}

export function SignInFields({ google, microsoft, err = null, target = "" }: Providers & { err?: string | null; target?: string }) {
  const router = useRouter();
  const next = /^\/(?![\\/])[\w/?=&.-]*$/.test(target) ? target : "/dashboard";
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const [problem, setProblem] = useState<string | null>(err ? (ERRORS[err] ?? "Sign-in didn't work. Please try again.") : null);

  async function sendLink(e: React.FormEvent) {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      setProblem("Enter your email address, for example name@school.org.");
      return;
    }
    setBusy("email");
    setProblem(null);
    const { error } = await authClient.signIn.magicLink({
      email: email.trim(),
      callbackURL: next,
      newUserCallbackURL: /^\/(?:invite|connect)\//.test(next) ? next : "/onboarding",
      errorCallbackURL: "/sign-in?error=link",
    }).catch(() => ({ error: { message: "We couldn’t send your link. Check your connection and try again." } }));
    setBusy(null);
    if (error) {
      setProblem(error.message ?? "We couldn't send the link. Try again in a minute.");
      return;
    }
    keepAsked({ email: email.trim(), next });
    router.push("/check-email");
  }

  async function withProvider(provider: "google" | "microsoft") {
    setBusy(provider);
    setProblem(null);
    const { error } = await authClient.signIn.social({
      provider,
      callbackURL: next,
      newUserCallbackURL: /^\/(?:invite|connect)\//.test(next) ? next : "/onboarding",
      errorCallbackURL: "/sign-in?error=blocked",
    }).catch(() => ({ error: { message: "We couldn’t connect. Try signing in again." } }));
    if (error) {
      setBusy(null);
      setProblem(error.message ?? "That didn't work. Try an email link instead.");
    }
  }

  return (
    <div className="mt-6 flex flex-col gap-3">
      {problem ? <Notice tone="danger">{problem}</Notice> : null}
      {google ? (
        <button type="button" className={social} disabled={busy !== null} onClick={() => withProvider("google")}>
          <GoogleIcon />
          Continue with Google
        </button>
      ) : null}
      {microsoft ? (
        <button type="button" className={social} disabled={busy !== null} onClick={() => withProvider("microsoft")}>
          <MicrosoftIcon />
          Continue with Microsoft
        </button>
      ) : null}
      {google || microsoft ? (
        <div className="my-1 flex items-center gap-3 text-[13px] text-text-3">
          <span className="h-px flex-1 bg-line" />
          or use your email
          <span className="h-px flex-1 bg-line" />
        </div>
      ) : null}
      <HaveCode />
      <form onSubmit={sendLink} className="flex flex-col gap-3" noValidate>
        <label htmlFor="email" className="text-sm font-semibold">
          School email
        </label>
        <Input id="email" type="email" autoComplete="email" inputMode="email" placeholder="name@school.org" value={email} onChange={(e) => setEmail(e.target.value)} />
        <Button type="submit" size="lg" disabled={busy !== null}>
          {busy === "email" ? "Sending…" : "Email me a sign-in link"}
        </Button>
      </form>
    </div>
  );
}
