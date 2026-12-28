const CACHE = "myteck-football-shell-v1";
self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(["/"])));
  self.skipWaiting();
});
self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key)));
    await self.clients.claim();
  })());
});
self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin || url.pathname.startsWith("/_next/")) return;
  event.respondWith(fetch(event.request).then((response) => {
    if (response.ok && event.request.mode === "navigate") {
      const copy = response.clone();
      void caches.open(CACHE).then((cache) => cache.put("/", copy));
    }
    return response;
  }).catch(async () => {
    const cached = await caches.match("/");
    return cached || Response.error();
  }));
});
self.addEventListener("push", (event) => {
  let data = {};
  try { data = event.data ? event.data.json() : {}; } catch { data = { title: "Myteck Football", body: event.data?.text() || "" }; }
  const title = data.title || "Myteck Football Intelligence";
  const options = {
    body: data.message || data.body || "Une nouvelle information football est disponible.",
    icon: "/icon-192.png",
    badge: "/icon-192.png",
    tag: data.id || "myteck-football-alert",
    data: { url: data.href || "/" },
    renotify: false
  };
  event.waitUntil(self.registration.showNotification(title, options));
});
self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const target = new URL(event.notification.data?.url || "/", self.location.origin).href;
  event.waitUntil((async () => {
    const clientsList = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    for (const client of clientsList) {
      if ("focus" in client) { await client.focus(); if ("navigate" in client) await client.navigate(target); return; }
    }
    if (self.clients.openWindow) await self.clients.openWindow(target);
  })());
});
