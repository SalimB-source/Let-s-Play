import test from 'node:test';
import assert from 'node:assert/strict';
import {
  RPG_DECKS_ARCHETYPES, RPG_DECK_JOUEUR_BASE, RPG_DECK_SORCIER_BASE,
  RPG_DECK_HYBRIDE_BASE, RPG_DECK_MAREE_BASE, RPG_DECK_NEIGE_BASE,
  cardById, cardColors, carteJouableSansTerrain, rpgValiderDeck,
} from '../src/games/rpgCards.js';
import { RPG_STORY_DECKS } from '../src/games/rpgStoryTours.js';

test('les listes historiques de test et les huit préconstruits joués restent complets et sans terrain', () => {
  const archives = [RPG_DECK_JOUEUR_BASE, RPG_DECK_SORCIER_BASE, RPG_DECK_HYBRIDE_BASE, RPG_DECK_MAREE_BASE, RPG_DECK_NEIGE_BASE];
  for (const cartes of [...archives, ...RPG_DECKS_ARCHETYPES.map((deck) => deck.cardIds)]) {
    assert.equal(cartes.length, 30);
    assert.ok(cartes.every((id) => carteJouableSansTerrain(cardById(id))));
  }
});

test('la campagne utilise également trente cartes jouables par paquet', () => {
  for (const [id, cardIds] of Object.entries(RPG_STORY_DECKS)) {
    assert.equal(rpgValiderDeck(cardIds).ok, true, id);
    assert.ok(cardIds.every((c) => carteJouableSansTerrain(cardById(c))), id);
  }
});
