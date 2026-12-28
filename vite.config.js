import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { readdirSync, readFileSync } from 'node:fs';
import { resolve, relative, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { latestPublishedNewsPlugin } from './scripts/lib/latest-published-news.mjs';
import { construireManifesteJeu } from './scripts/lib/jeu-assets.mjs';

const __dirname = fileURLToPath(new URL('.', import.meta.url));

const pickEnv = (...names) => {
  for (const name of names) {
    const value = process.env[name];
    if (typeof value === 'string' && value.trim()) return value.trim();
  }
  return '';
};

// The Supabase → Vercel marketplace integration provisions SUPABASE_URL /
// SUPABASE_ANON_KEY (no VITE_ prefix), which Vite never exposes to the
// browser. Mirror those *public* values into the client bundle at build time
// so auth works whether the project uses the integration or manual VITE_
// variables. Only these two public values are embedded — service-role keys
// and other secrets are never referenced here and stay server-side.
const supabaseUrl = pickEnv('VITE_SUPABASE_URL', 'SUPABASE_URL', 'NEXT_PUBLIC_SUPABASE_URL');
const supabaseAnonKey = pickEnv(
  'VITE_SUPABASE_PUBLISHABLE_KEY',
  'VITE_SUPABASE_ANON_KEY',
  'SUPABASE_ANON_KEY',
  'SUPABASE_PUBLISHABLE_KEY',
  'NEXT_PUBLIC_SUPABASE_ANON_KEY',
);

// Build « coque PC » (desktop/, voir scripts/desktop-bundle.mjs) : l'app est
// servie par un petit serveur HTTP local à la racine d'un domaine
// (http://127.0.0.1:<port>/), pas depuis un sous-dossier de GitHub Pages.
// `base` doit donc valoir '/' et la sortie part dans desktop/dist-web pour ne
// jamais écraser le dist/ du déploiement web. Lancé par DESKTOP=1.
const desktopBuild = process.env.DESKTOP === '1';

/** Identité du build : un jeton court qui change à chaque déploiement.
 *
 * C'est la seule chose que le jeu compare au lancement pour savoir qu'une
 * version plus récente est en ligne (voir `src/updates/maj-site.js`). Côté
 * Vercel et GitHub Actions, le commit est déjà dans l'environnement ; en local
 * on prend l'horloge, ce qui suffit à distinguer deux builds.
 */
const jetonBuild = pickEnv('VERCEL_GIT_COMMIT_SHA', 'GITHUB_SHA', 'DESKTOP_BUILD_ID');
const buildId = jetonBuild ? jetonBuild.slice(0, 12) : `local-${Date.now()}`;

/** Écrit `version.json` dans la sortie (et le sert en dev/preview).
 *
 * Le fichier est volontairement minuscule et sans cache : un client qui le
 * relit obtient toujours l'identité du déploiement en cours, pas celle du
 * build qu'il a chargé. Sans ce fichier, un onglet resté ouvert — ou une
 * WebView Android — ne saurait jamais qu'une nouvelle version existe.
 */
function sablierVersionJsonPlugin(jeton) {
  const contenu = () => `${JSON.stringify({ buildId: jeton, builtAt: new Date().toISOString() }, null, 2)}\n`;
  const servir = (req, res, next) => {
    const chemin = (req.url || '').split('?')[0];
    if (chemin !== '/version.json' && chemin !== '/Let-s-Play/version.json') {
      next();
      return;
    }
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Cache-Control', 'no-store, max-age=0');
    res.end(contenu());
  };
  return {
    name: 'sablier-version-json',
    configureServer(server) { server.middlewares.use(servir); },
    configurePreviewServer(server) { server.middlewares.use(servir); },
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: 'version.json', source: contenu() });
    },
  };
}

