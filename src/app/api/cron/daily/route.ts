import { connection } from "next/server";
import { deliverPending, sendReminders, settleRefunds } from "@/lib/contracts";
import { alertAdmins } from "@/lib/ops/alerts";
import { jobStates, recordRun } from "@/lib/ops/jobs";
import { removeExpired } from "@/lib/retention";
import { stripeConfigured } from "@/lib/stripe";

export const maxDuration = 300;

async function run() {
  const refunds = stripeConfigured() ? await settleRefunds() : null;
  const reminders = stripeConfigured() ? await sendReminders() : 0;
  const notices = await deliverPending();
  const removed = await removeExpired();
  if (refunds?.waiting) await alertAdmins("refunds", { title: "A 14-day refund is still owed", lines: [`${refunds.waiting} refund${refunds.waiting === 1 ? "" : "s"} couldn't be sent. Finish in Stripe within 14 days of the cancellation.`] });
  if (notices.waiting) await alertAdmins("notices", { title: "A plan email hasn't been sent", lines: [`${notices.waiting} email${notices.waiting === 1 ? "" : "s"} about a plan couldn't be sent. SetAndMark tries again every day. Check Resend.`] });
  const sweep = (await jobStates()).find((state) => state.job === "stalled");
  if (sweep?.late) await alertAdmins("job-stalled-late", { title: "The rescue of stopped papers hasn't run", lines: ["It should run at least once a day. In Vercel, check that Cron Jobs are on and look at its log."] });
  return { refunds, reminders, notices, removed };
}

export async function GET(req: Request) {
  await connection();
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`) return new Response("Not allowed", { status: 401 });
  const headers = { "cache-control": "no-store" };
  try {
    const result = await run();
    await recordRun("daily");
    const healthy = !result.refunds?.waiting && !result.notices.waiting;
    return Response.json(result, { status: healthy ? 200 : 500, headers });
  } catch {
    await alertAdmins("job-daily", { title: "The daily job failed", lines: ["Refunds, plan emails or the clean-up of old data may not have finished. Look at the job's log in Vercel."] });
    return Response.json({ error: "The daily job did not finish" }, { status: 500, headers });
  }
}
