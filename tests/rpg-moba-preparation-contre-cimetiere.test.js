import test from 'node:test';
import assert from 'node:assert/strict';
import { rpgMobaNouveauDuel, rpgMobaJouerCreature, rpgMobaPlacementCoherent } from '../src/games/rpgMobaLocal.js';
import { rpgMulligan, rpgDemarrerManaEssai, rpgPreparerContre, rpgEnvoyerCreatureCimetiere } from '../src/games/rpgDuel.js';

test('Conquête : réserver puis libérer la case d’un Défenseur', () => {
  const deck = Array(12).fill('gardienne-des-portes-de-sable');
  const d = rpgMobaNouveauDuel({ joueurDeck: deck, sorcierDeck: deck, rng: () => .5 });
  rpgMulligan(d, 'joueur', []); rpgMulligan(d, 'sorcier', []); rpgDemarrerManaEssai(d);
  d.numeroTour = 10; d.premierTour = false; d.joueur.main = ['garde-du-voile'];
  const pose = rpgMobaJouerCreature(d, 'joueur', 'garde-du-voile', 'right', 0);
  assert.equal(pose.ok, true, JSON.stringify(pose));
  pose.entite.malInvocation = false;
  assert.equal(rpgPreparerContre(d, 'joueur', pose.entite.id).ok, true);
  assert.equal(rpgEnvoyerCreatureCimetiere(d, 'joueur', pose.entite.id).ok, true);
  assert.equal(rpgMobaPlacementCoherent(d), true);
  assert.ok(d.joueur.cimetiere.includes('garde-du-voile'));
  assert.equal(d.moba.lanes.find(l => l.id === 'right').slots.joueur[0], null);
});
