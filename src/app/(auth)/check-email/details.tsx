import { connection } from "next/server";
import { browserLink } from "@/lib/email/send";

export function CheckEmailDetails() {
  return <p className="m-0 mt-2 text-text-2">Open the sign-in link we sent to your email address, or type the code from the same email.</p>;
}

export async function DevLink() {
  await connection();
  const last = await browserLink();
  if (!last?.devLink) return null;
  return (
    <div className="mt-5 rounded-2xl bg-warn-bg px-4 py-3 text-sm text-warn-ink">
      <p className="m-0 font-semibold">Email isn't set up yet, so here's your link</p>
      <a href={last.devLink} className="break-all">
        Open the sign-in link for {last.to}
      </a>
      {last.devCode ? <p className="m-0 mt-1">Or type the code {last.devCode}</p> : null}
    </div>
  );
}
