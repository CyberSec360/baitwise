/* Baitwise service worker: makes the app installable and lets the quick check work offline.
   Bump VERSION whenever you change any file in SHELL. */
const VERSION = 'baitwise-v2';
const SHELL = ['/', '/privacy.html', '/privacy.css', '/privacy.js', '/app.js', '/rules.js', '/styles.css', '/manifest.webmanifest',
  '/lang/ar.js', '/lang/de.js', '/lang/en.js', '/lang/es.js', '/lang/fa.js', '/lang/fr.js', '/lang/hi.js', '/lang/id.js', '/lang/it.js', '/lang/ja.js', '/lang/pt.js', '/lang/ru.js', '/lang/tl.js', '/lang/tr.js', '/lang/ur.js', '/lang/zh.js',
  '/fonts/Geist-Variable.woff2', '/icons/icon-192.png', '/icons/icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return;   // never touch other sites

  if (req.mode === 'navigate') {
    // Pages are served from the cache by path only, so text shared into the app
    // (in the ?text= part of the address) is never sent over the network.
    const path = url.pathname === '/index.html' ? '/' : url.pathname;
    e.respondWith(caches.open(VERSION).then(async c => {
      const hit = await c.match(path);
      const fresh = fetch(path, {credentials: 'omit'}).then(r => { if (r.ok) c.put(path, r.clone()); return r; });
      if (hit) { e.waitUntil(fresh.catch(() => {})); return hit; }
      return fresh.catch(async () => (await c.match('/')) || Response.error());
    }));
    return;
  }

  e.respondWith(caches.open(VERSION).then(async c => {
    const hit = await c.match(req);
    if (hit) return hit;
    const r = await fetch(req);
    if (r.ok && r.type === 'basic') c.put(req, r.clone());
    return r;
  }));
});
