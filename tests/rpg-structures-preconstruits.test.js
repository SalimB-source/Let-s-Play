import test from 'node:test';
import assert from 'node:assert/strict';
import { RPG_STRUCTURES } from '../src/games/rpgStructures.js';
import { RPG_DECKS_THEMATIQUES } from '../src/games/rpgDecksThematiques.js';
import { RPG_DECKS_PRECONSTRUITS, RPG_DECKS, cardById, cardColors, rpgValiderDeck } from '../src/games/rpgCards.js';
import { rpgMobaValiderDeck } from '../src/games/rpgMobaLocal.js';
import { validerDeckManaEssai } from '../src/games/rpgManaEssai.js';

for (const deck of [...RPG_DECKS_PRECONSTRUITS, ...RPG_DECKS_THEMATIQUES]) {
  test(`${deck.id} : une structure de chaque couleur, trente cartes et liste jouable`, () => {
    assert.equal(deck.cardIds.length, 30);
    const structures = deck.cardIds.map(cardById).filter(c => c.structure);
    assert.equal(structures.length, deck.elements.length);
    assert.deepEqual(structures.map(c => c.element).sort(), [...deck.elements].sort());
    for (const id of deck.cardIds) {
      assert.ok(cardById(id), id);
      assert.ok(cardColors(cardById(id)).every(c => deck.elements.includes(c)), id);
    }
    assert.equal(rpgValiderDeck(deck.cardIds).ok, true);
    assert.deepEqual(rpgMobaValiderDeck(deck), { ok: true });
    assert.deepEqual(validerDeckManaEssai(deck), { ok: true });
    assert.ok(Object.isFrozen(deck.cardIds));
    if (RPG_DECKS_THEMATIQUES.includes(deck)) {
      assert.equal(deck.cardIds.map(cardById).filter(c => c.kind === 'site' && !c.structure).length, 2, 'conserve les deux Sites historiques');
    }
  });
}

test('les cinq structures sont réparties dans les préconstruits, sans migration des decks personnels', () => {
  for (const structure of RPG_STRUCTURES) {
    assert.ok(RPG_DECKS_PRECONSTRUITS.some(d => d.cardIds.includes(structure.id)), structure.id);
    assert.ok(RPG_DECKS_THEMATIQUES.some(d => d.cardIds.includes(structure.id)), structure.id);
  }
  assert.deepEqual(RPG_DECKS, [], 'aucun préconstruit ne remplace un deck personnel');
});
