import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";
import { writeFile } from "node:fs/promises";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright-core");
const { CI, DATABASE_URL, PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH, SETWISE_EVIDENCE_DIR } = process.env;
if (CI !== "true" || DATABASE_URL) throw new Error("Use an isolated local production build.");
const baseURL = "http://localhost:3000";
const browser = await chromium.launch(PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH ? { executablePath: PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH } : { channel: "chrome" });
const files = new Set();
const issues = [];
const clean = text => text.normalize("NFKC").replace(/\s+/gu, "");
let scans = 0;

async function checkFile(request, href, sample, answers) {
  const name = href.split("/").pop();
  assert.match(name, /^setandmark-[a-z0-9-]+-(questions|answers)\.pdf$/);
  assert.equal(name.endsWith("-answers.pdf"), answers);
  assert.equal(files.has(name), false, name);
  files.add(name);
  const result = await request.get(href, { maxRedirects: 0 });
  assert.equal(result.status(), 200, name);
  assert.equal(result.headers()["content-type"], "application/pdf");
  assert.equal(result.headers()["content-disposition"], 'attachment; filename="' + name + '"');
  assert.equal(result.headers()["set-cookie"], undefined);
  const input = await result.body();
  if (SETWISE_EVIDENCE_DIR) await writeFile(SETWISE_EVIDENCE_DIR + "/" + name, input);
  const pdf = input.toString("latin1");
  assert.ok(pdf.startsWith("%PDF-"), name);
  assert.equal(pdf.match(/\/Type \/Page\b/g)?.length, 1, name);
  assert.match(pdf, /\/MediaBox \[0 0 595\.\d+ 841\.\d+\]/);
  const text = clean(execFileSync("pdftotext", ["-", "-"], { input, encoding: "utf8" }));
  for (const part of [...sample.intro, ...sample.questions]) {
    if (!text.includes(clean(part))) issues.push([name, "missing text", part]);
  }
  for (const part of sample.key) {
    if (text.includes(clean(part)) !== answers) issues.push([name, "answer separation", part]);
  }
  await result.dispose();
}

async function guides() {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 740 } });
  const page = await context.newPage();
  await page.goto("/subjects");
  const links = await page.locator("main li a").evaluateAll(nodes => nodes.map(a => a.getAttribute("href")));
  assert.equal(links.length, 68);
  assert.equal(new Set(links).size, links.length);
  const sitemap = await (await page.request.get("/sitemap.xml")).text();
  let courses = 0;
  for (const link of links) {
    assert.match(link, /^\/(subjects\/[a-z0-9-]+|ccea-business)$/);
    assert.ok(sitemap.includes(link + "</loc>"), link);
    const response = await page.goto(link);
    assert.equal(response.status(), 200, link);
    assert.equal(response.headers()["set-cookie"], undefined, link);
    assert.equal(new URL(await page.locator('link[rel="canonical"]').getAttribute("href")).pathname, link);
    assert.equal(await page.locator("h1").count(), 1);
    const samples = await page.locator("article[id^='sample-']").evaluateAll(articles => articles.map(article => {
      const text = selector => Array.from(article.querySelectorAll(selector), el => el.textContent);
      return {
        intro: text(":scope > h3, :scope > p"),
        questions: text(":scope > ol li"),
        key: text("details li, details p"),
        hrefs: Array.from(article.querySelectorAll("a[download]"), a => a.getAttribute("href")),
      };
    }));
    assert.equal(samples.length, link.includes("gcse-") ? 1 : 2, link);
    for (const sample of samples) {
      courses++;
      assert.equal(sample.intro.length, 3);
      assert.equal(sample.questions.length, 2);
      assert.equal(sample.key.length, 3);
      assert.equal(sample.hrefs.length, 2);
      for (const href of sample.hrefs) assert.match(href, /^\/samples\/[a-z0-9-]+\.pdf$/);
      await checkFile(page.request, sample.hrefs[0], sample, false);
      await checkFile(page.request, sample.hrefs[1], sample, true);
    }
    await page.locator("article details").evaluateAll(nodes => nodes.forEach(node => { node.open = true; }));
    if (await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)) issues.push([link, "320px overflow"]);
  }
  assert.equal((await page.request.get("/samples/setandmark-sample-as1-class-test.pdf")).status(), 200);
  for (const invalid of ["unknown.pdf", "constructor", "setandmark-business-as-questions.pdf.extra"]) {
    assert.equal((await page.request.get("/samples/" + invalid)).status(), 404);
  }
  console.log(links.length, "guides,", courses, "courses,", files.size, "unique one-page downloads without signing in or using JavaScript");
  await context.close();
}

