import { SafeForm } from "@/components/ui/action-form";
import type { Metadata } from "next";
import { startNewYear } from "@/app/actions/classes";
import { PageHead } from "@/components/app/page-head";
import { Button, ButtonLink } from "@/components/ui/button";
import { Panel } from "@/components/ui/panel";
import { listClasses } from "@/lib/queries";
import { requireTeacher } from "@/lib/session";
import { YearChoice } from "./year-choice";

export const metadata: Metadata = { title: "New school year" };

export default async function NewYear() {
  const { user } = await requireTeacher();
  const classes = await listClasses(user.id);
  return (
    <div className="max-w-3xl">
      <PageHead back={{ href: "/dashboard", label: "Classes" }} kicker={`September ${new Date().getUTCFullYear()}`} title="Set up the new school year" lede="Tell us what happened to each class. Papers are never deleted: archived classes keep everything." />
      <SafeForm action={startNewYear} className="flex flex-col gap-3">
        {classes.map((c) => (
          <Panel key={c.id} className="flex flex-wrap items-center gap-4 py-4">
            <div className="min-w-0 flex-1">
              <h2 className="m-0 text-[18px] font-[650]">{c.name}</h2>
              <p className="m-0 text-sm text-text-2">
                {c.level} · {c.topicsCovered.length} topics covered
              </p>
            </div>
            <YearChoice id={c.id} name={c.name} level={c.level} yearGroup={c.yearGroup} />
          </Panel>
        ))}
        {!classes.length ? <p className="text-text-2">You don't have any classes yet.</p> : null}
        <div className="mt-2 flex gap-2">
          <Button type="submit" size="lg">
            Start the new year
          </Button>
          <ButtonLink href="/dashboard" variant="ghost" size="lg">
            Not now
          </ButtonLink>
        </div>
      </SafeForm>
    </div>
  );
}
