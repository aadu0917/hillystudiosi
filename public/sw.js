/* Works offline after the first visit. Pages and scripts always come fresh when there is a connection; pictures and the film are kept. */
const V = 'hs-27c5f04ba1', CORE = ['/', '/plus.css', '/plus.js', '/tools.js', '/features.js', '/assistant.js', '/block.js', '/font/host.woff2'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => Promise.all(CORE.map(u => c.add(u).catch(() => {}))))); self.skipWaiting(); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== V).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url); if (r.method !== 'GET' || u.origin !== location.origin || r.headers.has('range')) return;
  const keep = res => { if (res.ok && res.type === 'basic') { const c = res.clone(); e.waitUntil(caches.open(V).then(x => x.put(r.mode === 'navigate' ? '/' : r, c))); } return res; };
  if (/^\/(film|font|block|shots|covers)\//.test(u.pathname)) return e.respondWith(caches.match(r).then(h => h || fetch(r).then(keep)));
  if (r.mode === 'navigate' && u.pathname !== '/') return;
  e.respondWith(fetch(r).then(keep).catch(() => caches.match(r.mode === 'navigate' ? '/' : r, { ignoreSearch: true }).then(h => h || Response.error())));
});
