// Newest version when online, the saved copy when there is no signal.
const CACHE = "lyrich-21", FILES = ["./", "menu.js", "menusL.js", "figtree.woff2", "pack.js", "lengths.js", "live.js", "wtview.js", "tidy.js", "syll.js", "chords.js", "qr.js", "watch.html", "navarro.svg", "site.js", "manifest.webmanifest", "icon-p192.png"];
self.addEventListener("install", e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))); });
self.addEventListener("activate", e => e.waitUntil((async () => { for (const k of await caches.keys()) if (k.startsWith("lyrich-") && k !== CACHE) await caches.delete(k); await self.clients.claim(); })()));
self.addEventListener("fetch", e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== "GET") return;
  if (u.pathname.endsWith("/version.txt")) return; // always asked fresh
  if (u.origin === location.origin && u.pathname.includes("/voice/")) { // the listener: big, and it never changes
    e.respondWith((async () => {
      const c = await caches.open("voice-1"), hit = await c.match(r.url);
      if (hit) return hit;
      const res = await fetch(r);
      if (res.ok && u.pathname.endsWith(".js")) c.put(r.url, res.clone());
      return res;
    })());
    return;
  }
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
