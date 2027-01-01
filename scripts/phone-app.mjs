import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { createServer } from "node:http";
import { createRequire } from "node:module";
import { mkdtemp } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { setTimeout as delay } from "node:timers/promises";

if (process.env.CI !== "true" || process.env.DATABASE_URL || !process.env.ANTHROPIC_API_KEY?.includes("dummy")) {
  throw new Error("Use an isolated CI runner with demo settings and a finished production build.");
}
const { chromium, devices } = createRequire(import.meta.url)("playwright-core");
const url = "http://localhost:3000";
const shots = process.env.DEMO_SCREENSHOTS;
const letters = [];
const post = createServer((request, response) => {
  let body = "";
  request.on("data", (piece) => { body += piece; });
  request.on("end", () => {
    letters.push(JSON.parse(body));
    response.setHeader("content-type", "application/json");
    response.end('{"id":"1"}');
  });
});
await new Promise((ready) => post.listen(3999, ready));

let server;
async function startServer() {
  server = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start"], {
    env: { ...process.env, DATABASE_URL: "", STRIPE_SECRET_KEY: "", GOOGLE_CLIENT_ID: "", MICROSOFT_CLIENT_ID: "", SETWISE_ALLOW_PGLITE: "1", PGLITE_DIR: "memory://",
      RESEND_API_KEY: "local", RESEND_BASE_URL: "http://localhost:3999" },
    stdio: "ignore",
  });
  for (let i = 0; i < 60; i++) {
    if (await fetch(url + "/sign-in").then((r) => r.ok).catch(() => false)) return;
    await delay(500);
  }
  throw new Error("The server didn't start");
}

async function newest(to, after) {
  for (let i = 0; i < 60; i++) {
    const letter = letters.slice(after).reverse().find((mail) => [mail.to].flat().includes(to));
    if (letter) return letter;
    await delay(200);
  }
  throw new Error("No email arrived");
}
const codeIn = (letter) => letter.text.match(/\b(\d{3}) (\d{3})\b/).slice(1).join("");

let browser;
let android;
let page;
let stage = "server";
const problems = [];
const step = (name) => { stage = name; console.log("Phone:", name); };
const capture = async (name, on = page) => { if (shots) await on.screenshot({ path: `${shots}/${name}.png` }); };
const fits = async (name, on = page) => assert.equal(await on.evaluate(() => document.documentElement.scrollWidth - innerWidth), 0, name + " is wider than the phone");
const button = (name, on = page) => on.getByRole("button", { name, exact: true });
const pocket = (on = page) => on.evaluate(async () => {
  const kept = await (await caches.open("setwise-pocket")).match("/pocket.json");
  return kept ? kept.json() : null;
});
const until = async (what, check) => {
  for (let i = 0; i < 60; i++) {
    const value = await check();
    if (value) return value;
    await delay(250);
  }
  throw new Error("Never happened: " + what);
};

async function askForCode(on, email) {
  const before = letters.length;
  await on.goto(url + "/sign-in");
  await on.waitForLoadState("networkidle");
  await on.locator("#email").fill(email);
  await on.locator('button[type="submit"]').click();
  await on.waitForURL(/check-email/);
  return newest(email, before);
}

async function joinIn(on, name) {
  await on.locator("#displayName").fill(name);
  await on.getByRole("searchbox", { name: "Search subjects" }).fill("business studies a2");
  await on.getByRole("checkbox", { name: /Business Studies/ }).first().check();
  await on.getByRole("checkbox", { name: /I agree to the terms of use/ }).check();
  await button("Continue", on).click();
  for (const title of ["Which exam is it for?", "What have you taught them?", "How long have you got?", "How should it look?"]) {
    await on.getByRole("heading", { name: title, exact: true }).waitFor();
    await button("OK", on).click();
  }
  await delay(700);
}

