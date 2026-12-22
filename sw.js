// Newest version when online, the saved copy when there is no signal.
const CACHE = "lyrich-2", FILES = ["./", "pack.js", "lengths.js", "site.js", "manifest.webmanifest", "icon-192.png"];
self.addEventListener("install", e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))); });
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== "GET") return;
  const font = /^fonts\.(googleapis|gstatic)\.com$/.test(u.host);
  if (!font && u.origin !== location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    if (font) { const hit = await c.match(r); if (hit) return hit; }
    try {
      const res = font ? await fetch(r) : await fetch(r.url, { cache: "no-cache", signal: AbortSignal.timeout(6000) });
      if (res.ok || res.type === "opaque") c.put(r, res.clone());
      return res;
    } catch (err) { return (await c.match(r, { ignoreSearch: true })) || (r.mode === "navigate" && await c.match("./")) || Response.error(); }
  })());
});
