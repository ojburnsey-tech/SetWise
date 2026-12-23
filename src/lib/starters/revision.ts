import "server-only";
import { createHash } from "node:crypto";
import type { Starter } from "./index";

export function starterRevision(set: Starter) {
  return createHash("sha256").update(JSON.stringify(set)).digest("hex").slice(0, 20);
}
