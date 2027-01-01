"use client";

import { showToast } from "@/lib/toast";
import { isInstalled, isIPhone } from "./installed";

export const savesByShare = () => isInstalled() && isIPhone() && typeof navigator.canShare === "function";

async function share(file: File) {
  try {
    await navigator.share({ files: [file] });
    return true;
  } catch (error) {
    return (error as Error).name === "AbortError";
  }
}

export async function handOver(blob: Blob, name: string) {
  const file = new File([blob], name || "paper.pdf", { type: blob.type || "application/pdf" });
  if (!navigator.canShare({ files: [file] })) return false;
  if (await share(file)) return true;
  showToast({
    text: "Your file is ready.",
    action: {
      label: "Open",
      run: () => void share(file).then((done) => {
        if (!done) showToast({ text: "Your phone couldn't open that file. Open Setwise in Safari to download it.", tone: "problem" });
      }),
    },
  });
  return true;
}
