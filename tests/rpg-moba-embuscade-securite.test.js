import test from 'node:test';
import assert from 'node:assert/strict';
import { rpgDemarrerManaEssai, rpgMulligan, rpgJouerCreature } from '../src/games/rpgDuel.js';
import { rpgMobaJouerCreature, rpgMobaPlacementCoherent } from '../src/games/rpgMobaLocal.js';
import { rpgNouveauDuel, rpgMobaNouveauDuel } from './helpers/rpg-duel-or.js';

function pret(moba = true) {
  const deck = Array(30).fill('gardienne-des-portes-de-sable');
  const duel = (moba ? rpgMobaNouveauDuel : rpgNouveauDuel)({ joueurDeck: deck, sorcierDeck: deck, rng: () => .5, modeMana: 'essai' });
  assert.ok(rpgMulligan(duel, 'joueur', []).ok);
  assert.ok(rpgMulligan(duel, 'sorcier', []).ok);
  assert.ok(rpgDemarrerManaEssai(duel).ok);
  duel.joueur.main = ['gardienne-des-portes-de-sable']; duel.joueur.mana.sable = 10;
  duel.sorcier.main = ['ecueil']; duel.sorcier.mana.eau = 10;
  return duel;
}

test('MOBA : une pose immédiate ne déclenche pas le contresort automatique du duel classique', () => {
  const duel = pret();
  // Defense in depth: MOBA normally sets pvp, but must never use classic AI
  // responses even if that flag is absent on a restored or constructed duel.
  delete duel.pvp;
  const result = rpgMobaJouerCreature(duel, 'joueur', 'gardienne-des-portes-de-sable', 'left', 0);
  assert.ok(result.ok); assert.ok(result.entite);
  assert.deepEqual(duel.sorcier.main, ['ecueil']);
  assert.equal(rpgMobaPlacementCoherent(duel), true);
});

test('duel classique : le contresort automatique de l’IA reste actif', () => {
  const duel = pret(false);
  const result = rpgJouerCreature(duel, 'joueur', 'gardienne-des-portes-de-sable');
  assert.equal(result.contre, true);
  assert.deepEqual(duel.sorcier.cimetiere, ['ecueil']);
});
