import assert from 'node:assert/strict';
import { createHash, webcrypto } from 'node:crypto';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

import { construireManifesteJeu, estAssetDuJeu, texteDuJeu } from '../scripts/lib/jeu-assets.mjs';
import { CACHE_JEU, PARAMETRE_TELECHARGEMENT, adresseAsset, creerAssetsJeu } from '../src/updates/assets-jeu.js';

const ORIGINE = 'https://jeu.test';
const chemin = (relatif) => new URL(`../${relatif}`, import.meta.url);
const sw = readFileSync(chemin('src/sw.js'), 'utf8');

/** Le stockage `caches` du navigateur, en mémoire. */
function cachesFactices() {
  const tous = new Map();
  const cle = (requete, sansRecherche) => {
    const url = new URL(typeof requete === 'string' ? requete : requete.url);
    if (sansRecherche) url.search = '';
    return url.toString();
  };
  const ouvrir = (nom) => {
    if (!tous.has(nom)) tous.set(nom, new Map());
    const contenu = tous.get(nom);
    return {
      match: async (r, o) => contenu.get(cle(r, o?.ignoreSearch))?.clone(),
      put: async (r, reponse) => { contenu.set(cle(r), reponse); },
      delete: async (r) => contenu.delete(cle(r)),
      keys: async () => [...contenu.keys()].map((url) => ({ url })),
    };
  };
  return {
    open: async (nom) => ouvrir(nom),
    has: async (nom) => tous.has(nom),
    keys: async () => [...tous.keys()],
    delete: async (nom) => tous.delete(nom),
  };
}

function appareil({ fichiers, android = null, quota = 1e9 }) {
  const site = { fichiers };
  const demandes = [];
  const memoire = new Map();
  const win = {
    ...(android ? { LetsPlayAndroid: {} } : { letsPlayDesktop: {} }),
    isSecureContext: true,
    location: new URL(`${ORIGINE}/jeu/sablier-de-bab-el`),
    caches: cachesFactices(),
    crypto: webcrypto,
    AbortController,
    navigator: {
      serviceWorker: {}, connection: android ?? undefined,
      storage: { estimate: async () => ({ quota, usage: 0 }), persist: async () => true },
    },
    localStorage: { getItem: (c) => memoire.get(c) ?? null, setItem: (c, v) => memoire.set(c, v) },
    fetch: async (adresse) => {
      const url = new URL(adresse);
      const nom = decodeURIComponent(url.pathname.slice(1));
      if (nom === 'jeu-assets.json') {
        const liste = Object.entries(site.fichiers).map(([n, texte]) => [
          n, createHash('sha256').update(texte).digest('hex').slice(0, 16), Buffer.byteLength(texte),
        ]);
        return Response.json({ version: 1, octets: liste.reduce((s, f) => s + f[2], 0), fichiers: liste });
      }
      demandes.push(nom);
      assert.ok(url.searchParams.has(PARAMETRE_TELECHARGEMENT));
      const servi = site.servis?.[nom] ?? site.fichiers[nom];
      if (servi instanceof Error) throw servi;
      return new Response(servi, { headers: { 'Content-Type': 'image/jpeg' } });
    },
  };
  const garde = async (nom) => (await (await win.caches.open(CACHE_JEU)).match(adresseAsset(nom, `${ORIGINE}/`)))?.text();
  return { win, site, demandes, garde, creer: () => creerAssetsJeu({ win }) };
}

test('PC : tout est téléchargé, puis seuls les fichiers modifiés sont repris', async () => {
  const pc = appareil({ fichiers: { 'cards/a.jpg': 'A', 'cards/b.jpg': 'B', "Aksil, l'été.mp3": 'son' } });
  const premier = pc.creer();
  await premier.verifier();
  assert.equal(premier.getEtat().phase, 'complet');
  assert.equal(premier.getEtat().octetsFaits, premier.getEtat().octetsTotal);
  assert.equal(await pc.garde("Aksil, l'été.mp3"), 'son');

  pc.demandes.length = 0;
  pc.site.fichiers = { 'cards/a.jpg': 'A', 'cards/b.jpg': 'B repeinte', 'cards/c.jpg': 'C' };
  await pc.creer().verifier();
  assert.deepEqual(pc.demandes.sort(), ['cards/b.jpg', 'cards/c.jpg']);
  assert.equal(await pc.garde('cards/b.jpg'), 'B repeinte');
  assert.equal(await pc.garde("Aksil, l'été.mp3"), undefined, 'un fichier retiré du jeu est effacé');
});

test('Android : départ seul en Wi-Fi, accord du joueur sur données mobiles', async () => {
  const fichiers = { 'cards/a.jpg': 'A' };
  const wifi = appareil({ fichiers, android: { type: 'wifi' } }).creer();
  await wifi.verifier();
  assert.equal(wifi.getEtat().phase, 'complet');

  for (const reseau of [{ type: 'cellular' }, { type: 'wifi', saveData: true }, {}]) {
    const mobile = appareil({ fichiers, android: reseau });
    const jeu = mobile.creer();
    await jeu.verifier();
    assert.equal(jeu.getEtat().phase, 'attente');
    assert.deepEqual(mobile.demandes, []);
    await jeu.telecharger();
    assert.equal(jeu.getEtat().phase, 'complet');
  }
});

test('un refus est retenu, mais une image périmée est quand même oubliée', async () => {
  const tel = appareil({ fichiers: { 'cards/a.jpg': 'A' }, android: { type: 'cellular' } });
  await tel.creer().telecharger();
  await tel.creer().suspendre();
  tel.site.fichiers = { 'cards/a.jpg': 'A repeinte' };
  const jeu = tel.creer();
  await jeu.verifier();
  assert.equal(jeu.getEtat().phase, 'pause');
  assert.equal(await tel.garde('cards/a.jpg'), undefined);
});

