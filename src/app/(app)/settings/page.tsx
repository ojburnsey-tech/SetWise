import { SafeForm } from "@/components/ui/action-form";
import type { Metadata } from "next";
import Link from "next/link";
import { disconnectClassroom } from "@/app/actions/profile";
import { PageHead } from "@/components/app/page-head";
import { Button } from "@/components/ui/button";
import { Panel } from "@/components/ui/panel";
import { providers } from "@/lib/auth";
import { classroomStatus } from "@/lib/google";
import { networkOn } from "@/lib/network/flag";
import { requireTeacher } from "@/lib/session";
import { subjectLevelOptions } from "@/lib/subject-options";
import { SettingsForm, SignOutButton } from "./form";

export const metadata: Metadata = { title: "Settings" };

export default async function Settings() {
  const { user, profile } = await requireTeacher();
  const classroom = providers.google ? await classroomStatus(user.id) : { connected: false };
  return (
    <div className="max-w-3xl">
      <PageHead title="Settings" lede={user.email} />
      <div className="flex flex-col gap-4">
        <Panel>
          <SettingsForm options={subjectLevelOptions()} initial={{ title: profile.title ?? "none", displayName: profile.displayName ?? "", emailWhenReady: profile.emailWhenReady, subjects: profile.subjects }} />
        </Panel>
        <Panel className="flex flex-col gap-2">
          <h2 className="m-0 text-[19px] font-[650]">On your phone</h2>
          <p className="m-0 text-text-2">Add Setwise to your home screen, get told when a paper is ready, and read your papers without internet.</p>
          <div><Link href="/phone" className="font-semibold">Set up your phone</Link></div>
        </Panel>
        <Panel className="flex flex-col gap-2">
          <h2 className="m-0 text-[19px] font-[650]">Connections</h2>
          <p className="m-0 text-text-2">Google Classroom: {classroom.connected ? "connected" : "not connected"}. Connect it from any paper&apos;s Share page.</p>
          {classroom.connected ? (
            <SafeForm action={disconnectClassroom}>
              <Button type="submit" variant="quiet" size="sm">Disconnect Google Classroom</Button>
            </SafeForm>
          ) : null}
        </Panel>
        {networkOn() ? (
          <Panel className="flex flex-col gap-2">
            <h2 className="m-0 text-[19px] font-[650]">Teachers</h2>
            <p className="m-0 text-text-2">Connect with teachers at other schools, and choose who can see your profile.</p>
            <div className="flex gap-4">
              <Link href="/teachers" className="font-semibold">Your connections</Link>
              <Link href="/teachers/profile" className="font-semibold">Your profile</Link>
            </div>
          </Panel>
        ) : null}
        <Panel className="flex flex-col gap-2">
          <h2 className="m-0 text-[19px] font-[650]">Your data</h2>
          <p className="m-0 text-text-2">Download everything you've made, or delete your account.</p>
          <div className="flex gap-4">
            <Link href="/settings/data" className="font-semibold">
              Download or delete
            </Link>
            <Link href="/privacy" className="font-semibold">
              Privacy notice
            </Link>
          </div>
        </Panel>
        <SignOutButton />
      </div>
    </div>
  );
}
