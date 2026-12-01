const CACHE = 'hasta-el-24-v1';
const BASE = new URL('./', self.location.href).pathname;
const SHELL = [
  BASE,
  `${BASE}index.html`,
  `${BASE}manifest.webmanifest`,
  `${BASE}favicon.png`,
  `${BASE}icons/icon-192.png`,
  `${BASE}icons/icon-512.png`,
  `${BASE}icons/apple-touch-icon.png`,
];
const PREFIXES = ['assets', 'icons', 'audio', 'images'].map((folder) => `${BASE}${folder}/`);

function isCacheable(pathname) {
  return SHELL.includes(pathname) || PREFIXES.some((prefix) => pathname.startsWith(prefix));
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE)
      .then((cache) => cache.addAll(SHELL))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === 'navigate') {
    event.respondWith(fetch(request).catch(() => caches.match(`${BASE}index.html`)));
    return;
  }

  if (!isCacheable(url.pathname)) return;

  const network = fetch(request).then((response) => {
    if (!response.ok) return response;
    const copy = response.clone();
    return caches.open(CACHE)
      .then((cache) => cache.put(request, copy))
      .then(() => response);
  });
  event.waitUntil(network);
  event.respondWith(caches.match(request).then((cached) => cached ?? network));
});