try {
  await startServer();
  const executablePath = process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH;
  browser = await chromium.launch(executablePath ? { executablePath } : { channel: "chrome" });
  const iphone = await browser.newContext({ ...devices["iPhone 15"], reducedMotion: "reduce" });
  await iphone.addInitScript(() => {
    Object.defineProperty(navigator, "standalone", { get: () => true });
    window.shared = [];
    navigator.canShare = (data) => Boolean(data?.files?.length);
    navigator.share = async (data) => {
      if (window.refuseShare) {
        window.refuseShare = false;
        throw new DOMException("Needs a tap", "NotAllowedError");
      }
      window.shared.push({ name: data.files[0].name, type: data.files[0].type, start: (await data.files[0].text()).slice(0, 4) });
    };
  });
  page = await iphone.newPage();
  page.setDefaultTimeout(20000);
  page.on("pageerror", (error) => problems.push(`${stage}: ${error.message}`));

  step("what a phone needs to install it");
  await page.goto(url + "/");
  const manifest = await page.evaluate(async () => (await fetch(document.querySelector('link[rel="manifest"]').href)).json());
  assert.equal(manifest.display, "standalone");
  assert.equal(manifest.scope, "/");
  for (const icon of [...manifest.icons, ...manifest.shortcuts.flatMap((s) => s.icons)]) {
    const size = await page.evaluate(async (src) => { const image = new Image(); image.src = src; await image.decode(); return `${image.naturalWidth}x${image.naturalHeight}`; }, icon.src);
    assert.equal(size, icon.sizes, icon.src);
  }
  const launch = await page.locator('link[rel="apple-touch-startup-image"]').evaluateAll((links) => links.map((l) => l.getAttribute("href")));
  assert.ok(launch.length >= 15);
  for (const href of launch) assert.equal((await page.request.get(url + href)).headers()["content-type"], "image/png", href);
  assert.equal(await page.evaluate(() => [...document.querySelectorAll('link[rel="apple-touch-startup-image"]')].filter((l) => matchMedia(l.media).matches).length), 1);
  assert.equal((await page.request.get(new URL(await page.locator('link[rel="apple-touch-icon"]').getAttribute("href"), url).href)).status(), 200);
  const worker = await page.request.get(url + "/sw.js");
  assert.equal(worker.headers()["cache-control"], "no-cache");

  step("sign in with the code");
  let letter = await askForCode(page, "phone@example.invalid");
  const right = codeIn(letter);
  const wrong = right === "000000" ? "111111" : "000000";
  await fits("check email");
  await page.locator("#code").fill(wrong);
  await page.getByText(/That code isn't right/).waitFor();
  await capture("code");
  await page.goto(url + "/sign-in");
  await page.getByRole("link", { name: "Type the code" }).click();
  await page.locator("#code").fill(`${right.slice(0, 3)} ${right.slice(3)}`);
  await page.waitForURL(/onboarding/);
  await joinIn(page, "Phone Teacher");

  step("a used code and too many tries");
  const outsider = await browser.newContext();
  const verify = (email, otp) => outsider.request.post(url + "/api/auth/sign-in/email-otp", { data: { email, otp }, headers: { origin: url } });
  assert.notEqual((await verify("phone@example.invalid", right)).status(), 200);
  const other = await outsider.newPage();
  const target = codeIn(await askForCode(other, "target@example.invalid"));
  for (let i = 0; i < 3; i++) assert.notEqual((await verify("target@example.invalid", target === "000000" ? "111111" : "000000")).status(), 200);
  assert.notEqual((await verify("target@example.invalid", target)).status(), 200);
  for (const path of ["send-verification-otp", "check-verification-otp", "verify-email", "reset-password", "change-email"]) {
    assert.equal((await outsider.request.post(`${url}/api/auth/email-otp/${path}`, { data: { email: "phone@example.invalid", type: "sign-in", otp: "1" }, headers: { origin: url } })).status(), 404, path);
  }
  assert.equal((await outsider.request.get(url + "/api/phone/papers")).status(), 401);

  step("write a paper and keep it on the phone");
  await button("Write my paper").click();
  await page.getByRole("article", { name: "Question paper" }).waitFor({ timeout: 60000 });
  const paper = new URL(page.url()).pathname;
  await page.goto(url + "/dashboard");
  await page.evaluate(() => navigator.serviceWorker.ready);
  const kept = await until("the paper is saved", async () => { const now = await pocket(); return now?.papers.length ? now : null; });
  assert.equal(`/papers/${kept.papers[0].id}`, paper);
  assert.equal(JSON.stringify(kept).includes("originalText"), false);
  const title = kept.papers[0].title;
  for (const path of ["/dashboard", "/library", "/phone", "/settings", paper, paper + "/mark-scheme", paper + "/board", paper + "/download"]) {
    await page.goto(url + path);
    await page.waitForLoadState("networkidle");
    await fits(path);
    await capture("screen" + path.replace(paper, "/paper").replaceAll("/", "-"));
  }

  step("the tab bar");
  await page.goto(url + "/library");
  for (const name of ["Classes", "All papers", "Templates", "School"]) {
    const box = await page.locator("nav.tab-bar").getByRole("link", { name, exact: true }).boundingBox();
    assert.ok(box.height >= 44 && box.width >= 44, name + " is too small to tap");
  }

  step("save a file through the share sheet");
  await page.goto(url + paper + "/download");
  await page.getByRole("link", { name: "Download PDF" }).click();
  const first = await until("the PDF is shared", () => page.evaluate(() => window.shared[0]));
  assert.equal(first.start, "%PDF");
  assert.match(first.name, /\.pdf$/);
  await page.evaluate(() => { window.refuseShare = true; });
  await page.getByRole("link", { name: "Download PDF" }).click();
  await button("Open").click();
  await until("the second try is shared", () => page.evaluate(() => window.shared.length === 2));

  step("no internet");
  await iphone.setOffline(true);
  await page.goto(url + paper + "/mark-scheme");
  await page.getByText("No internet").waitFor();
  await page.getByRole("heading", { name: title, exact: true }).waitFor();
  await page.getByText(/^Mark scheme: /).waitFor();
  await fits("offline mark scheme");
  await capture("offline-scheme");
  await page.getByRole("radio", { name: "Paper", exact: true }).click();
  await page.getByRole("article", { name: "Question paper" }).waitFor();
  await capture("offline-paper");
  await button("One question at a time").click();
  await page.getByText("Question 1 of").waitFor();
  await page.getByRole("button", { name: /^Show the answer/ }).click();
  await page.locator("[data-answer]").first().waitFor();
  await button("Next question").click();
  await page.getByText("Question 2 of").waitFor();
  await capture("offline-board");
  await button("Close").click();
  await button("All saved papers").click();
  await page.getByRole("heading", { name: "Saved on this phone" }).waitFor();
  await fits("offline list");
  await capture("offline-list");
  await page.reload();
  await page.getByRole("heading", { name: "Saved on this phone" }).waitFor();
  await page.goto(url + "/dashboard");
  await page.getByRole("heading", { name: "Saved on this phone" }).waitFor();
  await page.goto(url + "/offline?to=//evil.example/");
  assert.equal(await page.getByRole("link", { name: "Try again" }).getAttribute("href"), "/dashboard");

  step("a tap inside the app with no internet");
  await iphone.setOffline(false);
  await page.goto(url + "/library");
  await page.waitForLoadState("networkidle");
  await iphone.setOffline(true);
  await page.locator(`a[href="${paper}"]`).first().click();
  await page.getByRole("heading", { name: title }).first().waitFor();
  await capture("offline-tap");

  step("the internet comes back");
  await page.goto(url + "/library");
  await page.getByText("No internet").waitFor();
  await iphone.setOffline(false);
  await page.getByText("You're back online").waitFor();
  await page.getByRole("link", { name: /^Back to/ }).click();
  await page.waitForURL(url + "/library");

  step("nothing is sent twice");
  const version = (await pocket()).version;
  assert.equal((await page.request.get(`${url}/api/phone/papers?have=${version}`)).status(), 204);

  step("the server stops answering");
  server.kill("SIGSTOP");
  await page.goto(url + paper + "/board", { timeout: 30000 });
  await page.getByText("Question 1 of").waitFor();
  server.kill("SIGCONT");
  await page.goto(url + paper);
  assert.equal(new URL(page.url()).pathname, paper);

  step("install it for real, then notifications");
  android = await chromium.launchPersistentContext(await mkdtemp(join(tmpdir(), "phone-")), {
    ...(executablePath ? { executablePath } : { channel: "chrome" }), ...devices["Pixel 7"], permissions: ["notifications"], args: ["--enable-devtools-pwa-handler"],
  });
  const shopper = android.pages()[0] ?? await android.newPage();
  await shopper.goto(url + "/sign-in");
  const tools = await android.newCDPSession(shopper);
  assert.deepEqual((await tools.send("Page.getInstallabilityErrors")).installabilityErrors, []);
  const manifestId = new URL(manifest.id, url).href;
  await tools.send("PWA.install", { manifestId, installUrlOrBundleUrl: url + "/sign-in" });
  await tools.send("PWA.changeAppUserSettings", { manifestId, displayMode: "standalone" });
  const opening = android.waitForEvent("page");
  await tools.send("PWA.launch", { manifestId });
  const droid = await opening;
  droid.setDefaultTimeout(20000);
  droid.on("pageerror", (error) => problems.push(`${stage}: ${error.message}`));
  await droid.waitForURL(/sign-in/);
  assert.equal(await droid.evaluate(() => matchMedia("(display-mode: standalone)").matches), true);
  const cdp = await android.newCDPSession(droid);
  letter = await askForCode(droid, "phone@example.invalid");
  await droid.goto(letter.text.match(/https?:\S+/)[0]);
  await droid.waitForURL(/dashboard/);
  await droid.evaluate(() => navigator.serviceWorker.ready);
  await until("Android keeps the paper", async () => (await pocket(droid))?.papers.length);
  assert.equal(await droid.locator(".browser-only").first().isVisible(), false);
  const registration = await new Promise((found) => {
    cdp.on("ServiceWorker.workerRegistrationUpdated", ({ registrations }) => { if (registrations[0]) found(registrations[0]); });
    void cdp.send("ServiceWorker.enable");
  });
  const deliver = (data) => cdp.send("ServiceWorker.deliverPushMessage", { origin: url, registrationId: registration.registrationId, data });
  const notes = () => droid.evaluate(async () => (await (await navigator.serviceWorker.ready).getNotifications()).map((n) => ({ title: n.title, body: n.body, url: n.data.url })));
  await deliver(JSON.stringify({ title: "Your paper is ready", body: title, url: paper }));
  assert.deepEqual(await until("the notification shows", async () => { const all = await notes(); return all.length ? all : null; }), [{ title: "Your paper is ready", body: title, url: paper }]);
  await deliver(JSON.stringify({ title: "Odd", url: "//evil.example" }));
  assert.equal((await until("the second shows", async () => (await notes()).find((n) => n.title === "Odd"))).url, "/library");
  await droid.goto(url + "/phone");
  await droid.waitForLoadState("networkidle");
  await fits("phone page on Android", droid);
  await capture("android-phone-page", droid);
  await android.close();

  step("sign out empties the phone");
  await page.goto(url + "/settings");
  await page.waitForLoadState("networkidle");
  await button("Sign out").click();
  await page.waitForURL(url + "/");
  assert.equal(await pocket(), null);
  await iphone.setOffline(true);
  await page.goto(url + paper);
  await page.getByRole("heading", { name: "You're offline" }).waitFor();
  await capture("offline-empty");
  await iphone.setOffline(false);

  assert.deepEqual(problems, []);
  step("complete");
} catch (error) {
  if (page) await capture("failure").catch(() => {});
  console.error("Failure at", stage, error.message?.slice(0, 600), error.stack?.split("\n").filter((line) => line.includes("phone-app.mjs:")).at(-1));
  if (problems.length) console.error(problems);
  process.exitCode = 1;
} finally {
  await android?.close();
  await browser?.close();
  server?.kill("SIGCONT");
  server?.kill("SIGTERM");
  post.close();
}
