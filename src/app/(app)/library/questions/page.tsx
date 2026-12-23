import { randomUUID } from "node:crypto";
import { QuestionBank } from "@/components/studio/question-bank";
import { ButtonLink } from "@/components/ui/button";
import { Notice } from "@/components/ui/field";
import { PageTitle, Panel } from "@/components/ui/panel";
import { networkOn } from "@/lib/network/flag";
import { listClasses } from "@/lib/queries";
import { requireTeacher } from "@/lib/session";
import { bankList } from "@/lib/studio/bank";

export const metadata = { title: "Question bank" };

export default async function Bank({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  const { user } = await requireTeacher();
  const [rows, classes, { saved }] = await Promise.all([bankList(user.id), listClasses(user.id), searchParams]);
  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-x-4">
        <PageTitle title="Question bank" lede="Find a question you’ve used before and build a fresh paper." />
        <ButtonLink href="/library" className="mb-5" variant="outline">Back to library</ButtonLink>
      </div>
      {rows.length > 0 ? (
        <>
          {saved && <div className="mb-5"><Notice tone="info">Your selection is in the bank. Only you can see it.</Notice></div>}
          <QuestionBank share={networkOn()} token={randomUUID()} rows={rows} classes={classes.map(({ id, name, subject, level }) => ({ id, name, subject, level }))} />
        </>
      ) : (
        <Panel className="max-w-xl space-y-3">
          <h2 className="text-xl font-semibold">Save your first question</h2>
          <p>Open one of your papers and choose <strong>Paper tools</strong>. Tick the questions to keep and add tags to find them later.</p>
          <ButtonLink href="/library">Choose a paper</ButtonLink>
        </Panel>
      )}
    </>
  );
}
