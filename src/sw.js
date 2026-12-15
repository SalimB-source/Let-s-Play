/* Service worker — précache tous les assets publics à l'installation.
 * Le manifeste `precache-assets.json` est généré au build (vite.config.js)
 * et liste chaque fichier de public/. */
const CACHE_VERSION = 'lp-precache-v2';
const CACHE_NAME = `${CACHE_VERSION}`;

function scopeUrl(path = '') {
  return new URL(path, self.registration.scope).toString();
}

async function broadcast(message) {
  const clients = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
  for (const client of clients) client.postMessage(message);
}

async function precacheAll() {
  const manifestUrl = scopeUrl('precache-assets.json');
  let assets = [];
  try {
    const res = await fetch(manifestUrl, { cache: 'no-store' });
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data)) assets = data;
      else if (Array.isArray(data.assets)) assets = data.assets;
    }
  } catch (_) {
    // pas de manifeste : on met quand même la coquille en cache
  }

  // Coquille + manifeste lui-même.
  const shell = [
    scopeUrl(''),
    scopeUrl('index.html'),
    scopeUrl('manifest.webmanifest'),
    manifestUrl,
  ];

  const urls = Array.from(new Set([...shell, ...assets.map((p) => scopeUrl(p))]));
  const total = urls.length;
  let done = 0;
  let failed = 0;

  const cache = await caches.open(CACHE_NAME);
  await broadcast({ type: 'PRECACHE_START', total });

  // Téléchargement par lots pour ne pas saturer le réseau.
  const BATCH = 6;
  for (let i = 0; i < urls.length; i += BATCH) {
    const batch = urls.slice(i, i + BATCH);
    await Promise.all(batch.map(async (url) => {
      try {
        // Requête explicite (pas de query) ; on met en cache la réponse.
        const req = new Request(url, { cache: 'no-cache' });
        const res = await fetch(req);
        if (res && (res.ok || res.type === 'opaque')) {
          await cache.put(req, res.clone());
        } else {
          failed += 1;
        }
      } catch (_) {
        failed += 1;
      } finally {
        done += 1;
      }
    }));
    await broadcast({ type: 'PRECACHE_PROGRESS', done, total, failed });
  }

  await broadcast({ type: 'PRECACHE_DONE', done, total, failed });
}

async function handleRangeRequest(req) {
  const cache = await caches.open(CACHE_NAME);
  const cached = await cache.match(req, { ignoreSearch: true });
  if (!cached) return fetch(req);

  const rangeHeader = req.headers.get('range');
  if (!rangeHeader) return cached;

  const buf = await cached.arrayBuffer();
  const size = buf.byteLength;
  const match = /^bytes=(\d+)?-(\d+)?$/.exec(rangeHeader);
  if (!match) return cached;

  const start = match[1] !== undefined ? Number(match[1]) : 0;
  const end = match[2] !== undefined ? Number(match[2]) : size - 1;
  if (Number.isNaN(start) || Number.isNaN(end) || start > end || start >= size) {
    return new Response(null, {
      status: 416,
      headers: { 'Content-Range': `bytes */${size}` },
    });
  }

  const chunk = buf.slice(start, end + 1);
  return new Response(chunk, {
    status: 206,
    statusText: 'Partial Content',
    headers: {
      'Content-Type': cached.headers.get('Content-Type') || 'application/octet-stream',
      'Content-Length': String(chunk.byteLength),
      'Content-Range': `bytes ${start}-${end}/${size}`,
      'Accept-Ranges': 'bytes',
    },
  });
}

self.addEventListener('install', (event) => {
  // Activation immédiate pour ne pas bloquer sur le précache (344 Mo) :
  // le nouveau SW prend le contrôle tout de suite (corrige les boucles de reload).
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    await self.clients.claim();
    try {
      await precacheAll();
    } finally {
      const keys = await caches.keys();
      await Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)));
    }
  })());
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  // Laisser passer les requêtes cross-origin (Supabase, Google Fonts, etc.).
  if (url.origin !== self.location.origin) return;

  // Ces fichiers doivent rester frais (détection de mise à jour / liste de précache).
  const path = url.pathname;
  if (path.endsWith('/version.json') || path.endsWith('/precache-assets.json') || path.endsWith('/sw.js')) {
    event.respondWith(fetch(req).catch(() => caches.match(req)));
    return;
  }

  // Navigation HTML : réseau d'abord pour récupérer les nouveaux déploiements,
  // repli cache hors ligne. (Cache-first ici cassait la mise à jour en boucle.)
  if (req.mode === 'navigate') {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE_NAME);
      try {
        const res = await fetch(req);
        if (res && res.ok) {
          cache.put(req, res.clone()).catch(() => {});
        }
        return res;
      } catch (_) {
        const fallback = await cache.match(scopeUrl('index.html'), { ignoreSearch: true })
          || await cache.match(req, { ignoreSearch: true });
        if (fallback) return fallback;
        const root = await cache.match(scopeUrl(''), { ignoreSearch: true });
        if (root) return root;
        return new Response('Hors ligne', { status: 503, statusText: 'Offline', headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
      }
    })());
    return;
  }

  // Les fichiers exécutables doivent toujours privilégier le réseau.
  // Une ancienne réponse JS/CSS en cache peut empêcher React de démarrer
  // après un déploiement, surtout dans les WebView Android persistantes.
  // Le cache reste disponible comme repli hors ligne, avec URL exacte.
  const destination = req.destination;
  const isExecutable = destination === 'script' || destination === 'style'
    || /\\.(?:m?js|css)(?:$|\\?)/i.test(url.pathname + url.search);
  if (isExecutable) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE_NAME);
      try {
        const fresh = await fetch(new Request(req, { cache: 'no-store' }));
        if (fresh && fresh.ok) cache.put(req, fresh.clone()).catch(() => {});
        return fresh;
      } catch (_) {
        const cached = await cache.match(req);
        if (cached) return cached;
        return new Response('Ressource indisponible hors ligne', {
          status: 503,
          headers: { 'Content-Type': 'text/plain; charset=utf-8' },
        });
      }
    })());
    return;
  }

  // Lecture média (audio/vidéo) : répondre correctement aux requêtes Range.
  if (req.headers.has('range')) {
    event.respondWith(handleRangeRequest(req));
    return;
  }

  // Assets : cache d'abord, puis réseau + mise en cache.
  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    const cached = await cache.match(req, { ignoreSearch: true });
    if (cached) return cached;

    try {
      const res = await fetch(req);
      if (res && res.ok) {
        cache.put(req, res.clone()).catch(() => {});
      }
      return res;
    } catch (_) {
      return new Response('Hors ligne', { status: 503, statusText: 'Offline', headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
    }
  })());
});
