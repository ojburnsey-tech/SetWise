import { writeFileSync } from "node:fs";
import { renderPdf } from "@/lib/export/pdf";
import { SAMPLE_PAPER, SAMPLE_PDF } from "@/lib/sample-paper";
import { MINIMAL } from "@/lib/templates";

async function main() {
  const pdf = await renderPdf({ content: SAMPLE_PAPER, style: MINIMAL, levelLabel: "AS", subjectLabel: "Business Studies", what: "both" });
  writeFileSync(`public${SAMPLE_PDF}`, new Uint8Array(pdf));
  console.log(`Wrote public${SAMPLE_PDF}`);
}

main();
