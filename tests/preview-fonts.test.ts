import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { expect, it } from "vitest";

it("serves the same preview fonts as the installed PDF reader", () => {
  const installed = join(process.cwd(), "node_modules/pdfjs-dist/standard_fonts");
  const served = join(process.cwd(), "public/pdf-fonts");
  expect(readdirSync(served).sort()).toEqual(readdirSync(installed).sort());
  for (const name of readdirSync(installed)) {
    expect(readFileSync(join(served, name)).equals(readFileSync(join(installed, name))), name).toBe(true);
  }
});
