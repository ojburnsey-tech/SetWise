import type { Metadata } from "next";
import { SafeForm } from "@/components/ui/action-form";
import { notFound } from "next/navigation";
import { makeVersionB } from "@/app/actions/papers";
import { PaperScreen } from "@/components/papers/paper-screen";
import { Button } from "@/components/ui/button";
import { Check, Notice } from "@/components/ui/field";
import { Panel } from "@/components/ui/panel";
import Link from "next/link";
import { nextAllowance, pageUsage } from "@/lib/credits";
import { countCredits, creditsFor } from "@/lib/credits-plans";
import { definition } from "@/lib/curriculum/catalogue";
import { getPaperFor } from "@/lib/queries";
import { requireTeacher } from "@/lib/session";

export const metadata: Metadata = { title: "Make a Version B" };
export const maxDuration = 300;

export default async function VersionB({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ limit?: string }> }) {
  const { user, dept } = await requireTeacher();
  const { id } = await params;
  const { limit } = await searchParams;
  const { paper: p, owner } = await getPaperFor(id, user.id, dept?.org.id);
  const source = p.status === "ready" ? p.content : p.status === "failed" ? p.sourceContent : null;
  if (!owner || !source) notFound();
  const usage = await pageUsage(user.id, dept?.org.id);
  const general = Boolean(definition(p.request.subject));
  const cost = creditsFor(source.totalMarks);
  const marks = source.questions.map((q) => q.parts.reduce((a, x) => a + x.marks, 0)).join(", ");
  return (
    <PaperScreen paper={p} title="Make a Version B" lede="A matching paper with new questions, for absences, resits or another class.">
    <Panel as="section" className="flex flex-col gap-5">
      {cost > usage.most ? (
        <Notice tone="warn">
          This paper needs {countCredits(cost)} and your plan gives {usage.most} at a time, so waiting won&rsquo;t be enough. {usage.plan === "free" ? <Link href="/plans">See what the paid plans allow</Link> : "Duplicate the paper, take out some questions, then make a Version B of the shorter one."}
        </Notice>
      ) : cost > usage.remaining && !limit ? (
        <Notice tone="warn">This needs {countCredits(cost)} and you have {usage.remaining} left. More arrive on {nextAllowance(usage).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", timeZone: "Europe/London" })}.</Notice>
      ) : null}
      {limit ? <Notice tone="danger">{limit === "retry" ? "This form has changed. Check your library before making another version." : limit === "seats" ? "Your department needs to check its paid seats." : limit === "busy" ? "Two papers are in progress. Wait for one to finish." : `You need ${countCredits(cost)} to make this Version B. Check Plans to see when yours refill.`}</Notice> : null}
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <p className="m-0 mb-2 text-[13px] font-semibold text-text-3">Stays the same</p>
          <ul className="m-0 flex list-none flex-col gap-1.5 p-0">
            <li>
              ✓ {source.totalMarks} marks, {source.minutes} minutes, same template
            </li>
            <li>✓ Same topics, in the same order</li>
            <li>✓ Same question types: {marks} marks</li>
          </ul>
        </div>
        <SafeForm id="vb" action={makeVersionB.bind(null, id)} className="flex flex-col gap-2">
          <input type="hidden" name="requestId" value={crypto.randomUUID()} />
          <p className="m-0 mb-1 text-[13px] font-semibold text-text-3">Changes</p>
          <Check name="newBusiness" defaultChecked label={general ? "Use different sources and contexts" : "Use a different business"} />
          <Check name="newFigures" defaultChecked label="Change the figures" />
          <Check name="newProducts" label={general ? "Ask about different examples" : "Ask about different products"} />
        </SafeForm>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
        <span className="text-sm text-text-3">Uses {countCredits(cost)} · comes with its own mark scheme</span>
        <Button type="submit" form="vb" size="lg" disabled={cost > usage.remaining}>
          Make Version B
        </Button>
      </div>
    </Panel>
    </PaperScreen>
  );
}
