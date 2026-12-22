import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { makeVersionB } from "@/app/actions/papers";
import { Button, ButtonLink } from "@/components/ui/button";
import { Check, Notice } from "@/components/ui/field";
import { Panel } from "@/components/ui/panel";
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
  if (!owner || !p.content) notFound();
  const general = Boolean(definition(p.request.subject));
  const marks = p.content.questions.map((q) => q.parts.reduce((a, x) => a + x.marks, 0)).join(", ");
  return (
    <Panel as="section" className="mx-auto flex max-w-[760px] flex-col gap-5 p-7">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="m-0 text-[26px] font-[680] tracking-[-0.025em]">Make a Version B</h1>
          <p className="m-0 mt-1 text-text-3">A matching paper with new questions, for absences, resits or another class.</p>
        </div>
        <ButtonLink href={`/papers/${id}`} variant="ghost" size="sm">
          Cancel
        </ButtonLink>
      </div>
      {limit ? <Notice tone="danger">{limit === "retry" ? "This form has changed. Check your library before making another version." : limit === "seats" ? "Your department needs to check its paid seats." : limit === "busy" ? "Two papers are in progress. Wait for one to finish." : "You need 1 credit to make a Version B."}</Notice> : null}
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <p className="m-0 mb-2 text-[13px] font-semibold text-text-3">Stays the same</p>
          <ul className="m-0 flex list-none flex-col gap-1.5 p-0">
            <li>
              ✓ {p.content.totalMarks} marks, {p.content.minutes} minutes, same template
            </li>
            <li>✓ Same topics, in the same order</li>
            <li>✓ Same question types: {marks} marks</li>
          </ul>
        </div>
        <form id="vb" action={makeVersionB.bind(null, id)} className="flex flex-col gap-2">
          <input type="hidden" name="requestId" value={crypto.randomUUID()} />
          <p className="m-0 mb-1 text-[13px] font-semibold text-text-3">Changes</p>
          <Check name="newBusiness" defaultChecked label={general ? "Use different sources and contexts" : "Use a different business"} />
          <Check name="newFigures" defaultChecked label="Change the figures" />
          <Check name="newProducts" label={general ? "Ask about different examples" : "Ask about different products"} />
        </form>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
        <span className="text-sm text-text-3">Uses 1 credit · comes with its own mark scheme</span>
        <Button type="submit" form="vb" size="lg">
          Make Version B
        </Button>
      </div>
    </Panel>
  );
}
