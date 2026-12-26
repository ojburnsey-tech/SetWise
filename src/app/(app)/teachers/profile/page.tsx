import type { Metadata } from "next";
import { PageHead } from "@/components/app/page-head";
import { Back, About, Unchecked } from "@/components/network/parts";
import { ProfileForm } from "@/components/network/forms";
import { Panel } from "@/components/ui/panel";
import { membership, requireNetwork } from "@/lib/network/access";
import { requireTeacher } from "@/lib/session";
import { subjectLevelOptions } from "@/lib/subject-options";

export const metadata: Metadata = { title: "Your profile" };

export default async function TeacherProfile({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { user, profile } = await requireTeacher();
  requireNetwork();
  const [{ next = "" }, me] = await Promise.all([searchParams, membership(user.id)]);
  const initial = me ?? { name: user.name ?? "", school: null, role: null, area: null, subjects: profile.subjects.slice(0, 12), listed: false, emails: true };
  return (
    <div className="max-w-3xl">
      <Back />
      <PageHead title={me ? "Your profile" : "Set up sharing"} lede="Choose what other teachers can see. Your email address is never shown." />
      {me ? (
        <Panel className="mb-5 flex flex-col gap-1.5">
          <h2 className="m-0 text-sm font-semibold text-text-2">{me.listed && !me.pausedAt ? "What other teachers see" : "What your connections see"}</h2>
          <p className="m-0 text-[19px] font-[650] break-words">{me.name}</p>
          {me.listed ? <About card={me} /> : null}
          <Unchecked />
        </Panel>
      ) : null}
      <Panel><ProfileForm initial={initial} options={subjectLevelOptions()} next={next} isNew={!me} /></Panel>
    </div>
  );
}