function sablierPrecacheAssetsPlugin() {
  const publicDir = resolve(__dirname, 'public');

  function listPublicFiles() {
    const out = [];
    function walk(dir) {
      let entries;
      try {
        entries = readdirSync(dir, { withFileTypes: true });
      } catch {
        return;
      }
      for (const entry of entries) {
        if (entry.name.startsWith('.')) continue;
        const full = join(dir, entry.name);
        if (entry.isDirectory()) {
          walk(full);
        } else if (entry.isFile()) {
          const rel = relative(publicDir, full).split('\\').join('/');
          // Le manifeste est généré ; le SW est déjà mis en cache explicitement.
          if (rel === 'precache-assets.json') continue;
          out.push(rel);
        }
      }
    }
    walk(publicDir);
    out.sort();
    return out;
  }

  function buildManifest(extra = []) {
    const assets = Array.from(new Set([...listPublicFiles(), ...extra]))
      .filter((p) => !['precache-assets.json', 'version.json', 'sw.js'].includes(p) && !p.endsWith('.map'))
      .sort();
    return `${JSON.stringify({ version: 1, total: assets.length, assets })}\n`;
  }

  function buildSw() {
    const swPath = resolve(__dirname, 'src/sw.js');
    let source = '';
    try {
      source = readFileSync(swPath, 'utf-8');
    } catch {
      return '';
    }
    // Injecte l'identité du build pour forcer une réinstallation du SW
    // (et donc un nouveau précache) à chaque déploiement.
    return source.replace(
      "const CACHE_VERSION = 'lp-precache-v1';",
      `const CACHE_VERSION = 'lp-precache-v1-${buildId}';`,
    );
  }

  const servir = (req, res, next) => {
    const chemin = (req.url || '').split('?')[0];
    if (chemin === '/precache-assets.json' || chemin === '/Let-s-Play/precache-assets.json') {
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.setHeader('Cache-Control', 'no-store, max-age=0');
      res.end(buildManifest());
      return;
    }
    if (chemin === '/sw.js' || chemin === '/Let-s-Play/sw.js') {
      const sw = buildSw();
      if (sw) {
        res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
        res.setHeader('Cache-Control', 'no-store, max-age=0');
        res.end(sw);
        return;
      }
    }
    next();
  };

  return {
    name: 'sablier-precache-assets',
    configureServer(server) { server.middlewares.use(servir); },
    configurePreviewServer(server) { server.middlewares.use(servir); },
    generateBundle(_options, bundle) {
      const extra = Object.keys(bundle).filter((name) => !name.endsWith('.map'));
      this.emitFile({
        type: 'asset',
        fileName: 'precache-assets.json',
        source: buildManifest(extra),
      });
      const sw = buildSw();
      if (sw) {
        this.emitFile({
          type: 'asset',
          fileName: 'sw.js',
          source: sw,
        });
      }
    },
  };
}

/** `jeu-assets.json` : ce que les versions PC et Android gardent sur l'appareil. */
function sablierAssetsJeuPlugin() {
  return {
    name: 'sablier-assets-jeu',
    apply: 'build',
    generateBundle(_options, bundle) {
      const manifeste = construireManifesteJeu({
        publicDir: resolve(__dirname, 'public'),
        gamesDir: resolve(__dirname, 'src/games'),
        bundle,
      });
      this.emitFile({ type: 'asset', fileName: 'jeu-assets.json', source: `${JSON.stringify(manifeste)}\n` });
    },
  };
}

function sablierArbitreVitePlugin() {
  const middleware = async (req, res, next) => {
    const url = (req.url || '').split('?')[0];
    if (url !== '/api/sablier-duel' && url !== '/Let-s-Play/api/sablier-duel') {
      next();
      return;
    }
    if (typeof res.status !== 'function') {
      res.status = (code) => {
        res.statusCode = code;
        return res;
      };
    }
    const { default: handler } = await import('./api/sablier-duel.js');
    await handler(req, res);
  };
  return {
    name: 'sablier-arbitre-local',
    configureServer(server) {
      server.middlewares.use(middleware);
    },
    configurePreviewServer(server) {
      server.middlewares.use(middleware);
    },
  };
}

/**
 * Le plancher de compatibilité du site — `build.target`
 * ====================================================
 * Sans cette ligne, Vite 8 vise son « baseline » par défaut (Chromium ~107,
 * Safari ~16, 2023). Le bundle sort alors avec de la syntaxe que des moteurs
 * plus anciens ne savent pas LIRE : le module ne s'exécute pas du tout, React
 * ne monte rien, et l'écran reste noir — sans le moindre message.
 *
 * C'est ce qui est arrivé à l'APK Android le 29 octobre 2026 : Chrome (son
 * propre APK, toujours à jour) affichait le site, la WebView du même téléphone
 * non. `Android System WebView` se met à jour par le Play Store, séparément,
 * et certains fabricants la gelent.
 *
 * 2020 est un plancher raisonnable : au-delà, on ne gagne presque rien et on
 * laisse dehors des téléphones encore en service. La sortie perd les
 * affectations logiques (`??=`, `||=`, `&&=`) et descend les classes au
 * prototype ; les API récentes, elles, sont comblées à l'exécution
 * (`src/lib/navigateursAnciens.js`), et une page de secours prend le relais
 * quand le moteur est encore plus ancien (`index.html`).
 *
 * Sous ce plancher, on ne descend pas : `?.` et `??` coûtent déjà cher en
 * taille, et le message de secours vaut mieux qu'un bundle de 2 Mo.
 */
const CIBLES = ['chrome80', 'safari13.1', 'firefox78', 'edge80'];

export default defineConfig({
  plugins: [react(), latestPublishedNewsPlugin(), sablierArbitreVitePlugin(), sablierVersionJsonPlugin(buildId), sablierPrecacheAssetsPlugin(), sablierAssetsJeuPlugin()],
  base: desktopBuild || process.env.VERCEL ? '/' : '/Let-s-Play/',
  server: {
    allowedHosts: true,
  },
  preview: {
    allowedHosts: true,
  },
  define: {
    __SUPABASE_URL__: JSON.stringify(supabaseUrl),
    __SUPABASE_ANON_KEY__: JSON.stringify(supabaseAnonKey),
    // Comparé à `version.json` au lancement pour proposer la mise à jour.
    __BUILD_ID__: JSON.stringify(buildId),
  },
  build: {
    target: CIBLES,
    ...(desktopBuild ? { outDir: 'desktop/dist-web', emptyOutDir: true } : {}),
  },
});
