/**
 * Le moteur 3D du plateau après une mise en ligne : l'ancien nom de fichier
 * n'existe plus, et le site répond la page d'accueil à sa place.
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';
import { creerChargeurScenes } from '../src/games/rpgSceneModules.js';

const lire = (chemin) => readFileSync(new URL(chemin, import.meta.url), 'utf8');
const sansAttente = { pause: async () => {} };

test('un moteur préchargé reste disponible quand son fichier disparaît du serveur', async () => {
  let enLigne = true;
  const charger = creerChargeurScenes({ table: async () => {
    if (!enLigne) throw new TypeError('Failed to fetch dynamically imported module');
    return { mountTableScene: 'scène' };
  } }, sansAttente);
  await charger('table');
  enLigne = false;
  assert.equal((await charger('table')).mountTableScene, 'scène');
});

test('un échec n’est pas retenu : la demande suivante repart sur le réseau', async () => {
  let enLigne = false;
  const charger = creerChargeurScenes({ table: async () => {
    if (!enLigne) throw new TypeError('Failed to fetch dynamically imported module');
    return 'moteur';
  } }, sansAttente);
  await assert.rejects(charger('table'), /Failed to fetch/);
  enLigne = true;
  assert.equal(await charger('table'), 'moteur');
});

test('le Sablier précharge le moteur 3D dès son ouverture, si le décor est activé', () => {
  assert.match(lire('../src/games/RpgDuelPage.jsx'),
    /useEffect\(\(\) => \{ if \(decor3dActif\) prechargerScenes3D\(\); \}, \[decor3dActif\]\)/);
});

/** Le vrai `sw.js`, avec un cache en mémoire et un réseau simulé. */
async function demanderScript({ enCache, reseau }) {
  const ecouteurs = {};
  const memoire = new Map(enCache ? [['script', enCache]] : []);
  const cache = { match: async () => memoire.get('script')?.clone(), put: async (_req, res) => { memoire.set('script', res); } };
  vm.runInNewContext(lire('../src/sw.js'), {
    self: { addEventListener: (nom, f) => { ecouteurs[nom] = f; }, location: { origin: 'https://exemple.test' }, registration: { scope: 'https://exemple.test/' } },
    caches: { open: async () => cache },
    fetch: async () => reseau,
    Request, Response, URL,
  });
  let reponse;
  ecouteurs.fetch({ request: new Request('https://exemple.test/assets/rpgTableScene-abc.js'), respondWith: (p) => { reponse = p; } });
  return { texte: await (await reponse).text(), garde: await memoire.get('script')?.text() };
}
const js = (texte) => new Response(texte, { headers: { 'Content-Type': 'application/javascript' } });
const html = () => new Response('<!doctype html>', { headers: { 'Content-Type': 'text/html; charset=utf-8' } });

test('service worker : la page d’accueil reçue à la place d’un script ne remplace pas la copie locale', async () => {
  assert.deepEqual(await demanderScript({ enCache: js('bon'), reseau: html() }), { texte: 'bon', garde: 'bon' });
  assert.equal((await demanderScript({ reseau: html() })).garde, undefined, 'rien de faux n’entre dans le cache');
});

test('service worker : un vrai script vient toujours du réseau', async () => {
  assert.equal((await demanderScript({ enCache: js('ancien'), reseau: js('neuf') })).texte, 'neuf');
});
