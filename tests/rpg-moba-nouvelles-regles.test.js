import test from 'node:test';
import assert from 'node:assert/strict';
import { MOBA_DECKS, rpgMobaValiderDeck } from '../src/games/rpgMobaLocal.js';
import { MOBA_DECKS_TOURS, MOBA_DECKS_TOURS_TOTAL, rpgMobaDeckMaison, rpgMobaDeckTourAleatoire } from '../src/games/rpgMobaDecks.js';

test('le tirage IA utilise les decks des tours intacts et audités, et les decks maison gardent leur identité', () => {
  assert.ok(MOBA_DECKS_TOURS.length > 1);
  assert.ok(MOBA_DECKS_TOURS.length <= MOBA_DECKS_TOURS_TOTAL);
  for (const deck of MOBA_DECKS) assert.equal(rpgMobaValiderDeck(deck).ok, true, deck.name);
  for (const deck of MOBA_DECKS_TOURS) assert.equal(rpgMobaValiderDeck(deck).ok, true, deck.name);
  assert.equal(rpgMobaDeckTourAleatoire(() => 0), MOBA_DECKS_TOURS[0]);
  assert.equal(rpgMobaDeckTourAleatoire(() => .999999), MOBA_DECKS_TOURS.at(-1));
  const maison = rpgMobaDeckMaison({ id: 'maison-test', nom: 'Mon deck', element: 'neige', cardIds: [] });
  assert.equal(maison.name, 'Mon deck'); assert.deepEqual(maison.elements, ['neige']);
  assert.equal(rpgMobaValiderDeck(maison).ok, false);
});
