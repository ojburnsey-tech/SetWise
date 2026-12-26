import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { createRequire } from "node:module";
import { createServer } from "node:net";
import { setTimeout as delay } from "node:timers/promises";

const { CI, DATABASE_URL, RESEND_API_KEY, ANTHROPIC_API_KEY, PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH, SETWISE_EVIDENCE_DIR } = process.env;
if (CI !== "true" || DATABASE_URL || RESEND_API_KEY || !ANTHROPIC_API_KEY?.includes("dummy")) throw new Error("Use an isolated demo environment.");
const { chromium } = createRequire(import.meta.url)("playwright-core");
const port = await new Promise((resolve, reject) => {
  const probe = createServer();
  probe.once("error", reject);
  probe.listen(0, "127.0.0.1", () => {
    const { port } = probe.address();
    probe.close(() => resolve(port));
  });
});
const url = "http://localhost:" + port;
const server = spawn(process.execPath, ["node_modules/next/dist/bin/next", "dev", "--hostname", "127.0.0.1", "--port", String(port)], {
  env: { ...process.env, PGLITE_DIR: "memory://", DATABASE_URL: "", RESEND_API_KEY: "", STRIPE_SECRET_KEY: "", TEACHER_NETWORK: "",
    ADMIN_EMAILS: "desktop@example.invalid", SETWISE_COUNT_DOWNLOADS: "on",
    ANTHROPIC_API_KEY: "sk-ant-dummy-replace-me", GOOGLE_CLIENT_ID: "", MICROSOFT_CLIENT_ID: "", NEXT_PUBLIC_SENTRY_DSN: "",
    NEXT_PUBLIC_PLAUSIBLE_DOMAIN: "", BETTER_AUTH_URL: url, NEXT_PUBLIC_APP_URL: url, BETTER_AUTH_SECRET: "isolated-demo-only-0123456789abcdef0123456789abcdef" },
  stdio: "ignore",
});
let browser;
let step = "server";
const issues = [];

