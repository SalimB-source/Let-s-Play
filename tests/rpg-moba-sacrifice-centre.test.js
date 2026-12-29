import test from 'node:test';
import assert from 'node:assert/strict';
import { rpgMulligan, rpgDemarrerManaEssai, rpgFinDeTour } from '../src/games/rpgDuel.js';
import { mobaEmplacementsLibres, mobaInfliger, mobaPlacer, mobaVoie, mobaVoieJouable } from '../src/games/rpgMoba.js';
import { rpgMobaNouveauDuel, rpgMobaPlacementCoherent, rpgMobaJouerCreature } from '../src/games/rpgMobaLocal.js';

function partie() {
  const deck = Array(20).fill('ashigaru-des-braises');
  const duel = rpgMobaNouveauDuel({ joueurDeck: deck, sorcierDeck: deck, rng: () => .5 });
  assert.ok(rpgMulligan(duel, 'joueur', []).ok);
  assert.ok(rpgMulligan(duel, 'sorcier', []).ok);
  assert.ok(rpgDemarrerManaEssai(duel).ok);
  duel.joueur.mana.braise = 30;
  duel.sorcier.mana.braise = 30;
  return duel;
}

test('le centre conquis reste physiquement disponible pour le vainqueur sans rattachement', () => {
  const duel = partie();
  mobaInfliger(duel.moba, 'joueur', 'center', 15);
  assert.equal(mobaVoieJouable(duel.moba, 'joueur', 'center'), true);
  assert.equal(duel.moba.centerChoice, null);
  assert.deepEqual(mobaEmplacementsLibres(duel.moba, 'joueur', 'center'), [0]);
  assert.deepEqual(mobaEmplacementsLibres(duel.moba, 'sorcier', 'center'), []);
  assert.equal(mobaPlacer(duel.moba, 'sorcier', 'center', 0, 'intrus').raison, 'voie-inactive');
  const result = rpgMobaJouerCreature(duel, 'joueur', 'ashigaru-des-braises', 'center', 0);
  assert.equal(result.ok, true);
  assert.equal(result.entite.mobaLane, 'center');
  assert.equal(result.entite.emplacement, 2);
  assert.equal(mobaVoie(duel.moba, 'center').slots.joueur[0], result.entite.id);
  assert.equal(rpgMobaPlacementCoherent(duel), true);
  rpgFinDeTour(duel);
  assert.equal(rpgMobaJouerCreature(duel, 'sorcier', 'ashigaru-des-braises', 'center', 0).raison, 'voie-inactive');
});
