import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { Panel } from "@/components/ui/panel";
import { getProfile, requireUser } from "@/lib/session";
import { subjectLevelOptions } from "@/lib/subject-options";
import { OnboardingForm } from "./form";

export const metadata: Metadata = { title: "Welcome", robots: { index: false } };

async function Body() {
  const s = await requireUser();
  const p = await getProfile(s.user.id);
  if (p?.onboarded) redirect("/dashboard");
  return <OnboardingForm options={subjectLevelOptions()} defaultName={s.user.name ?? ""} />;
}

export default function Onboarding() {
  return (
    <Panel as="main" className="w-full max-w-[560px] max-sm:p-5">
      <p className="m-0 text-sm font-semibold text-ink">Step 1 of 2</p>
      <h1 className="m-0 mt-1 text-[30px] leading-[1.12] font-[680] tracking-[-0.03em]">What do you teach?</h1>
      <p className="m-0 mt-2 text-text-2">We’ll suggest a quiz for the first subject you choose. You can change it before we write it.</p>
      <Suspense fallback={<div className="h-80" />}>
        <Body />
      </Suspense>
    </Panel>
  );
}
