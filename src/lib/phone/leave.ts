"use client";

import { emptyPocket } from "./pocket";
import { turnOffNotices } from "./notices";

export async function clearPhone() {
  await Promise.allSettled([emptyPocket(), turnOffNotices()]);
}
