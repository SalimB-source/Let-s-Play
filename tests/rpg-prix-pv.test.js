import test from 'node:test';
import assert from 'node:assert/strict';
import { rpgNouveauDuel, rpgJouerCreature, rpgActiverCapacite, rpgLancerMagie } from '../src/games/rpgDuel.js';
import { rpgPvpVue } from '../src/games/rpgPvp.js';
import { rpgCampTouche } from '../src/games/rpgPrixPv.js';

function duel() {
  const d = rpgNouveauDuel({ joueurDeck: [], sorcierDeck: [], pvp: true });
  Object.assign(d, { numeroTour: 10, premierTour: false, mulliganFait: { joueur: true, sorcier: true } });
  d.joueur.or = 30;
  d.joueur.main = ['momie-de-lin'];
  const pose = rpgJouerCreature(d, 'joueur', 'momie-de-lin');
  assert.ok(pose.ok, JSON.stringify(pose));
  Object.assign(pose.entite, { malInvocation: false, ready: true });
  return { d, entite: pose.entite };
}

test('le prix d’une activation est tracé sans créer de dégâts, même après soin immédiat', () => {
  const { d, entite } = duel();
  const avant = structuredClone(d.joueur);
  assert.ok(rpgActiverCapacite(d, 'joueur', entite.id).ok);
  assert.equal(d.joueur.pv, avant.pv - 1);
  assert.equal(d.joueur.prixPvPayes, 1);
  assert.equal(d.joueur.degatsRecus, avant.degatsRecus);
  assert.equal(rpgCampTouche(avant, d.joueur), false);
  d.joueur.pv = avant.pv;
  assert.equal(d.joueur.prixPvPayes, 1, 'le soin ne gomme pas le paiement');
  assert.equal(rpgCampTouche(avant, d.joueur), false);
  assert.equal(rpgActiverCapacite(d, 'joueur', entite.id).ok, false);
  assert.equal(d.joueur.prixPvPayes, 1, 'un refus ne produit pas un nouveau paiement');
});

test('une ancienne magie transférée reste refusée, sans paiement ni dégât', () => {
  const { d } = duel();
  d.joueur.main = ['offrande-de-lin'];
  const avant = structuredClone(d.joueur);
  const result = rpgLancerMagie(d, 'joueur', 'offrande-de-lin');
  assert.equal(result.ok, false);
  assert.equal(result.raison, 'sort-transfere');
  assert.equal(d.joueur.prixPvPayes ?? 0, 0);
  assert.equal(d.joueur.pv, avant.pv);
  assert.equal(d.joueur.degatsRecus, avant.degatsRecus);
  assert.equal(rpgCampTouche(avant, d.joueur), false);
});

test('un paiement et un vrai dégât simultanés restent distingués', () => {
  const avant = { pv: 25, bouclier: 2, degatsRecus: 0, prixPvPayes: 0 };
  assert.equal(rpgCampTouche(avant, { ...avant, pv: 24, prixPvPayes: 1 }), false);
  assert.equal(rpgCampTouche(avant, { ...avant, pv: 23, prixPvPayes: 1, degatsRecus: 1 }), true);
  assert.equal(rpgCampTouche(avant, { ...avant, pv: 25, prixPvPayes: 1, degatsRecus: 1 }), true, 'un soin ne masque pas un vrai dégât');
  assert.equal(rpgCampTouche(avant, { ...avant, pv: 24, prixPvPayes: 1, bouclier: 1 }), true, 'un coup absorbé reste un coup');
  assert.equal(rpgCampTouche({ pv: 25 }, { pv: 24 }), true, 'ancien état compatible');
});

test('le compteur de paiement suit le bon joueur dans les deux vues PvP', () => {
  const { d, entite } = duel();
  assert.ok(rpgActiverCapacite(d, 'joueur', entite.id).ok);
  const vueJoueur = rpgPvpVue(d, 'joueur');
  const vueAdverse = rpgPvpVue(d, 'sorcier');
  assert.equal(vueJoueur.joueur.prixPvPayes, 1);
  assert.equal(vueAdverse.sorcier.prixPvPayes, 1);
  assert.equal(vueAdverse.joueur.prixPvPayes ?? 0, 0);
});
