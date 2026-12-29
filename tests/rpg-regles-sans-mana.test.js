import test from 'node:test';
import assert from 'node:assert/strict';
import { RPG_MODE_MANA_ESSAI } from '../src/games/rpgManaEssai.js';
import { rpgNouveauDuel, rpgMulligan, rpgDemarrerManaEssai, rpgFinDeTour } from '../src/games/rpgDuel.js';

function partie(pvp = false) {
  const deck = Array(30).fill('chien-du-guet');
  const d = rpgNouveauDuel({ joueurDeck: deck, sorcierDeck: deck, modeMana: RPG_MODE_MANA_ESSAI, pvp, joueurCouleurs: ['sable', 'eau'], sorcierAtouts: { mana: 3 }, rng: () => .5 });
  assert.ok(rpgMulligan(d, 'joueur', []).ok && rpgMulligan(d, 'sorcier', []).ok);
  assert.ok(rpgDemarrerManaEssai(d).ok);
  return d;
}

test('pas de choix ni de gain de mana au début ou au changement de tour', () => {
  const d = partie();
  assert.equal(d.joueur.manaChoixEnAttente, false);
  assert.equal(d.sorcier.manaSources.length, 0);
  assert.ok(Object.values(d.joueur.mana).every(n => n === 0));
  rpgFinDeTour(d);
  assert.equal(d.tour, 'sorcier');
  assert.equal(d.sorcier.manaChoixEnAttente, false);
  assert.ok(Object.values(d.sorcier.mana).every(n => n === 0));
});
