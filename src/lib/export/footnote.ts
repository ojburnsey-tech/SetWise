import { strFromU8, strToU8, unzipSync, zipSync } from "fflate";
import { NOT_OFFICIAL, footLine } from "@/lib/papers/types";

const safe = (text: string) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export function noted(file: Buffer, note?: string) {
  if (!note) return file;
  const parts = unzipSync(new Uint8Array(file));
  for (const name of Object.keys(parts)) {
    if (/^word\/footer\d+\.xml$/.test(name)) parts[name] = strToU8(strFromU8(parts[name]).replaceAll(NOT_OFFICIAL, safe(footLine(note))));
  }
  return Buffer.from(zipSync(parts));
}
