import { connection } from "next/server";
import { devOutbox, emailConfigured } from "@/lib/email/send";

export async function CheckEmailDetails({ searchParams }: { searchParams: Promise<{ email?: string }> }) {
  const { email } = await searchParams;
  return (
    <p className="m-0 mt-2 text-text-2">
      We've sent a sign-in link to <strong className="text-text">{email || "your email"}</strong>. Open it on this device to carry on.
    </p>
  );
}

export async function DevLink() {
  await connection();
  if (process.env.NODE_ENV === "production" || emailConfigured()) return null;
  const last = devOutbox()[0];
  if (!last?.devLink) return null;
  return (
    <div className="mt-5 rounded-2xl bg-warn-bg px-4 py-3 text-sm text-warn-ink">
      <p className="m-0 font-semibold">Email isn't set up yet, so here's your link</p>
      <a href={last.devLink} className="break-all">
        Open the sign-in link for {last.to}
      </a>
    </div>
  );
}
