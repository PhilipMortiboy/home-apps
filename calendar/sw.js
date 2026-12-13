// Network first so updates show up straight away. Only good responses are
// cached; on an error page (404, 5xx) or when offline, the cached copy wins.
// Other apps on the same site share CacheStorage, so only our own old caches
// are cleared.
const APP = "period-planner";
const CACHE = APP + "-v1";
const FILES = ["./", "index.html", "manifest.webmanifest", "icon.svg", "apple-touch-icon.png", "icon-192.png", "icon-512.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith(APP + "-") && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  e.respondWith((async () => {
    const cached = () => caches.match(e.request, { ignoreSearch: true });
    let res;
    try {
      res = await fetch(e.request);
    } catch {
      return (await cached()) || Response.error();
    }
    if (res.ok) {
      const copy = res.clone();
      e.waitUntil(caches.open(CACHE).then(c => c.put(e.request, copy)));
      return res;
    }
    return (await cached()) || res;
  })());
});
