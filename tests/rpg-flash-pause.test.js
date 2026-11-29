import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { creerMinuteriesPause } from '../src/games/rpgMinuteriesPause.js';
import { nouveauxFlashsCartes, rpgFlashCarteAffichable, RPG_FLASH_CARTE_DUREE } from '../src/games/rpgFlashCartes.js';

test('les sites, activations et réponses entrent dans la file, dans leur ordre', () => {
  const types = ['site', 'arrivee', 'activation', 'destruction', 'reponse', 'activation'];
  const duel = { flashCarteSeq: types.length, flashCartes: types.map((type, i) => ({ id: i + 1, type })) };
  assert.deepEqual(nouveauxFlashsCartes(duel, 0).filter(rpgFlashCarteAffichable).map(e => e.type), ['site', 'activation', 'reponse', 'activation']);
  assert.equal(RPG_FLASH_CARTE_DUREE, 1000);
});

test('les minuteries de jeu conservent leur durée restante et les nouvelles attendent la fin de toute la pause', () => {
  let temps = 0, prochain = 0;
  const attentes = new Map(), appels = [];
  const m = creerMinuteriesPause({ maintenant: () => temps, programmer: (fn, ms) => { const id = ++prochain; attentes.set(id, { fn, a: temps + ms }); return id; }, annuler: id => attentes.delete(id) });
  const avancer = ms => { const fin = temps + ms; for (;;) { const t = [...attentes.entries()].sort((a,b) => a[1].a - b[1].a)[0]; if (!t || t[1].a > fin) break; temps = t[1].a; attentes.delete(t[0]); t[1].fn(); } temps = fin; };
  m.ajouter(() => appels.push('ancien'), 450); avancer(150); m.suspendre(true);
  m.ajouter(() => appels.push('nouveau'), 100); avancer(2000);
  assert.deepEqual(appels, []); m.suspendre(true); m.suspendre(false);
  avancer(100); assert.deepEqual(appels, ['nouveau']); avancer(199); assert.equal(appels.length, 1);
  avancer(1); assert.deepEqual(appels, ['nouveau', 'ancien']);
  m.suspendre(true); m.ajouter(() => appels.push('annulé'), 0); m.vider(); m.suspendre(false); avancer(10);
  assert.equal(appels.length, 2);
});

test('les plateaux bloquent les interactions et les enchaînements automatiques', () => {
  const lire = nom => readFileSync(new URL(`../src/games/${nom}`, import.meta.url), 'utf8');
  const flash = lire('RpgFlashCarte.jsx'), duel = lire('RpgDuelPage.jsx'), moba = lire('RpgMobaBoard.jsx');
  assert.match(flash, /stopImmediatePropagation/);
  assert.match(flash, /'keydown'/);
  for (const plateau of [duel, moba]) assert.match(plateau, /useBloquerInteractionsFlash\(Boolean\(flashCarte\)\)/);
  assert.match(duel, /minuteriesJeuRef\.current\.suspendre\(Boolean\(flashCarte\)\)/);
  assert.match(duel, /Boolean\(!flashCarte && !modePvp/);
  assert.match(moba, /if \(flashCarte \|\| !iaAgit/);
  assert.match(moba, /Boolean\(!flashCarte && etape === 'blocage'/);
  assert.match(moba, /if \(!flashCarte\) poursuivreAttaqueTous\(\)/);
});
