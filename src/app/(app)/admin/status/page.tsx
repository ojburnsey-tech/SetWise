import { SafeForm } from "@/components/ui/action-form";
import type { Metadata } from "next";
import { eq } from "drizzle-orm";
import { switchWriter, testAlert } from "@/app/actions/operations";
import { PageHead } from "@/components/app/page-head";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/field";
import { Meter, Panel, Pill } from "@/components/ui/panel";
import { dailyBudget, unsureKey } from "@/lib/ai/budget";
import { db } from "@/lib/db";
import { operation } from "@/lib/db/app-schema";
import { pendingMigrations } from "@/lib/ops/health";
import { jobStates } from "@/lib/ops/jobs";
import { launchChecks, type LaunchCheck } from "@/lib/ops/launch-checks";
import { writerPaused } from "@/lib/ops/writer-switch";
import { requireAdmin, requireTeacher } from "@/lib/session";

export const metadata: Metadata = { title: "Launch status", robots: { index: false } };

const LABEL = { ready: "Ready", todo: "To do", optional: "Optional" } as const;
const TONE = { ready: "ink", todo: "warn", optional: "grey" } as const;

export default async function Status({ searchParams }: { searchParams: Promise<{ test?: string }> }) {
  await requireTeacher();
  await requireAdmin();
  const { test } = await searchParams;
  const budget = dailyBudget();
  const [paused, jobs, pending, [spent], [unsure]] = await Promise.all([
    writerPaused(),
    jobStates(),
    pendingMigrations().catch(() => null),
    db.select({ units: operation.units }).from(operation).where(eq(operation.key, budget.key)),
    db.select({ units: operation.units }).from(operation).where(eq(operation.key, unsureKey(budget.key))),
  ]);
  const locked = process.env.AI_DISABLED === "1";
  const pence = (spent?.units ?? 0) / 1000;
  const when = (date: Date) => date.toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: "Europe/London" });
  const live: LaunchCheck[] = [
    { label: "Database tables", state: pending === 0 ? "ready" : "todo", note: pending === 0 ? "Up to date." : pending ? `${pending} update${pending === 1 ? "" : "s"} waiting. Run npm run db:migrate.` : "Couldn't check. Run npm run db:migrate." },
    ...jobs.map((job): LaunchCheck => ({ label: job.label, state: job.lastRun && !job.late ? "ready" : "todo", note: job.lastRun ? `Last ran ${when(job.lastRun)}.` : "Hasn't run yet. It runs once a day on the live site." })),
  ];
  const checks = [...launchChecks(process.env), ...live];
  const todo = checks.filter((c) => c.state === "todo").length;
  return (
    <div className="max-w-4xl">
      <PageHead back={{ href: "/admin", label: "Admin" }} title="Launch status" lede={todo ? `${todo} thing${todo === 1 ? "" : "s"} still to do.` : "Everything needed is in place."} />
      {test === "sent" ? <div className="mb-4"><Notice tone="info">Test alert sent. Check your inbox and junk folder.</Notice></div> : null}
      {test === "failed" ? <div className="mb-4"><Notice tone="danger">The test alert wasn&apos;t sent. Check the email settings and ADMIN_EMAILS.</Notice></div> : null}
      <div className="grid gap-4 sm:grid-cols-2">
        <Panel className="flex flex-col gap-3">
          <h2 className="m-0 text-[19px] font-[650]">Paper writing is {paused ? "paused" : "on"}</h2>
          <p className="m-0 text-text-2">{locked ? "It was paused with the AI_DISABLED setting, so change that and deploy again." : paused ? "Teachers can still open and download saved papers." : "Pausing stops new papers and question changes straight away. Saved papers still open."}</p>
          {locked ? null : (
            <SafeForm action={switchWriter.bind(null, paused)} className="mt-auto">
              <Button type="submit" variant={paused ? "solid" : "danger"}>{paused ? "Turn writing back on" : "Pause paper writing"}</Button>
            </SafeForm>
          )}
        </Panel>
        <Panel className="flex flex-col gap-3">
          <h2 className="m-0 text-[19px] font-[650]">AI spending today</h2>
          <p className="m-0 text-text-2">About £{(pence / 100).toFixed(2)} of £{(budget.cap / 100).toFixed(2)}, an estimate that includes papers being written now.{unsure ? ` Up to £${(unsure.units / 100000).toFixed(2)} of it is held for requests that were cut off, so Claude may have charged less.` : ""}</p>
          <Meter value={pence} max={budget.cap} label="AI spending today" tone={pence >= budget.cap * 0.8 ? "danger" : "ink"} />
          <SafeForm action={testAlert} className="mt-auto">
            <Button type="submit" variant="outline">Send me a test alert</Button>
          </SafeForm>
        </Panel>
      </div>
      <Panel className="mt-4">
        <h2 className="m-0 mb-2 text-[19px] font-[650]">Checks</h2>
        <ul className="m-0 flex list-none flex-col p-0">
          {checks.map((c) => (
            <li key={c.label} className="flex flex-wrap items-baseline gap-x-3 gap-y-1 border-t border-line py-2.5 first:border-t-0">
              <span className="font-semibold">{c.label}</span>
              <Pill tone={TONE[c.state]}>{LABEL[c.state]}</Pill>
              <span className="w-full text-sm break-words text-text-2">{c.note}</span>
            </li>
          ))}
        </ul>
      </Panel>
    </div>
  );
}
