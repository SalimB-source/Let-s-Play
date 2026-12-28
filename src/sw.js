/* Service worker léger.
 * Les ressources sont mises en cache à leur première utilisation. Éviter un
 * précache global pendant activate : le dossier public dépasse 300 Mo et
 * retarde la prise de contrôle de la WebView Android.
 * Le build injecte son identifiant dans CACHE_VERSION depuis vite.config.js. */
const CACHE_VERSION = 'lp-precache-v1';
const CACHE_NAME = `${CACHE_VERSION}`;
/* Les assets du Sablier téléchargés par les versions PC et Android
 * (src/updates/assets-jeu.js, mêmes noms). Ce cache survit aux mises en ligne :
 * c'est le téléchargement qui remplace les fichiers modifiés. */
const CACHE_JEU = 'lp-jeu-assets-v1';
const PARAMETRE_TELECHARGEMENT = 'lp-jeu';

/** Le fichier gardé sur l'appareil. Le jeu encode ses adresses de plusieurs
 * façons (`'`, `,`, `(`…) : on revient à l'écriture unique du téléchargement. */
async function assetDuJeu(req) {
  if (!(await caches.has(CACHE_JEU))) return undefined;
  const url = new URL(req.url);
  let chemin;
  try {
    chemin = url.pathname.split('/').map((part) => encodeURIComponent(decodeURIComponent(part))).join('/');
  } catch (_) {
    return undefined;
  }
  const cache = await caches.open(CACHE_JEU);
  return cache.match(new URL(chemin, url.origin).toString());
}

function scopeUrl(path = '') {
  return new URL(path, self.registration.scope).toString();
}

async function handleRangeRequest(req) {
  const cache = await caches.open(CACHE_NAME);
  const cached = await assetDuJeu(req) || await cache.match(req, { ignoreSearch: true });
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
  // Activation courte : aucune opération réseau ni téléchargement massif ici.
  // La WebView peut reprendre les requêtes dès que l'ancien cache est nettoyé.
  event.waitUntil((async () => {
    await self.clients.claim();
    const keys = await caches.keys();
    await Promise.all(keys.filter((k) => k !== CACHE_NAME && k !== CACHE_JEU).map((k) => caches.delete(k)));
  })());
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  // Laisser passer les requêtes cross-origin (Supabase, Google Fonts, etc.).
  if (url.origin !== self.location.origin) return;
  // Le téléchargement du jeu range lui-même ses fichiers.
  if (url.searchParams.has(PARAMETRE_TELECHARGEMENT)) return;

  // Ces fichiers doivent rester frais (détection de mise à jour / liste de précache).
  const path = url.pathname;
  if (path.endsWith('/version.json') || path.endsWith('/precache-assets.json') || path.endsWith('/jeu-assets.json') || path.endsWith('/sw.js')) {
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
    || /\.(?:m?js|css)(?:$|\?)/i.test(url.pathname + url.search)
    // Texte des actus : une correction publiée doit se voir tout de suite.
    || url.pathname.includes('/article-data/');
  if (isExecutable) {
    // Un fichier disparu après une mise en ligne ne donne pas un 404 : la règle
    // SPA de `vercel.json` répond `index.html` en 200. Cette page HTML n'est pas
    // un script ; la garder écraserait la bonne copie locale.
    const estPageHtml = (res) => /text\/html/i.test(res.headers.get('Content-Type') || '');
    event.respondWith((async () => {
      const cache = await caches.open(CACHE_NAME);
      try {
        const fresh = await fetch(new Request(req, { cache: 'no-store' }));
        if (fresh && fresh.ok && !estPageHtml(fresh)) {
          cache.put(req, fresh.clone()).catch(() => {});
          return fresh;
        }
        // Un ancien index peut encore référencer un chunk hashé supprimé du déploiement.
        // En cas de 404 (ou de page HTML à la place), servir la copie locale si elle existe plutôt que casser l'import dynamique.
        const cached = await cache.match(req);
        if (cached) return cached;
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
    const duJeu = await assetDuJeu(req);
    if (duJeu) return duJeu;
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
