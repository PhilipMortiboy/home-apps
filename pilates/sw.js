// Generated from packages/offline/sw.js when publishing. Do not edit the published copy.
// Network first so updates show up straight away. Only good responses are
// cached; on an error page (404, 5xx) or when offline, the cached copy wins.
// Every app on philipmortiboy.github.io shares one CacheStorage, so this worker
// must only ever read and clear its own caches.
const APP = {
  "cache": "tresza-training-v1",
  "owns": "tresza-training-",
  "files": [
    "./",
    "index.html",
    "manifest.webmanifest",
    "icon.svg",
    "apple-touch-icon.png",
    "icon-192.png",
    "icon-512.png",
    "figure.js",
    "illustrations.js",
    "exercises.js",
    "achievements.js",
    "figure3d.js",
    "vendor/three.min.js",
    "vendor/GLTFLoader.js",
    "model/tresza_mh.json",
    "model/hair.png",
    "model/eye.png",
    "model/brows.png",
    "model/lashes.png",
    "asset-versions.js"
  ],
  "alwaysCheck": false,
  "sameOriginOnly": false,
  "versioned": true
};
// Large files are saved per version (file?v=fingerprint): the app reads the saved
// copy directly and only asks the network for a version it doesn't have.
if (APP.versioned) try { importScripts("asset-versions.js"); } catch {}
const VERSIONS = self.ASSET_VERSIONS || {};
const versioned = f => VERSIONS[f] ? `${f}?v=${VERSIONS[f]}` : f;

// Remove every saved version of a file except this one.
async function dropOthers(cache, url) {
  const keep = new URL(url, self.location).href;
  for (const k of await cache.keys(keep, { ignoreSearch: true })) if (k.url !== keep) await cache.delete(k);
}

self.addEventListener("install", e => {
  e.waitUntil((async () => {
    const cache = await caches.open(APP.cache), need = [];
    // A large file with any saved version is left alone: the app fetches a newer one when it needs it.
    for (const f of APP.files) if (!VERSIONS[f] || !(await cache.match(f, { ignoreSearch: true }))) need.push(versioned(f));
    await cache.addAll(need);
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", e => {
  e.waitUntil((async () => {
    const old = (await caches.keys()).filter(k => k.startsWith(APP.owns) && k !== APP.cache);
    await Promise.all(old.map(k => caches.delete(k)));
    const cache = await caches.open(APP.cache);
    for (const f in VERSIONS) if (await cache.match(versioned(f))) await dropOthers(cache, versioned(f));
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  if (APP.sameOriginOnly && new URL(e.request.url).origin !== location.origin) return; // always live, never cached
  e.respondWith((async () => {
    const cache = await caches.open(APP.cache);
    const cached = () => cache.match(e.request, { ignoreSearch: true });
    let res;
    try {
      // "no-cache" asks the server every time; without it GitHub Pages files can be 10 minutes old.
      res = await (APP.alwaysCheck ? fetch(e.request, { cache: "no-cache" }) : fetch(e.request));
    } catch {
      return (await cached()) || Response.error();
    }
    if (!res.ok) return (await cached()) || res;
    const copy = res.clone();
    e.waitUntil((async () => {
      await cache.put(e.request, copy);
      if (APP.versioned && new URL(e.request.url).searchParams.has("v")) await dropOthers(cache, e.request.url);
    })());
    return res;
  })());
});
