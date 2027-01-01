const SHELL = `app-shell-${new URL(self.location.href).searchParams.get("v") ?? "0"}`;
const OFFLINE = "/offline";
const PATIENCE_MS = 12000;

async function fillShell() {
  const cache = await caches.open(SHELL);
  const page = await fetch(OFFLINE, { cache: "reload", credentials: "omit" });
  if (!page.ok) throw new Error("The offline page is missing");
  const html = await page.clone().text();
  const files = new Set(["/app/icon-192.png"]);
  for (const [, file] of html.matchAll(/(static\/[\w./~@()[\]-]+\.(?:js|css|woff2))/g)) files.add(`/_next/${file}`);
  await Promise.all([...files].map(async (file) => {
    const response = await fetch(file, { credentials: "omit" });
    if (!response.ok) throw new Error(`Missing ${file}`);
    await cache.put(file, response);
  }));
  await cache.put(OFFLINE, page);
}

self.addEventListener("install", (event) => {
  event.waitUntil(fillShell().then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    for (const name of await caches.keys()) if (name.startsWith("app-shell-") && name !== SHELL) await caches.delete(name);
    await self.clients.claim();
  })());
});

async function savedPage() {
  const saved = await (await caches.open(SHELL)).match(OFFLINE);
  return saved ?? Response.error();
}

async function open(request) {
  const url = new URL(request.url);
  let timer;
  const tooSlow = new Promise((_, fail) => {
    timer = setTimeout(() => fail(new Error("Too slow")), PATIENCE_MS);
  });
  try {
    return await Promise.race([fetch(request), tooSlow]);
  } catch {
    if (url.pathname === OFFLINE) return savedPage();
    return Response.redirect(`${OFFLINE}?to=${encodeURIComponent(url.pathname + url.search)}`, 302);
  } finally {
    clearTimeout(timer);
  }
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) return;
  if (request.mode === "navigate") {
    if (url.pathname.startsWith("/api/")) return;
    event.respondWith(open(request));
    return;
  }
  if (url.pathname.startsWith("/_next/static/") || url.pathname === "/app/icon-192.png") {
    event.respondWith(caches.open(SHELL).then((cache) => cache.match(url.pathname)).then((saved) => saved ?? fetch(request)));
  }
});

self.addEventListener("push", (event) => {
  let note = {};
  try {
    note = event.data?.json() ?? {};
  } catch {
    note = {};
  }
  const url = typeof note.url === "string" && /^\/(?!\/)/.test(note.url) ? note.url : "/library";
  event.waitUntil(self.registration.showNotification(note.title || "Your paper is ready", {
    body: note.body || "Open it to check it before you print.",
    icon: "/app/icon-192.png",
    tag: note.tag || url,
    data: { url },
  }));
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url = new URL(event.notification.data?.url ?? "/library", self.location.origin).href;
  event.waitUntil((async () => {
    const pages = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    const there = pages.find((page) => page.url === url);
    if (there) return there.focus();
    return self.clients.openWindow(url);
  })());
});
