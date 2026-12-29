"use server";

import sharp from "sharp";
import { checkAction } from "@/lib/action-input";
import { revalidatePath } from "next/cache";
import * as z from "zod/v4";
import { hasPro } from "@/lib/credits";
import { db } from "@/lib/db";
import { branding, departmentSettings } from "@/lib/db/app-schema";
import { isDepartmentAdmin, requireTeacher } from "@/lib/session";
import type { FormState } from "./profile";

const MAX = 300 * 1024;

const schema = z.object({
  schoolName: z.string().trim().max(120).optional(),
  crestOnPapers: z.boolean(),
  headingColour: z.string().regex(/^#[0-9a-fA-F]{6}$/).optional(),
  removeCrest: z.boolean(),
});

export async function saveBranding(_: FormState, form: FormData): Promise<FormState> {
  const { user, dept } = await requireTeacher();
  checkAction([], form);
  const p = schema.safeParse({
    schoolName: (form.get("schoolName") as string) || undefined,
    crestOnPapers: form.get("crestOnPapers") === "on",
    headingColour: (form.get("headingColour") as string) || undefined,
    removeCrest: form.get("removeCrest") === "on",
  });
  if (!p.success) return { error: "Check the form" };
  let crest: string | null | undefined = undefined;
  const file = form.get("crest");
  if (file instanceof File && file.size > 0) {
    if (!(await hasPro(user.id, dept?.org.id))) return { error: "Adding a crest or logo is part of every paid plan. Your school or business name still prints on every paper." };
    if (file.size > MAX) return { error: "The crest must be under 300 KB. Try a smaller PNG." };
    if (!["image/png", "image/jpeg"].includes(file.type)) return { error: "Use a PNG or JPEG image for the crest." };
    const bytes = Buffer.from(await file.arrayBuffer());
    if (file.type === "image/png" ? bytes.subarray(0,8).toString("hex") !== "89504e470d0a1a0a" : bytes.subarray(0,3).toString("hex") !== "ffd8ff") return {error:"Choose a valid PNG or JPEG."};
    try {
      const image = sharp(bytes, { limitInputPixels: 4_000_000, failOn: "warning" });
      const metadata = await image.metadata();
      if (metadata.format !== file.type.slice(6) || (metadata.pages ?? 1) !== 1) return { error: "Choose a single PNG or JPEG image." };
      const safe = await image.rotate().resize(512, 512, { fit: "inside", withoutEnlargement: true }).png().toBuffer();
      if (safe.byteLength > MAX) return { error: "Try a smaller crest with fewer colours." };
      crest = `data:image/png;base64,${safe.toString("base64")}`;
    } catch {
      return { error: "Choose a valid PNG or JPEG up to four megapixels." };
    }
  }
  if (p.data.removeCrest) crest = null;
  const values = { schoolName: p.data.schoolName ?? null, crestOnPapers: p.data.crestOnPapers, headingColour: p.data.headingColour ?? null, ...(crest !== undefined ? { crest } : {}) };
  const scope = form.get("scope");
  if (scope !== "department" && scope !== "personal") return { error: "Choose where the crest belongs." };
  if (scope === "department") {
    if (!dept) return { error: "Join a department first." };
    if (!(await isDepartmentAdmin(user.id, dept.org.id))) return { error: "Only department admins can change the school's branding." };
    await db.insert(departmentSettings).values({ organizationId: dept.org.id, ...values }).onConflictDoUpdate({ target: departmentSettings.organizationId, set: values });
  } else {
    await db.insert(branding).values({ userId: user.id, ...values }).onConflictDoUpdate({ target: branding.userId, set: values });
  }
  revalidatePath("/school");
  return { ok: true };
}
