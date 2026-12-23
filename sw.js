// Keeps a copy of the app on the phone so it opens with no internet.
const PRE = "my-calendar-", CACHE = PRE + "1";
const FILES = ["./", "index.html", "manifest.json", "figtree.woff2", "icons/icon-192.png", "icons/icon-512.png", "icons/apple-touch-icon.png"];
self.addEventListener("install", e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
// only this app's own old copies: other apps on the same github.io address keep theirs
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith(PRE) && n !== CACHE).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  const r = e.request;
  if (r.method !== "GET" || !r.url.startsWith(self.registration.scope)) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE), page = r.mode === "navigate", old = await c.match(page ? "./" : r, { ignoreSearch: true });
    const net = fetch(r).then(x => { if (x.ok) c.put(page ? "./" : r, x.clone()); return x; });
    if (!old) return net;
    if (!page) { net.catch(() => {}); return old; }
    return Promise.race([net.then(x => x.ok ? x : old).catch(() => old), new Promise(done => setTimeout(() => done(old), 2500))]);
  })());
});
