import { connection } from "next/server";
import { alertAdmins } from "@/lib/ops/alerts";
import { recordRun } from "@/lib/ops/jobs";
import { sweepStalled } from "@/lib/papers/stalled";

export const maxDuration = 300;

export async function GET(req: Request) {
  await connection();
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`) return new Response("Not allowed", { status: 401 });
  let failed: number;
  try {
    failed = await sweepStalled();
    await recordRun("stalled");
  } catch {
    await alertAdmins("job-stalled", { title: "The rescue of stopped papers failed", lines: ["Teachers may be waiting for credits to come back. Look at the job's log in Vercel."] });
    return Response.json({ failed: null }, { status: 500, headers: { "cache-control": "no-store" } });
  }
  return Response.json({ failed }, { headers: { "cache-control": "no-store" } });
}
