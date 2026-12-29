import test from 'node:test';
import assert from 'node:assert/strict';
import { cardHasPrintedType } from '../src/games/rpgCards.js';
import { RPG_DECKS_THEMATIQUES } from '../src/games/rpgDecksThematiques.js';
import { MOBA_DECKS } from '../src/games/rpgMobaLocal.js';
import { MOBA_DECKS_TOURS, rpgMobaDeckLibreAleatoire, rpgMobaDeckTourAleatoire } from '../src/games/rpgMobaDecks.js';

test('le Chevalier-chien est intégré aux listes Sable classiques et Conquête', () => {
  const chevalier = 'chevalier-chien-des-salines';
  const sable = RPG_DECKS_THEMATIQUES.find((deck) => deck.id === 'sable');
  const sableDebutant = MOBA_DECKS.find((deck) => deck.id === 'preconstruit-depart-sable');
  assert.ok(sable.cardIds.includes(chevalier));
  assert.ok(sableDebutant.cardIds.includes(chevalier));
  assert.ok(cardHasPrintedType(chevalier, 'Chevalier'));
});

test('duel libre : les cinq decks de départ ; campagne et decks personnels inchangés', () => {
  const ids = [
    'preconstruit-depart-braise', 'preconstruit-depart-eau', 'preconstruit-depart-sable',
    'preconstruit-depart-neige', 'preconstruit-depart-tenebres',
  ];
  assert.deepEqual(MOBA_DECKS.map((deck) => deck.id), ids);
  for (let i = 0; i < MOBA_DECKS.length; i++) {
    assert.equal(rpgMobaDeckLibreAleatoire(() => i / MOBA_DECKS.length), MOBA_DECKS[i]);
  }
  assert.equal(rpgMobaDeckLibreAleatoire(() => .999999), MOBA_DECKS.at(-1));
  assert.ok(MOBA_DECKS_TOURS.length > 0, 'les adversaires de campagne gardent leurs listes séparées');
  assert.equal(rpgMobaDeckTourAleatoire(() => 0), MOBA_DECKS_TOURS[0]);
});
