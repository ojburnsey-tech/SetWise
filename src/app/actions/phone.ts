"use server";

import { addPhone, dropPhone, notifyPhones, pushKeys, subscriptionInput } from "@/lib/phone/push";
import { requireUser } from "@/lib/session";

export async function savePhone(input: unknown) {
  const { user } = await requireUser();
  const parsed = subscriptionInput.safeParse(input);
  if (!pushKeys() || !parsed.success) return { error: "This phone can't get notifications from Setwise." };
  await addPhone(user.id, parsed.data);
  return { ok: true };
}

export async function forgetPhone(endpoint: unknown) {
  const { user } = await requireUser();
  if (typeof endpoint === "string" && endpoint.length <= 2000) await dropPhone(user.id, endpoint);
  return { ok: true };
}

export async function tryPhone() {
  const { user } = await requireUser();
  const sent = await notifyPhones(user.id, { title: "Notifications are working", body: "You'll get one like this when a paper is ready.", url: "/phone" });
  return sent ? { ok: true } : { error: "The test didn't go through. Turn notifications off and on again, then try once more." };
}
