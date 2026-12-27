import test from 'node:test';
import assert from 'node:assert/strict';
import { jugerFenetre, niveauEffectif, nouveauJuge } from '../src/games/rpgFluidite.js';
import { tableSceneBudget } from '../src/games/rpgTableSceneThemes.js';

const fenetre = (ecart) => Array.from({ length: Math.max(4, Math.round(2000 / ecart)) }, () => ecart);
const passer = (etat, ecarts, fois = 1) => { for (let i = 0; i < fois; i += 1) etat = jugerFenetre(etat, ecarts); return etat; };

test('un appareil fluide garde le décor complet', () => {
  const etat = passer(nouveauJuge(), fenetre(16.7), 40);
  assert.equal(etat.niveau, 0);
  assert.equal(etat.ips, 60);
});

test('un accroc isolé ou une seule fenêtre lente ne change rien', () => {
  assert.equal(passer(nouveauJuge(), [...fenetre(16.7), 900], 6).niveau, 0);
  const lente = passer(passer(nouveauJuge(), fenetre(16.7)), fenetre(40));
  assert.equal(passer(lente, fenetre(16.7), 5).niveau, 0);
});

test('deux fenêtres lentes allègent, un effet lent sur deux aussi', () => {
  const depart = passer(nouveauJuge(), fenetre(16.7));
  assert.equal(passer(depart, fenetre(40), 2).niveau, 1);
  const espace = passer(passer(passer(depart, fenetre(40)), fenetre(16.7)), fenetre(40));
  assert.equal(espace.niveau, 1);
});

test('une table presque arrêtée descend dès la première fenêtre, jamais sous le dernier palier', () => {
  assert.equal(passer(nouveauJuge(), fenetre(200)).niveau, 1);
  assert.equal(passer(nouveauJuge(), fenetre(200), 9).niveau, 3);
});

test('42 images/s : le décor s’allège sans se figer, et ne remonte pas à cette cadence', () => {
  // 60 Hz irrégulier : 16,7 et 33,3 ms mêlés, 23,8 ms en moyenne.
  const irreguliere = Array.from({ length: 84 }, (_, i) => (i % 7 < 3 ? 33.3 : 16.7));
  const etat = passer(nouveauJuge(), irreguliere, 2);
  assert.equal(etat.ips, 42);
  assert.equal(etat.niveau, 1);
  assert.equal(passer(etat, irreguliere, 40).niveau, 1);
});

test('un écran bridé à 30 images/s n’est pas pris pour un appareil lent', () => {
  assert.equal(passer(nouveauJuge(), fenetre(33.3), 20).niveau, 0);
});

test('le décor revient après une minute fluide, mais une rechute verrouille le palier', () => {
  let etat = passer(nouveauJuge(1), fenetre(16.7), 9);
  assert.equal(etat.niveau, 1);
  etat = passer(etat, fenetre(16.7));
  assert.equal(etat.niveau, 0);
  etat = passer(etat, fenetre(45), 2);
  assert.equal(etat.niveau, 1);
  assert.equal(passer(etat, fenetre(16.7), 60).niveau, 1);
});

test('sous 38 images/s le décor reste animé ; il ne se fige que sous 24', () => {
  const lente = [16.7, 16.7, 16.7, ...fenetre(33.3)];
  assert.equal(passer(passer(nouveauJuge(), fenetre(16.7)), lente, 40).niveau, 2);
  assert.equal(passer(passer(nouveauJuge(), fenetre(16.7)), fenetre(50), 12).niveau, 3);
});

test('le relief et les ombres de la table restent à tous les paliers', () => {
  const budget = (allegement) => tableSceneBudget({ width: 844, height: 390, devicePixelRatio: 3, coarse: true, allegement });
  const [complet, allege, tresAllege, fige] = [0, 1, 2, 3].map(budget);
  for (const palier of [complet, allege, tresAllege, fige]) {
    assert.ok(palier.shadows && palier.objects);
    assert.equal(palier.shadowSize, complet.shadowSize);
  }
  assert.ok(complet.fps > allege.fps && allege.fps > tresAllege.fps);
  assert.ok(complet.pixelRatio > allege.pixelRatio && allege.pixelRatio > tresAllege.pixelRatio);
  assert.equal(fige.pixelRatio, complet.pixelRatio, 'l’image figée garde toute sa définition');
});

test('le choix du joueur prime sur la mesure', () => {
  assert.equal(niveauEffectif('complet', 2), 0);
  assert.equal(niveauEffectif('leger', 0), 3);
  assert.equal(niveauEffectif('auto', 1), 1);
});
