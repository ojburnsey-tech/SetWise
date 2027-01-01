"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { clearPhone } from "@/lib/phone/leave";
import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { Field, Input, Notice } from "@/components/ui/field";

export function DeleteAccount({ email }: { email: string }) {
  const router = useRouter();
  const [typed, setTyped] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const ok = typed.trim().toLowerCase() === email.toLowerCase();
  return (
    <div className="flex flex-col gap-3">
      {err ? <Notice tone="danger">{err}</Notice> : null}
      <Field label="Type your email to confirm" htmlFor="confirm">
        <Input id="confirm" value={typed} onChange={(e) => setTyped(e.target.value)} placeholder={email} autoComplete="off" className="max-w-sm" />
      </Field>
      <div>
        <Button
          variant="danger"
          aria-disabled={!ok || busy}
          onClick={async () => {
            if (!ok || busy) return;
            setBusy(true);
            const { error } = await authClient.deleteUser({ callbackURL: "/" });
            if (error) {
              setBusy(false);
              setErr(error.message ?? "We couldn't delete your account. Sign in again, then try once more.");
              return;
            }
            await clearPhone();
            router.push("/");
            router.refresh();
          }}
        >
          {busy ? "Deleting…" : "Delete my account"}
        </Button>
      </div>
      <p className="m-0 text-[13px] text-text-3">This can't be undone.</p>
    </div>
  );
}
