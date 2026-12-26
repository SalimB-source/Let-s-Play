import test from 'node:test';
import assert from 'node:assert/strict';
import { RPG_DECKS_ARCHETYPES, cardColors, rpgValiderDeck } from '../src/games/rpgCards.js';
import { normaliserDeckMaison, rpgValiderDeckMaison, deckMaisonEstSelectionnable } from '../src/games/rpgDeckBuilder.js';
import { RPG_MANA_ESSAI_DECKS, validerDeckManaEssai } from '../src/games/rpgManaEssai.js';
import { MOBA_DECKS, rpgMobaValiderDeck, rpgMobaCreerPartie } from '../src/games/rpgMobaLocal.js';
import { MOBA_DECKS_TOURS } from '../src/games/rpgMobaDecks.js';
import { RPG_STORY_TOURS, deckHistoire } from '../src/games/rpgStoryTours.js';

const bi = RPG_MANA_ESSAI_DECKS[1];
// La carte bicolore apporte Neige en plus de Braise et Sable.
const tri = [...bi.cardIds.slice(1), 'tempete-de-foudre-et-de-givre'];
const couleurs = (ids) => new Set(ids.flatMap(cardColors));

test('un ancien deck maison tricolore est conservé, mais ne peut plus être sélectionné', () => {
  const deck = normaliserDeckMaison({ id: 'maison-ancien', nom: 'Ancien', cardIds: tri });
  assert.deepEqual(deck.cardIds, tri);
  assert.equal(deck.elements.length, 3);
  assert.equal(rpgValiderDeckMaison(deck.cardIds).ok, false);
  assert.equal(deckMaisonEstSelectionnable(deck), false);
  const corrige = normaliserDeckMaison({ ...deck, cardIds: bi.cardIds });
  assert.equal(deckMaisonEstSelectionnable(corrige), true);
});

test('les decks proposés et les adversaires de campagne restent jouables', () => {
  for (const deck of RPG_DECKS_ARCHETYPES) assert.equal(rpgValiderDeck(deck.cardIds).ok, true, deck.id);
  for (const deck of RPG_MANA_ESSAI_DECKS) assert.equal(validerDeckManaEssai(deck).ok, true, deck.id);
  for (const tour of RPG_STORY_TOURS) for (const etage of tour.etages) {
    const ids = deckHistoire(etage.deck);
    assert.ok(ids, etage.id);
    assert.equal(rpgValiderDeck(ids).ok, true, etage.id);
    assert.ok(couleurs(ids).size <= 2, etage.id);
  }
  assert.ok(MOBA_DECKS_TOURS.length > 0);
  for (const deck of [...MOBA_DECKS, ...MOBA_DECKS_TOURS]) assert.equal(rpgMobaValiderDeck(deck).ok, true, deck.id);
  for (const deck of MOBA_DECKS) assert.equal(rpgMobaCreerPartie(deck, MOBA_DECKS[0], { rng: () => 0.5 }).ok, true, deck.id);
  const invalide = { ...MOBA_DECKS[0], cardIds: [...MOBA_DECKS[0].cardIds.slice(1), 'tempete-de-foudre-et-de-givre'] };
  assert.equal(rpgMobaValiderDeck(invalide).ok, false);
  assert.equal(rpgMobaCreerPartie(invalide, MOBA_DECKS[0]).ok, false);
  assert.equal(rpgMobaCreerPartie(MOBA_DECKS[0], invalide).ok, false);
  assert.equal(rpgMobaCreerPartie({ ...MOBA_DECKS[0], elements: ['sable', 'neige', 'braise'] }, MOBA_DECKS[0]).ok, false);
});
