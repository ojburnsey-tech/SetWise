import type { Metadata } from "next";
import { Suspense } from "react";
import { Panel } from "@/components/ui/panel";
import { providers } from "@/lib/auth";
import { AlreadySignedIn } from "./already-signed-in";
import { SignInForm } from "./sign-in-form";

export const metadata: Metadata = { title: "Sign in", robots: { index: false } };

export default function SignInPage() {
  return (
    <Panel as="main" className="w-full max-w-[460px] p-8">
      <Suspense fallback={null}>
        <AlreadySignedIn />
      </Suspense>
      <h1 className="m-0 text-[30px] leading-[1.12] font-[680] tracking-[-0.03em]">Sign in to SetAndMark</h1>
      <p className="m-0 mt-2 text-text-2">New here? The same button creates your account.</p>
      <Suspense fallback={<div className="h-64" />}>
        <SignInForm google={providers.google} microsoft={providers.microsoft} />
      </Suspense>
      <p className="m-0 mt-6 text-[13px] text-text-3">
        New accounts are asked to agree to the <a href="/terms">terms of use</a>. The <a href="/privacy">privacy notice</a> explains how we use your data.
      </p>
    </Panel>
  );
}
