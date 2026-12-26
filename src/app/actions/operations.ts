"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { sendTestAlert } from "@/lib/ops/alerts";
import { setWriter } from "@/lib/ops/writer-switch";
import { requireAdmin } from "@/lib/session";

export async function switchWriter(on: boolean) {
  await requireAdmin();
  if (typeof on !== "boolean") throw new Error("Choose on or off");
  await setWriter(on);
  revalidatePath("/admin/status");
  redirect("/admin/status");
}

export async function testAlert() {
  await requireAdmin();
  redirect(`/admin/status?test=${(await sendTestAlert()) ? "sent" : "failed"}`);
}
