import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { Quick } from "@/components/network/forms";
import { Unchecked } from "@/components/network/parts";
import { ButtonLink } from "@/components/ui/button";
import { Notice } from "@/components/ui/field";
import { Panel } from "@/components/ui/panel";
import { membership, requireNetwork } from "@/lib/network/access";
import { readLink } from "@/lib/network/people";
import { getProfile, getSession } from "@/lib/session";

export const metadata: Metadata = { title: "Connect with a teacher", robots: { index: false }, referrer: "no-referrer" };

function Heading({ children }: { children: React.ReactNode }) {
  return <h1 className="m-0 text-[30px] leading-[1.12] font-[680] tracking-[-0.03em] break-words">{children}</h1>;
}

async function Body({ params }: { params: Promise<{ token: string }> }) {
  await connection();
  requireNetwork();
  const { token } = await params;
  const path = `/connect/${encodeURIComponent(token)}`;
  const s = await getSession();
  if (!s) {
    return (
      <>
        <Heading>A teacher would like to connect with you</Heading>
        <p className="m-0 text-text-2">SetAndMark helps teachers write practice papers and share them. Sign in or create a free account to see who sent this link.</p>
        <ButtonLink href={`/sign-in?next=${encodeURIComponent(path)}`} size="lg">Continue</ButtonLink>
      </>
    );
  }
  if (!(await getProfile(s.user.id))?.onboarded) {
    return (
      <>
        <Heading>Set up your account first</Heading>
        <p className="m-0 text-text-2">It takes a minute. Then open this link again to connect.</p>
        <ButtonLink href="/onboarding" size="lg">Set up my account</ButtonLink>
      </>
    );
  }
  const link = await readLink(s.user.id, token);
  if (!link) {
    return (
      <>
        <Heading>This link doesn&apos;t work any more</Heading>
        <p className="m-0 text-text-2">Links work once and last 14 days. Ask the teacher who sent it for a new one.</p>
      </>
    );
  }
  if (link.own) {
    return (
      <>
        <Heading>This is your own link</Heading>
        <p className="m-0 text-text-2">Send it to the teacher you want to connect with.</p>
        <ButtonLink href="/teachers">Back to teachers</ButtonLink>
      </>
    );
  }
  if (link.connected) {
    return (
      <>
        <Heading>You&apos;re already connected to {link.name}</Heading>
        <ButtonLink href="/teachers">Go to Teachers</ButtonLink>
      </>
    );
  }
  const me = await membership(s.user.id);
  return (
    <>
      <Heading>{link.name} would like to connect</Heading>
      <Unchecked />
      <p className="m-0 text-text-2">You&apos;ll be able to send each other papers and questions. They&apos;ll see your name. You can disconnect or block them at any time.</p>
      {me?.pausedAt ? <Notice>Your sharing is paused, so you can&apos;t connect at the moment.</Notice> : me ? <Quick kind="connect" id={token} label="Connect" variant="solid" size="lg" /> : <ButtonLink href={`/teachers/profile?next=${encodeURIComponent(path)}`} size="lg">Add your name to continue</ButtonLink>}
      <p className="m-0 text-[13px] text-text-3">Don&apos;t know them? Just close this page. Nothing happens until you connect.</p>
    </>
  );
}

export default function Connect({ params }: { params: Promise<{ token: string }> }) {
  return (
    <Panel as="main" className="flex w-full max-w-[520px] flex-col gap-5 p-8">
      <Suspense fallback={<div className="h-60" />}>
        <Body params={params} />
      </Suspense>
    </Panel>
  );
}