test('une coupure garde ce qui est pris et la reprise ne demande que le reste', async () => {
  const pc = appareil({ fichiers: { 'cards/a.jpg': 'A', 'cards/b.jpg': 'B' } });
  pc.site.servis = { 'cards/b.jpg': new TypeError('Failed to fetch') };
  const jeu = pc.creer();
  await jeu.verifier();
  assert.deepEqual([jeu.getEtat().phase, jeu.getEtat().erreur], ['erreur', 'reseau']);
  pc.site.servis = null;
  pc.demandes.length = 0;
  await jeu.verifier();
  assert.deepEqual(pc.demandes, ['cards/b.jpg']);
  assert.equal(jeu.getEtat().phase, 'complet');
});

test('la page HTML renvoyée à la place d’un fichier absent n’est jamais gardée', async () => {
  const pc = appareil({ fichiers: { 'cards/a.jpg': 'A' } });
  pc.site.servis = { 'cards/a.jpg': '<!doctype html>' };
  const jeu = pc.creer();
  await jeu.verifier();
  assert.equal(jeu.getEtat().phase, 'erreur');
  assert.equal(await pc.garde('cards/a.jpg'), undefined);
});

test('place insuffisante : rien n’est téléchargé', async () => {
  const pc = appareil({ fichiers: { 'cards/a.jpg': 'AAAA' }, quota: 2 });
  const jeu = pc.creer();
  await jeu.verifier();
  assert.equal(jeu.getEtat().erreur, 'espace');
  assert.deepEqual(pc.demandes, []);
});

test('navigateur et pack hors ligne : inerte', () => {
  const { win } = appareil({ fichiers: {} });
  assert.equal(creerAssetsJeu({ win: { ...win, letsPlayDesktop: undefined } }).disponible, false);
  assert.equal(creerAssetsJeu({ win: { ...win, location: new URL('http://127.0.0.1:4173/') } }).disponible, false);
});

test('service worker : sert les fichiers du jeu et les garde à la mise en ligne', async () => {
  const caches = cachesFactices();
  await (await caches.open('lp-precache-v1-ancien')).put(`${ORIGINE}/x.jpg`, new Response('vieux'));
  await (await caches.open(CACHE_JEU)).put(adresseAsset("Aksil, l'été.mp3", `${ORIGINE}/`), new Response('0123456789'));
  const ecouteurs = {};
  const self = {
    location: new URL(ORIGINE), registration: { scope: `${ORIGINE}/` }, skipWaiting() {},
    clients: { claim: async () => {} }, addEventListener: (nom, f) => { ecouteurs[nom] = f; },
  };
  const reseau = [];
  vm.runInNewContext(sw, { self, caches, URL, Response, Request, fetch: async (r) => { reseau.push(r.url); return new Response('réseau'); } });
  const demander = (url, headers = {}) => {
    let reponse;
    ecouteurs.fetch({ request: new Request(url, { headers }), respondWith: (r) => { reponse = r; } });
    return reponse;
  };

  let fini;
  ecouteurs.activate({ waitUntil: (p) => { fini = p; } });
  await fini;
  assert.deepEqual(await caches.keys(), [CACHE_JEU]);

  // Le jeu écrit la même adresse de plusieurs façons.
  for (const nom of ["Aksil, l'été.mp3", 'Aksil%2C%20l%27%C3%A9t%C3%A9.mp3']) {
    assert.equal(await (await demander(`${ORIGINE}/${nom}`)).text(), '0123456789');
  }
  const extrait = await demander(`${ORIGINE}/Aksil, l'été.mp3`, { range: 'bytes=2-4' });
  assert.deepEqual([extrait.status, await extrait.text()], [206, '234']);
  assert.deepEqual(reseau, []);

  assert.equal(await (await demander(`${ORIGINE}/cards/z.jpg`)).text(), 'réseau');
  assert.equal(demander(`${ORIGINE}/cards/z.jpg?${PARAMETRE_TELECHARGEMENT}=1`), undefined);
});

test('la liste couvre le jeu et laisse les actus de côté', () => {
  const gamesDir = chemin('src/games').pathname.replace(/^\/([A-Z]:)/i, '$1');
  const texte = texteDuJeu(decodeURIComponent(gamesDir));
  for (const nom of ['cards/kraken.jpg', 'dos-de-carte.jpg', 'plateau-ruines-de-tipaza-4k-v4.jpg']) {
    assert.ok(estAssetDuJeu(nom, texte), nom);
  }
  for (const nom of ['news/2026-12-16/cinema-dune-part-three.svg', 'videos/hicosoft-studio-feature-1080p.mp4', 'car-ae86.jpg', 'sablier-story/README.md']) {
    assert.ok(!estAssetDuJeu(nom, texte), nom);
  }
  const { fichiers, octets } = construireManifesteJeu({
    publicDir: decodeURIComponent(chemin('public').pathname.replace(/^\/([A-Z]:)/i, '$1')),
    gamesDir: decodeURIComponent(gamesDir),
    bundle: { 'assets/coup-abc.wav': { type: 'asset', source: 'son' }, 'assets/index.js': { type: 'chunk' } },
  });
  assert.ok(fichiers.some(([nom]) => nom === 'assets/coup-abc.wav'));
  assert.ok(octets > 200e6 && octets < 450e6, `${octets} octets`);
});
