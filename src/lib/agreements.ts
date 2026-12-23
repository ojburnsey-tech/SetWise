import "server-only";
import { db, type DB } from "@/lib/db";
import { agreement } from "@/lib/db/app-schema";
import { LEGAL_VERSION } from "@/lib/legal/identity";

type Exec = DB | Parameters<Parameters<DB["transaction"]>[0]>[0];
export type LegalDocument = "terms" | "privacy-notice-shown" | "school-terms" | "school-data-agreement";

export async function recordAgreement(userId: string, documents: LegalDocument[], exec: Exec = db) {
  await exec.insert(agreement).values(documents.map((document) => ({ userId, document, version: LEGAL_VERSION }))).onConflictDoNothing();
}
