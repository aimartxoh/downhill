// Onomichi Downhill service worker: keeps the whole game (one HTML file with every model, sound and the 3D engine inside)
// in the device cache so it opens and plays with no connection. VERSION is a hash of the game file written by the build:
// a new upload changes this file, the browser installs the new version in the background and the game offers "Actualizar".
const VERSION = "57f1045f401d";
const CACHE = `onomichi-${VERSION}`;
const FILES = ["./", "index.html", "manifest.webmanifest", "icons/icon-192.png", "icons/icon-512.png", "icons/icon-maskable-512.png", "icons/apple-touch-icon.png", "icons/favicon-64.png"];

self.addEventListener("install", (event) => {
  // fetch fresh copies (bypass the HTTP cache) so a new version never caches an old file
  event.waitUntil(caches.open(CACHE).then((cache) => Promise.all(FILES.map((f) => fetch(new Request(f, { cache: "reload" })).then((r) => { if (!r.ok) throw new Error(`${f}: ${r.status}`); return cache.put(f, r); })))));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k.startsWith("onomichi-") && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener("message", (event) => { if (event.data === "skipWaiting") self.skipWaiting(); });

self.addEventListener("fetch", (event) => {
  const req = event.request, url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== self.location.origin) return; // the online leaderboard (Supabase) goes straight to the network
  if (req.mode === "navigate") { // the game page: always from the cache (offline-first), network only if it is somehow missing
    event.respondWith(caches.open(CACHE).then((c) => c.match("index.html")).then((hit) => hit || fetch(req)));
    return;
  }
  event.respondWith(caches.match(req, { ignoreSearch: true }).then((hit) => hit || fetch(req)));
});
