import type { Metadata } from "next";
import { markNewsSeen } from "@/app/actions/profile";
import { PageHead } from "@/components/app/page-head";
import { Panel } from "@/components/ui/panel";
import { NEWS } from "@/lib/whats-new";
import { requireTeacher } from "@/lib/session";

export const metadata: Metadata = { title: "What's new" };

export default async function WhatsNew() {
  await requireTeacher();
  await markNewsSeen();
  return (
    <div className="max-w-2xl">
      <PageHead title="What's new" lede="Changes to Setwise, newest first." />
      <div className="flex flex-col gap-4">
        {NEWS.map((n) => (
          <Panel key={n.title} as="article">
            <p className="m-0 text-[13px] text-text-3">{new Date(n.date).toLocaleDateString("en-GB", { month: "long", year: "numeric" })}</p>
            <h2 className="m-0 mt-1 mb-1.5 text-[19px] font-[650]">{n.title}</h2>
            <p className="m-0 text-text-2">{n.body}</p>
          </Panel>
        ))}
      </div>
    </div>
  );
}
