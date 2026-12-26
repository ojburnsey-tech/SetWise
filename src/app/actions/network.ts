"use server";

import { inArray } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { checkAction } from "@/lib/action-input";
import { db } from "@/lib/db";
import { departmentSettings } from "@/lib/db/app-schema";
import { user as userTable } from "@/lib/db/auth-schema";
import { sendEmail, type OutgoingEmail } from "@/lib/email/send";
import { connectEmail, reportEmail, sharedEmail } from "@/lib/email/templates";
import { checkNetwork, membership } from "@/lib/network/access";
import { acceptLink, answerConnection, askToConnect, blockTeacher, cancelLinks, deleteList, endConnection, makeLink, saveList, saveMembership, unblockTeacher } from "@/lib/network/people";
import { decideAppeal, decideReport, sendAppeal, sendReport } from "@/lib/network/reports";
import { canReceive, hideItem, saveCopy, sendCopy, takeBackItem } from "@/lib/network/sharing";
import type { NetworkState } from "@/lib/network/types";
import { isDepartmentAdmin, requireAdmin, requireTeacher } from "@/lib/session";
import { appUrl, supportEmail } from "@/lib/site";
import { actionError } from "@/lib/studio/actions";

const flag = (form: FormData, name: string) => form.get(name) === "on";
const text = (form: FormData, name: string) => String(form.get(name) ?? "");
const settingsUrl = () => `${appUrl()}/teachers/profile`;

function refresh() {
  revalidatePath("/teachers", "layout");
}

function deliver(emails: () => Promise<OutgoingEmail[]>) {
  after(async () => {
    for (const email of await emails()) await sendEmail(email).catch(() => {});
  });
}

async function attempt(work: () => Promise<NetworkState | void>): Promise<NetworkState> {
  let result: NetworkState | void;
  try {
    result = await work();
  } catch (e) {
    return actionError(e);
  }
  refresh();
  return result || { message: "Done." };
}

async function addresses(ids: string[]) {
  const willing: string[] = [];
  const { user } = await requireTeacher();
  for (const id of ids) if (await canReceive(user.id, id)) willing.push(id);
  return willing.length ? db.select({ email: userTable.email }).from(userTable).where(inArray(userTable.id, willing)) : [];
}

export async function saveTeacher(next: string, _: NetworkState, form: FormData): Promise<NetworkState> {
  const { user } = await requireTeacher();
  checkAction([], form);
  const result = await attempt(async () => {
    await saveMembership(user.id, {
      name: text(form, "name"), school: form.get("school"), role: form.get("role"), area: form.get("area"),
      subjects: form.getAll("subjects").map(String), listed: flag(form, "listed"), emails: flag(form, "emails"), confirmed: flag(form, "confirmed"),
    });
    return { message: "Saved." };
  });
  if (!result?.error && /^\/(?:connect\/[\w-]{43}|teachers)$/.test(next)) redirect(next);
  return result;
}

export async function askTeacher(id: string): Promise<NetworkState> {
  const { user } = await requireTeacher();
  return attempt(async () => {
    checkAction([id]);
    const { name } = await askToConnect(user.id, id);
    const to = await addresses([id]);
    deliver(async () => to.map(({ email }) => ({ to: email, ...connectEmail({ name, url: `${appUrl()}/teachers`, settingsUrl: settingsUrl() }) })));
    return { message: "Request sent. You can share once they accept." };
  });
}

export async function answerTeacher(id: string, accept: boolean): Promise<NetworkState> {
  const { user } = await requireTeacher();
  return attempt(async () => {
    checkAction([id]);
    await answerConnection(user.id, id, accept === true);
    return { message: accept ? "You're connected." : "Request declined." };
  });
}

export async function leaveTeacher(id: string): Promise<NetworkState> {
  const { user } = await requireTeacher();
  return attempt(async () => {
    checkAction([id]);
    await endConnection(user.id, id);
  });
}

export async function setBlock(id: string, on: boolean): Promise<NetworkState> {
  const { user } = await requireTeacher();
  const result = await attempt(async () => {
    checkAction([id]);
    if (on) await blockTeacher(user.id, id);
    else await unblockTeacher(user.id, id);
    return { message: on ? "Blocked." : "Unblocked." };
  });
  if (on && !result?.error) redirect("/teachers?done=blocked");
  return result;
}

export async function newLink(): Promise<NetworkState> {
  const { user } = await requireTeacher();
  return attempt(async () => ({ link: `${appUrl()}/connect/${await makeLink(user.id)}` }));
}

export async function dropLinks(): Promise<NetworkState> {
  const { user } = await requireTeacher();
  return attempt(async () => {
    await cancelLinks(user.id);
    return { message: "Unused links cancelled." };
  });
}

export async function useLink(token: string): Promise<NetworkState> {
  const { user } = await requireTeacher();
  const result = await attempt(async () => {
    checkAction([token]);
    await acceptLink(user.id, token);
  });
  if (result?.error) return result;
  redirect("/teachers?done=connected");
}

export async function storeList(id: string | null, _: NetworkState, form: FormData): Promise<NetworkState> {
  const { user } = await requireTeacher();
  return attempt(async () => {
    checkAction(id ? [id] : [], form);
    await saveList(user.id, { id: id ?? undefined, name: text(form, "name"), members: form.getAll("member").map(String) });
    return { message: "List saved." };
  });
}

export async function removeList(id: string): Promise<NetworkState> {
  const { user } = await requireTeacher();
  return attempt(async () => {
    checkAction([id]);
    await deleteList(user.id, id);
  });
}

