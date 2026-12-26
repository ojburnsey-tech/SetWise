import type { Metadata } from "next";
import { PageHead } from "@/components/app/page-head";
import { Back } from "@/components/network/parts";
import { AppealForm } from "@/components/network/forms";
import { Panel } from "@/components/ui/panel";
import { membership, requireNetwork } from "@/lib/network/access";
import { decisionsAbout } from "@/lib/network/reports";
import { requireTeacher } from "@/lib/session";
import { supportEmail } from "@/lib/site";

export const metadata: Metadata = { title: "Decisions about your sharing" };

export default async function Decisions() {
  const { user } = await requireTeacher();
  requireNetwork();
  const [me, rows] = await Promise.all([membership(user.id), decisionsAbout(user.id)]);
  const contact = supportEmail();
  return (
    <div className="max-w-2xl">
      <Back />
      <PageHead title="Decisions about your sharing" />
      {me?.pausedBy === "reports" ? (
        <Panel className="mb-5">
          <h2 className="m-0 mb-2 text-[19px] font-[650]">Paused while we check</h2>
          <p className="m-0">Several teachers have reported you, so your profile and sharing paused automatically. Nobody has decided that you did anything wrong. A person will read the reports and either lift the pause or tell you why it stays. {contact ? <>If you think this is a mistake, email <a href={`mailto:${contact}`}>{contact}</a>.</> : null}</p>
        </Panel>
      ) : null}
      {rows.map((row) => (
        <Panel key={row.id} className="mb-5 flex flex-col gap-3">
          <h2 className="m-0 text-[19px] font-[650]">{[row.removed && `We removed ${row.title ? `“${row.title}”` : "something you shared"}`, row.paused && "We paused your sharing"].filter(Boolean).join(" and ")}</h2>
          <p className="m-0"><strong className="font-semibold">Reported as:</strong> {row.reason}</p>
          <p className="m-0 whitespace-pre-line"><strong className="font-semibold">Our reason:</strong> {row.note}</p>
          {row.state === "overturned" ? <p className="m-0"><strong className="font-semibold">Changed after your appeal:</strong> {row.appealNote}</p>
            : row.appealNote ? <p className="m-0"><strong className="font-semibold">Your appeal:</strong> our decision stands. {row.appealNote}</p>
              : row.appealedAt ? <p className="m-0 text-text-2">We&apos;re looking at your appeal and will email you.</p> : <AppealForm id={row.id} />}
        </Panel>
      ))}
      {!rows.length && !me?.pausedBy ? <p className="px-1 text-text-2">There are no decisions about you.</p> : null}
    </div>
  );
}
