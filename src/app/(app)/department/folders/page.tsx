import { randomUUID } from "node:crypto";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { NewFolder } from "@/components/studio/review-forms";
import { ButtonLink } from "@/components/ui/button";
import { PageTitle, Panel, Pill } from "@/components/ui/panel";
import { requireTeacher } from "@/lib/session";
import { departmentFolders } from "@/lib/studio/reviews";
import { reviewLabels } from "@/lib/studio/types";

export const metadata = { title:"Department folders" };

export default async function DepartmentFolders({ searchParams }: { searchParams: Promise<{ folder?:string }> }) {
  const { user, dept } = await requireTeacher();
  if (!dept) redirect("/department");
  const { folder } = await searchParams;
  const { folders, items, usage } = await departmentFolders({ userId:user.id, organizationId:dept.org.id });
  const current = folders.find(f => f.id === folder);
  if (folder && !current) notFound();
  const shown = current ? items.filter(r => r.folderId === current.id) : items;
  const path = "/department/folders";
  return (
    <>
      <Link href="/department" className="mb-4 inline-block font-semibold underline underline-offset-4">Back to department</Link>
      <PageTitle title="Department folders" kicker={dept.org.name} lede="Ask a colleague to check a paper before the team uses it. Open Paper tools on one of your papers to submit it." />
      {usage && <Panel className="mb-5">
        <h2 className="text-lg font-semibold">Team usage</h2>
        <dl className="mt-3 grid grid-cols-2 gap-4 sm:grid-cols-4">
          {[
            ["Awaiting review",usage.waiting],["Changes requested",usage.changes],["Approved papers",usage.approved],[usage.term + " credits used",usage.credits],
          ].map(([label,count]) => <div key={label} className="flex flex-col-reverse">
            <dt className="text-sm text-text-2">{label}</dt>
            <dd className="text-2xl font-semibold text-ink tabular-nums">{count}</dd>
          </div>)}
        </dl>
        <p className="mt-3 text-sm text-text-3">Paper counts include all current folders. Credits are for the department this term, after refunds. <Link href="/department">See use by teacher</Link></p>
      </Panel>}
      <div className="grid min-w-0 items-start gap-5 lg:grid-cols-[18rem_minmax(0,1fr)]">
        <Panel as="aside" className="min-w-0 space-y-4">
          <nav aria-label="Choose folder" className="space-y-1">
            {[{ id:"", name:"All folders" }, ...folders].map(f => {
              const selected = (current?.id ?? "") === f.id;
              return <Link key={f.id} aria-current={selected ? "page" : undefined} href={path + (f.id ? "?folder=" + f.id : "")}
                className={"flex min-h-11 items-center justify-between gap-3 rounded-xl px-3 py-2 font-semibold break-words " + (selected ? "bg-ink-soft text-ink" : "hover:bg-ink-soft")}>
                <span className="min-w-0">{f.name}</span>
                <span className="text-sm tabular-nums" aria-hidden>{f.id ? items.filter(r => r.folderId === f.id).length : items.length}</span>
              </Link>;
            })}
          </nav>
          {usage && <NewFolder token={randomUUID()} />}
        </Panel>
        <Panel className="min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="min-w-0 text-xl font-semibold break-words">{current?.name ?? "Papers"}</h2>
            <ButtonLink href="/library?scope=mine" variant="outline">My library</ButtonLink>
          </div>
          {shown.length ? <ul className="mt-2 divide-y divide-line">
            {shown.map(r => <li key={r.id} className="space-y-2 py-4">
              <div className="flex flex-wrap gap-2">
                <Pill tone={r.state === "approved" ? "ink" : "warn"}>{reviewLabels[r.state]}</Pill>
                {r.demo && <Pill tone="grey">Sample</Pill>}
              </div>
              <Link className="inline-block text-lg font-semibold break-words underline underline-offset-4" href={"/department/reviews/" + r.id}>{r.title}</Link>
              <p className="text-sm text-text-2">{r.owner ? "You" : r.author} · {r.marks} marks · Round {r.round}{!current && " · " + folders.find(f => f.id === r.folderId)?.name}</p>
            </li>)}
          </ul> : <p className="mt-5 text-text-2">{!folders.length
            ? usage ? "Create a folder for a topic, class or term, then submit your first paper from your library." : "Ask your head or an admin to create a folder."
            : "No papers to show here yet. You’ll see your own submissions and papers approved for the team."}</p>}
        </Panel>
      </div>
    </>
  );
}