export async function sendToTeachers(kind: "paper" | "question", id: string, version: string, _: NetworkState, form: FormData): Promise<NetworkState> {
  const { user } = await requireTeacher();
  const recipients = form.getAll("recipient").map(String);
  const result = await attempt(async () => {
    checkAction([id, version], form);
    const item = await sendCopy(user.id, { kind, id, version, recipients, answers: flag(form, "answers"), token: text(form, "token") });
    const me = await membership(user.id);
    const to = await addresses([...new Set(recipients)]);
    deliver(async () => to.map(({ email }) => ({ to: email, ...sharedEmail({ name: me?.name ?? "A teacher", url: `${appUrl()}/teachers/received/${item}`, settingsUrl: settingsUrl() }) })));
  });
  if (result?.error) return result;
  redirect("/teachers/shared?done=sent");
}

export async function keepCopy(id: string): Promise<NetworkState> {
  const { user } = await requireTeacher();
  let path = "";
  const result = await attempt(async () => {
    checkAction([id]);
    const saved = await saveCopy(user.id, id);
    path = saved.kind === "paper" ? `/papers/${saved.id}` : "/library/questions";
  });
  if (result?.error) return result;
  revalidatePath("/library", "layout");
  redirect(path);
}

export async function dismissItem(id: string): Promise<NetworkState> {
  const { user } = await requireTeacher();
  const result = await attempt(async () => {
    checkAction([id]);
    await hideItem(user.id, id);
  });
  if (result?.error) return result;
  redirect("/teachers/shared");
}

export async function takeBack(id: string): Promise<NetworkState> {
  const { user } = await requireTeacher();
  return attempt(async () => {
    checkAction([id]);
    await takeBackItem(user.id, id);
    return { message: "Taken back from anyone who hadn't saved a copy." };
  });
}

export async function reportTeacher(kind: "profile" | "item", id: string, _: NetworkState, form: FormData): Promise<NetworkState> {
  const { user } = await requireTeacher();
  const result = await attempt(async () => {
    checkAction([id], form);
    await sendReport(user.id, { kind, id, reason: text(form, "reason") as never, details: text(form, "details"), block: flag(form, "block") });
    const admins = (process.env.ADMIN_EMAILS ?? "").split(",").map(value => value.trim()).filter(Boolean);
    deliver(async () => admins.map(to => ({ to, ...reportEmail({ title: "New report on SetAndMark", lines: ["A teacher has reported something. Check it as soon as you can."], url: `${appUrl()}/admin/reports`, label: "Open reports" }) })));
  });
  if (result?.error) return result;
  redirect("/teachers?done=reported");
}

export async function appealDecision(id: string, _: NetworkState, form: FormData): Promise<NetworkState> {
  const { user } = await requireTeacher();
  return attempt(async () => {
    checkAction([id], form);
    await sendAppeal(user.id, id, text(form, "appeal"));
    return { message: "Appeal sent. We'll email you the result." };
  });
}

export async function settleReport(id: string, _: NetworkState, form: FormData): Promise<NetworkState> {
  const { user } = await requireAdmin();
  return attempt(async () => {
    checkAction([id], form);
    const result = await decideReport(user.id, { id, action: form.get("action") === "uphold" ? "uphold" : "dismiss", removeItem: flag(form, "remove"), pause: flag(form, "pause"), note: text(form, "note") });
    const contact = supportEmail();
    deliver(async () => [
      ...(result.reporter ? [{ to: result.reporter, ...reportEmail({ title: "We've checked your report", lines: [result.upheld ? "Thank you. We found a problem and have acted on it." : "Thank you. We looked into it and haven't taken action this time.", `If you disagree, ${contact ? `email ${contact}` : "contact us"} and we'll look again.`] }) }] : []),
      ...(result.upheld && result.subject ? [{ to: result.subject, ...reportEmail({
        title: "We've made a decision about your SetAndMark sharing",
        lines: [[result.removed ? "We've removed something you shared." : "", result.paused ? "We've paused your sharing with other teachers. You can still use the rest of SetAndMark." : ""].filter(Boolean).join(" "), `Reason: ${result.note}`, "If you think this is wrong, you can appeal."],
        url: `${appUrl()}/teachers/decisions`, label: "See the decision",
      }) }] : []),
    ]);
    revalidatePath("/admin", "layout");
    return { message: "Decision saved." };
  });
}

export async function settleAppeal(id: string, _: NetworkState, form: FormData): Promise<NetworkState> {
  await requireAdmin();
  return attempt(async () => {
    checkAction([id], form);
    const result = await decideAppeal(id, form.get("action") === "accept", text(form, "note"));
    deliver(async () => result.subject ? [{ to: result.subject, ...reportEmail({
      title: "The result of your appeal", lines: [result.accept ? "We've changed our decision and undone what we did." : "We've looked again and our decision stands.", `Reason: ${result.note}`], url: `${appUrl()}/teachers/decisions`, label: "See the decision",
    }) }] : []);
    revalidatePath("/admin", "layout");
    return { message: "Appeal decided." };
  });
}

export async function setOutsideSharing(_: NetworkState, form: FormData): Promise<NetworkState> {
  const { user, dept } = await requireTeacher();
  return attempt(async () => {
    checkNetwork();
    checkAction([], form);
    if (!dept || !await isDepartmentAdmin(user.id, dept.org.id)) return { error: "Only the head of department or an admin can change this." };
    const outsideSharing = flag(form, "outside");
    await db.insert(departmentSettings).values({ organizationId: dept.org.id, outsideSharing }).onConflictDoUpdate({ target: departmentSettings.organizationId, set: { outsideSharing } });
    revalidatePath("/school");
    return { message: outsideSharing ? "Teachers can share with other schools." : "Sharing with other schools is off." };
  });
}
