// Service worker : l'app s'ouvre vite et garde ce qu'elle a déjà chargé
const V = 'qd-v1797808870';
const CORE = ['./', './index.html', './world3d.js', './vendor/post.min.js', './manifest.webmanifest', './icons/icon-192.png', './music/playlist.json'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(CORE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET' || r.headers.has('range')) return;
  const u = new URL(r.url); if (/\.(mp4|mp3)$/i.test(u.pathname)) return; // vidéos et musiques : en direct
  const page = r.mode === 'navigate' || /\.(html|js|json|webmanifest)$/i.test(u.pathname);
  if (page) { // réseau d'abord pour avoir la dernière version
    e.respondWith(fetch(r).then(res => { const c = res.clone(); caches.open(V).then(x => x.put(r, c)); return res; }).catch(() => caches.match(r)));
  } else { // images, polices, three.js : cache d'abord
    e.respondWith(caches.match(r).then(hit => hit || fetch(r).then(res => { if (res.ok || res.type === 'opaque') { const c = res.clone(); caches.open(V).then(x => x.put(r, c)); } return res; })));
  }
});
