import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rpgNouveauDuelRiche as rpgNouveauDuel } from './helpers/rpg-duel-or.js';
import { rpgMulligan, rpgDemarrerManaEssai, rpgJouerCreature, rpgFinDeTour } from '../src/games/rpgDuel.js';
import { retoursAuDeckInvocation, sacrificesInvocation } from '../src/games/rpgInvocation.js';
import { cardById } from '../src/games/rpgCards.js';
import { RPG_MODE_MANA_ESSAI } from '../src/games/rpgManaEssai.js';

function duelPret(main = []) {
  const deck = Array(30).fill('chien-du-guet');
  const d = rpgNouveauDuel({ joueurDeck: deck, sorcierDeck: deck, rng: () => .5, modeMana: RPG_MODE_MANA_ESSAI, lignes: true });
  assert.ok(rpgMulligan(d, 'joueur', []).ok && rpgMulligan(d, 'sorcier', []).ok && rpgDemarrerManaEssai(d).ok);
  d.numeroTour = 10; d.joueur.main = [...main];
  return d;
}

test('le quota est réarmé au prochain tour du même joueur', () => {
  const d = duelPret(['chien-du-guet', 'archere-viking-du-givre']);
  assert.ok(rpgJouerCreature(d, 'joueur', 'chien-du-guet').ok);
  rpgFinDeTour(d); assert.equal(d.numeroTour, 11); assert.equal(d.tour, 'sorcier');
  rpgFinDeTour(d); assert.equal(d.numeroTour, 12); assert.equal(d.tour, 'joueur');
  assert.equal(d.joueur.invocationNormaleJouee, false);
  assert.ok(rpgJouerCreature(d, 'joueur', 'archere-viking-du-givre').ok);
});

test('les coûts élevés ne demandent plus de retour de carte', () => {
  for (const id of ['chien-du-guet', 'tojiro-le-pourfendeur', 'maitre-des-corbeaux']) {
    assert.equal(retoursAuDeckInvocation(cardById(id)), 0, id);
    assert.equal(sacrificesInvocation(cardById(id)), 0, id);
  }
  const d = duelPret(['lionne-du-midi-ardent', 'chien-du-guet']);
  const deck = [...d.joueur.deck];
  const result = rpgJouerCreature(d, 'joueur', 'lionne-du-midi-ardent');
  assert.ok(result.ok, JSON.stringify(result));
  assert.deepEqual(d.joueur.main, ['chien-du-guet']); assert.deepEqual(d.joueur.deck, deck);
});
