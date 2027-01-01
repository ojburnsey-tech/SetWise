import { saveFile } from "@/components/ui/download-link";
import { savesByShare } from "./phone/hand-over";
import { readTrouble, tellTrouble } from "./trouble";
import { showToast } from "./toast";

let frame: HTMLIFrameElement | null = null;
let busy = false;

const printsInPage = () => navigator.pdfViewerEnabled !== false && !window.matchMedia("(pointer: coarse)").matches;

async function pagesOf(url: string) {
  const response = await fetch(url);
  if (response.status === 401) tellTrouble(readTrouble({ digest: "SIGNED_OUT" }));
  else if (!response.ok) tellTrouble({ text: "We couldn't make the pages to print. Try again in a moment.", signedOut: false });
  return response.ok ? URL.createObjectURL(await response.blob()) : null;
}

export async function printPaper(id: string, what: "paper" | "markscheme" = "paper") {
  if (busy) return;
  busy = true;
  if (savesByShare()) {
    showToast({ text: "Getting the pages ready. Choose Print on the next screen." });
    await saveFile(`/api/papers/${id}/file?format=pdf&what=${what}`);
    busy = false;
    return;
  }
  const inPage = printsInPage();
  const tab = inPage ? null : window.open("", "_blank");
  if (tab) tab.document.write("<title>Getting your pages ready</title><p style=\"font: 17px system-ui; padding: 24px\">Getting your pages ready…</p>");
  const wait = window.setTimeout(() => showToast({ text: "Getting the pages ready to print…" }), 250);
  try {
    const url = await pagesOf(`/api/papers/${id}/file?format=pdf&what=${what}`);
    window.clearTimeout(wait);
    if (!url) return tab?.close();
    setTimeout(() => URL.revokeObjectURL(url), 600_000);
    const open = () => void window.open(url, "_blank");
    if (!inPage) {
      if (tab) tab.location.href = url;
      else showToast({ text: "Your pages are ready.", action: { label: "Open to print", run: open } });
      return;
    }
    frame?.remove();
    frame = document.createElement("iframe");
    frame.title = "Pages to print";
    frame.tabIndex = -1;
    frame.setAttribute("aria-hidden", "true");
    frame.style.cssText = "position:fixed;right:0;bottom:0;width:1px;height:1px;border:0;opacity:0;pointer-events:none";
    const sheet = frame;
    await new Promise<void>((done, fail) => {
      sheet.onload = () => done();
      sheet.onerror = () => fail(new Error("Not shown"));
      sheet.src = url;
      document.body.append(sheet);
    });
    showToast(null);
    try {
      sheet.contentWindow!.focus();
      sheet.contentWindow!.print();
    } catch {
      showToast({ text: "Your pages are ready.", action: { label: "Open to print", run: open } });
    }
  } catch {
    window.clearTimeout(wait);
    tab?.close();
    tellTrouble({ text: "The pages didn't arrive. Check your connection, then try again.", signedOut: false });
  } finally {
    busy = false;
  }
}