async function journey(size, viewport, subject, level) {
  const phone = size === "phone";
  const page = await browser.newPage({ viewport, isMobile: phone, hasTouch: phone, reducedMotion: "reduce" });
  page.setDefaultTimeout(45000);
  const button = name => page.getByRole("button", { name, exact: true });
  const activate = async (node, key = "Enter") => {
    if (phone) await node.tap();
    else await node.press(key);
  };
  async function measure(name, button, scrollToControl = false) {
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
    await page.evaluate(() => document.fonts.ready);
    const initialBottom = await button.evaluate(el => Math.ceil(el.getBoundingClientRect().bottom));
    if (scrollToControl) {
      await button.scrollIntoViewIfNeeded();
      if (!phone) {
        await button.focus();
        assert.equal(await button.evaluate(el => document.activeElement === el), true);
      }
    }
    const metrics = await button.evaluate(el => {
      const { bottom, left, width, top, height } = el.getBoundingClientRect();
      return {
        bottom: Math.ceil(bottom),
        height: document.documentElement.scrollHeight,
        overflow: document.documentElement.scrollWidth - innerWidth,
        reachable: top >= 0 && bottom <= innerHeight && el.contains(document.elementFromPoint(left + width / 2, top + height / 2)),
      };
    });
    console.log(size, name, initialBottom, metrics);
    if (!metrics.reachable || metrics.overflow) issues.push(size + " " + name);
    if (SETWISE_EVIDENCE_DIR) await page.screenshot({ path: SETWISE_EVIDENCE_DIR + "/" + size + "-" + name + ".png" });
  }
  step = size + " sign-in";
  await page.goto(url + "/");
  await page.waitForLoadState("networkidle");
  await page.locator("#email").fill(size + "@example.invalid");
  await activate(page.locator('button[type="submit"]'));
  const signIn = page.getByRole("link", { name: /Open the sign-in link/ });
  await signIn.waitFor();
  const start = performance.now();
  await activate(signIn);
  step = size + " subject";
  await page.locator("#displayName").waitFor();
  await page.waitForLoadState("networkidle");
  await page.locator("#displayName").fill("Test Teacher");
  await page.getByRole("searchbox", { name: "Search subjects" }).fill(subject.toLowerCase() + " " + level.toLowerCase());
  await activate(page.getByRole("checkbox", { name: subject + " CCEA " + level, exact: true }), "Space");
  await button("Remove " + subject + " " + level).waitFor();
  if (size === "edit") {
    await activate(button("Add another subject"));
    const search = page.getByRole("searchbox", { name: "Search subjects" });
    await search.fill("gcse maths");
    const subjects = page.getByRole("group", { name: "Subjects", exact: true });
    await subjects.getByRole("checkbox", { name: "Mathematics CCEA GCSE", exact: true }).waitFor();
    assert.match(await subjects.locator("label").first().innerText(), /^Mathematics/);
    await subjects.getByRole("checkbox", { name: "Further Mathematics CCEA GCSE", exact: true }).waitFor();
    await search.fill("GCSE PE");
    await search.press("Enter");
    await activate(button("Remove Physical Education GCSE"));
    await activate(button("Add another subject"));
    await search.fill("GCSE Spanish");
    await search.press("Enter");
    await button("Remove Spanish GCSE").waitFor();
    await activate(button("Remove Spanish GCSE"));
  }
  const consent = page.getByRole("checkbox", { name: /I agree to the terms of use/ });
  assert.equal(await consent.isChecked(), false);
  await activate(consent, "Space");
  await measure("continue", button("Continue"));
  step = size + " create";
  await activate(button("Continue"));
  const write = button("Write my paper");
  const headings = ["Which exam is it for?", "What have you taught them?", "How long have you got?", "How should it look?", "Ready to write it?"];
  const heading = index => page.getByRole("heading", { name: headings[index], exact: true });
  await heading(0).waitFor();
  assert.ok((await page.locator(".paper-sheet").innerText()).includes(level + " " + subject));
  assert.equal(await page.locator('input[name="topics"]').count(), 2);
  if (size === "edit") {
    step = "skip the guide";
    await activate(page.getByRole("link", { name: "Skip the guide" }));
    await write.waitFor();
    await page.getByRole("link", { name: "Show me step by step" }).waitFor();
    await measure("form-start", write);
    const designs = page.getByRole("group", { name: "Template", exact: true });
    assert.equal(await designs.getByRole("radio").count(), 4);
    assert.equal(await designs.locator("img").count(), 4);
    await activate(button("See all"));
    assert.equal(await designs.getByRole("radio").count(), 33);
    await activate(designs.getByRole("radio", { name: "Minimal" }), "Space");
    await activate(button("Show fewer"));
    const choices = page.locator('input[name="topics"]');
    await choices.nth(0).uncheck();
    await choices.nth(1).uncheck();
    assert.equal(await write.isDisabled(), true);
    await choices.nth(0).check();
    await page.locator("#minutes").fill("15");
    await activate(page.getByText("More options", { exact: true }));
    await page.locator("#title").fill("My first quiz");
    const cover = page.getByRole("region", { name: "Your paper so far" });
    assert.match(await cover.innerText(), /My first quiz/);
    assert.match(await cover.innerText(), /15 minutes.*10/);
    assert.equal(await cover.getByRole("listitem").count(), 1);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), 0);
    assert.equal(await page.locator("#minutes").inputValue(), "15");
    assert.equal(await page.locator('input[name="topics"]:checked').count(), 1);
    await measure("write", write, true);
  } else {
    for (let i = 0; i < headings.length - 1; i++) {
      step = size + " guide " + (i + 1);
      await heading(i).waitFor();
      await page.getByRole("img", { name: "Step " + (i + 1) + " of 5" }).waitFor();
      const next = button("OK");
      if (i === 1 && !phone) {
        const topics = page.getByRole("group", { name: "Topics to test" }).getByRole("checkbox");
        await activate(topics.nth(0), "Space");
        await activate(topics.nth(1), "Space");
        assert.equal(await next.isDisabled(), true);
        await activate(topics.nth(0), "Space");
        await activate(topics.nth(1), "Space");
      }
      assert.equal(await next.isEnabled(), true);
      await measure("step-" + (i + 1), next, true);
      await activate(next);
    }
    step = size + " confirm";
    await heading(4).waitFor();
    await write.waitFor();
    await page.getByText(/Uses 1 credit of your/).waitFor();
    assert.equal(await page.locator('input[name="topics"]').count(), 2);
    assert.equal(await page.locator('input[name="minutes"]').inputValue(), "10");
    await measure("write", write);
    await delay(600);
  }
  assert.equal(await write.isEnabled(), true);
  const submit = performance.now();
  await activate(write);
  step = size + " review";
  await page.getByRole("article", { name: "Question paper" }).waitFor();
  const end = performance.now();
  console.log(size, "milliseconds", { toSubmit: Math.round(submit - start), writingAndReview: Math.round(end - submit), total: Math.round(end - start) });
  assert.ok(end - start < 180000);
  assert.match(page.url(), /\/papers\/[\w-]+$/);
  if (size === "edit") {
    const paper = page.getByRole("article", { name: "Question paper" });
    await paper.getByText("My first quiz", { exact: true }).waitFor();
    assert.match(await paper.innerText(), /15 minutes/);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), 0);
    await page.setViewportSize({ width: 1440, height: 930 });
    assert.equal(await page.getByRole("heading", { level: 1 }).innerText(), "My first quiz");
    await page.setViewportSize(viewport);
  }
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), 0);
  if (SETWISE_EVIDENCE_DIR) await page.screenshot({ path: SETWISE_EVIDENCE_DIR + "/" + size + "-review.png" });
  if (size === "phone") {
    step = "count successful downloads";
    const file = page.url().replace("/papers/", "/api/papers/") + "/file";
    for (const format of ["pdf", "docx"]) {
      const result = await page.request.get(file + "?format=" + format);
      assert.equal(result.status(), 200);
      assert.equal((await result.body()).subarray(0, 2).toString(), format === "pdf" ? "%P" : "PK");
    }
    assert.equal((await page.request.head(file)).status(), 200);
    assert.equal((await page.request.get(file + "?pupil=1&v=stale")).status(), 409);
    const visitor = await browser.newContext();
    assert.equal((await visitor.request.get(file)).status(), 401);
    step = "signed-out redirect";
    const signedOut = await visitor.newPage();
    await signedOut.goto(url + "/admin/activity");
    await signedOut.waitForURL(target => target.pathname === "/sign-in");
    assert.equal(await signedOut.getByRole("table", { name: "Teacher activity" }).count(), 0);
    await visitor.close();
    step = "non-admin redirect";
    await page.goto(url + "/admin/activity");
    await page.waitForURL(url + "/dashboard");
    assert.equal(await page.getByRole("table", { name: "Teacher activity" }).count(), 0);
  }
  if (size === "desktop") {
    step = "admin activity";
    await page.goto(url + "/admin");
    await activate(page.getByRole("link", { name: "Teacher activity", exact: true }));
    await page.waitForURL(url + "/admin/activity");
    const report = page.getByRole("table", { name: "Teacher activity" });
    await report.waitFor();
    const rows = await report.locator("tbody tr").evaluateAll(rows => rows.map(row => Array.from(row.cells, cell => cell.innerText)));
    assert.deepEqual(rows, [
      ["Sign-ups", "2", "0", "0"], ["First papers", "2", "0", "0"], ["Downloads", "2", "0", "0"],
      ["Returns", "0", "0", "0"], ["Upgrades", "0", "0", "0"],
    ]);
    for (const width of [1440, 390, 320]) {
      await page.setViewportSize({ width, height: 900 });
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), 0);
      if (SETWISE_EVIDENCE_DIR) await page.screenshot({ path: SETWISE_EVIDENCE_DIR + "/activity-" + width + ".png" });
    }
    console.log("Admin-only aggregate report matched two sign-ups, papers and downloads");
  }
  await page.close();
}

try {
  for (let i = 0; i < 80; i++) {
    if (server.exitCode !== null) throw new Error("The isolated demo server stopped.");
    if (await fetch(url + "/sign-in").then(r => r.ok).catch(() => false)) break;
    if (i === 79) throw new Error("The demo server did not start.");
    await delay(1000);
  }
  browser = await chromium.launch(PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH ? { executablePath: PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH } : { channel: "chrome" });
  await journey("phone", { width: 390, height: 844 }, "Business Studies", "A2");
  await journey("desktop", { width: 1440, height: 930 }, "Mathematics", "GCSE");
  await journey("edit", { width: 320, height: 1000 }, "Software Systems Development", "AS");
  assert.deepEqual(issues, []);
} catch (error) {
  console.error("Failure at", step, error.name, error.actual, error.expected, error.stack?.split("\n").find(line => line.includes("first-paper.mjs:"))?.match(/mjs:\d+/)?.[0]);
  process.exitCode = 1;
} finally {
  await browser?.close();
  server.kill("SIGTERM");
}
