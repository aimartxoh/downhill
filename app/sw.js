// Onomichi Downhill service worker: keeps the whole game (the HTML plus its models/, music/ and cats/ files)
// in the device cache so it opens and plays with no connection. VERSION is a hash of the game file written by the build:
// a new upload changes this file, the browser installs the new version in the background and the game offers "Actualizar".
const VERSION = "e50026e01491";
const CACHE = `onomichi-${VERSION}`;
const FILES = ["./", "index.html", "manifest.webmanifest", "icons/icon-192.png", "icons/icon-512.png", "icons/icon-maskable-512.png", "icons/apple-touch-icon.png", "icons/favicon-64.png", ...["models/ABUELO_GLB.glb", "models/BARRICADE_GLB.glb", "models/BASURA_GLB.glb", "models/BICI_GLB.glb", "models/BUDA_GLB.glb", "models/BUMP_GLB.glb", "models/CASA_GLB.glb", "models/CASA_T1_GLB.glb", "models/CASA_T2_GLB.glb", "models/CASITA_GLB.glb", "models/CAT_SIT_GLB.glb", "models/CAT_WALK_GLB.glb", "models/CAT_WALK_SPLIT_GLB.glb", "models/CONE_GLB.glb", "models/DOJO_GLB.glb", "models/GONDOLA_GLB.glb", "models/KEI_GLB.glb", "models/MOTO_GLB.glb", "models/NINA_GLB.glb", "models/NINO_GLB.glb", "models/PASILLO_GLB.glb", "models/PETAL_GLB.glb", "models/POLE_GLB.glb", "models/POLI_GLB.glb", "models/PUENTE_GLB.glb", "models/RAMEN_GLB.glb", "models/ROCKFALL_GLB.glb", "models/ROCK_GLB.glb", "models/SENAL_GLB.glb", "models/SHRINE_GLB.glb", "models/STAIRS_GLB.glb", "models/TAXI_GLB.glb", "models/TSUKUBAI_GLB.glb", "models/VAN_GLB.glb", "models/WALL_FENCE_GLB.glb", "models/WALL_PLASTER_GLB.glb", "models/WALL_STONE_GLB.glb", "music/night.mp3", "music/track1.mp3", "music/track2.mp3", "music/track3.mp3", "cats/cat01.webp", "cats/cat02.webp", "cats/cat03.webp", "cats/cat04.webp", "cats/cat05.webp", "cats/cat06.webp", "cats/cat07.webp", "cats/cat08.webp", "cats/cat09.webp", "cats/cat10.webp", "cats/cat11.webp", "cats/cat12.webp", "cats/cat13.webp", "cats/cat14.webp", "cats/cat15.webp", "cats/cat16.webp", "cats/cat17.webp", "cats/cat18.webp", "cats/cat19.webp", "cats/cat20.webp", "cats/sprite01.webp", "cats/sprite02.webp", "cats/sprite03.webp", "cats/sprite04.webp", "cats/sprite05.webp", "cats/sprite06.webp", "cats/sprite07.webp", "cats/sprite08.webp", "cats/sprite09.webp", "cats/sprite10.webp", "cats/sprite11.webp", "cats/sprite12.webp", "cats/sprite13.webp", "cats/sprite14.webp", "cats/sprite15.webp", "cats/sprite16.webp", "cats/sprite17.webp", "cats/sprite18.webp", "cats/sprite19.webp", "cats/sprite20.webp"]]; // + models, music, cat images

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