async function checkEarlySearch() {
  const page = await browser.newPage({ baseURL, viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const scripts = Promise.withResolvers();
  await page.route("**/*", async route => {
    if (route.request().resourceType() === "script") await scripts.promise;
    await route.continue();
  });
  const search = page.getByRole("searchbox", { name: "Search subjects" });
  try {
    await page.goto("/subjects", { waitUntil: "commit" });
    await search.fill("GCSE maths");
    assert.equal(await page.locator("main li a").count(), 68);
  } finally {
    scripts.resolve();
  }
  await page.getByRole("status").filter({ hasText: "2 guides" }).waitFor();
  assert.equal(await search.inputValue(), "GCSE maths");
  assert.equal(await page.locator("main li a").count(), 2);
  await page.close();
  console.log("Search applied text entered before the page finished loading");
}

async function checkScreen(size, viewport) {
  const phone = size !== "desktop";
  const page = await browser.newPage({ baseURL, viewport, hasTouch: phone, isMobile: phone, reducedMotion: phone ? "no-preference" : "reduce" });
  await page.addInitScript({ path: require.resolve("axe-core") });
  async function check(name) {
    if (await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)) issues.push([name, size, "overflow"]);
    const errors = await page.evaluate(async () => {
      const report = await window.axe.run(document, { runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"] } });
      return report.violations.map(v => [v.id, v.nodes.map(n => n.target)]);
    });
    scans++;
    if (errors.length) issues.push([name, size, errors]);
    if (SETWISE_EVIDENCE_DIR) await page.screenshot({ path: SETWISE_EVIDENCE_DIR + "/" + name + "-" + size + ".png" });
  }
  await page.goto("/", { waitUntil: "networkidle" });
  assert.equal(await page.locator("[data-sw-root] > canvas").isVisible(), false);
  assert.equal(await page.locator("#email").isVisible(), true);
  assert.equal(await page.getByRole("region", { name: "Example paper" }).count(), 0);
  await check("opening");
  await page.getByRole("navigation", { name: "More about SetAndMark" }).getByRole("link", { name: "How it works" }).click();
  await page.waitForURL("**/how-it-works");
  const example = page.getByRole("region", { name: "Example paper" });
  await example.getByText("Check the calculation").press("Enter");
  await example.getByText(/£110 a week/).waitFor();
  assert.equal(await page.getByRole("link", { name: "Try free questions by subject" }).getAttribute("href"), "/subjects");
  await check("how-it-works");
  await page.getByRole("navigation", { name: "Site" }).getByRole("link", { name: "Subjects" }).click();
  const search = page.getByRole("searchbox", { name: "Search subjects" });
  await search.waitFor();
  await page.evaluate(() => document.fonts.ready);
  await check("guides");
  const filters = page.getByRole("radiogroup", { name: "Qualification" });
  assert.equal(await filters.getByRole("radio").evaluateAll(nodes => nodes.every(node => node.scrollHeight <= node.clientHeight && node.scrollWidth <= node.clientWidth)), true);
  await search.fill("maths");
  await page.getByRole("radio", { name: "GCSE" }).click();
  assert.equal(await page.locator("main li a").count(), 2);
  await search.fill("A2 software");
  await page.getByText(/No matches/).waitFor();
  await check("empty");
  await page.getByRole("button", { name: "Clear filters" }).click();
  assert.equal(await search.evaluate(node => node === document.activeElement), true);
  await search.fill("Business Studies A2");
  const link = page.getByRole("link", { name: "Business Studies AS and A2" });
  await link.press("Enter");
  await page.getByRole("heading", { name: "Free AS and A2 samples" }).waitFor();
  if (phone) {
    await page.getByRole("link", { name: "A2 questions" }).tap();
    await page.waitForURL(/#sample-A2$/);
    const top = await page.locator("#sample-A2").evaluate(el => el.getBoundingClientRect().top);
    assert.ok(top >= 68 && top < viewport.height, "Jump link obscured by header");
  }
  await page.locator("#sample-A2 summary").press("Enter");
  await page.locator("#sample-A2 details a").waitFor();
  await check("answers");
  await page.goto("/subjects/gcse-mathematics", { waitUntil: "networkidle" });
  await check("maths");
  await page.close();
}

try {
  await checkEarlySearch();
  await guides();
  await checkScreen("compact", { width: 320, height: 740 });
  await checkScreen("phone", { width: 390, height: 844 });
  await checkScreen("desktop", { width: 1440, height: 930 });
  console.log(scans, "axe scans");
  assert.deepEqual(issues, []);
} finally {
  await browser.close();
}
