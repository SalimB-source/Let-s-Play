import test from 'node:test';
import assert from 'node:assert/strict';
import { RPG_DECKS_PRECONSTRUITS, cardById, carteEstArme, cardColors, rpgValiderDeck } from '../src/games/rpgCards.js';
import { RPG_DECKS_THEMATIQUES } from '../src/games/rpgDecksThematiques.js';
import { rpgMobaValiderDeck } from '../src/games/rpgMobaLocal.js';
import { validerDeckManaEssai } from '../src/games/rpgManaEssai.js';
import { renforcerDeckHistoire, RPG_RENFORTS_TOURS } from '../src/games/rpgStoryDeckRenforts.js';
import { normaliserDeckMaison } from '../src/games/rpgDeckBuilder.js';
import { RPG_DECKS_VERSION } from '../src/games/rpgDecksVersion.js';

for (const deck of [...RPG_DECKS_PRECONSTRUITS, ...RPG_DECKS_THEMATIQUES]) {
  test(`${deck.id} : équipements en soutien, priorité aux créatures et départ jouable`, () => {
    const cards = deck.cardIds.map(cardById);
    const weapons = cards.filter(carteEstArme);
    const creatures = cards.filter(c => ['creature', 'hero'].includes(c.kind));
    assert.equal(cards.length, 30);
    assert.ok(cards.every(c => c && cardColors(c).every(color => deck.elements.includes(color))));
    assert.equal(weapons.length, deck.element === 'tenebres' ? 0 : deck.id.endsWith('sable') ? 2 : 1);
    assert.equal(new Set(weapons.map(c => c.id)).size, weapons.length, 'pas de doublon d’équipement');
    assert.ok(creatures.length >= 18);
    assert.ok(creatures.filter(c => c.cost <= 3).length >= 10);
    assert.equal(cards.filter(c => c.structure).length, 2);
    assert.equal(rpgValiderDeck(deck.cardIds).ok, true);
    assert.deepEqual(rpgMobaValiderDeck(deck), { ok: true });
    assert.deepEqual(validerDeckManaEssai(deck), { ok: true });
  });
}

test('les renforts de chaque étage restent applicables après les substitutions', () => {
  for (const [id, renforts] of Object.entries(RPG_RENFORTS_TOURS)) {
    for (let niveau = 0; niveau <= renforts.length; niveau++) {
      const cards = renforcerDeckHistoire(id, niveau);
      assert.equal(cards.length, 30);
      assert.equal(rpgValiderDeck(cards).ok, true, `${id} / ${niveau}`);
    }
  }
});

test('aucune migration ni réécriture d’une ancienne liste personnelle riche en armes', () => {
  const current = RPG_DECKS_PRECONSTRUITS.find(d => d.element === 'sable');
  const oldIds = current.cardIds.map(id => id === 'amayas-du-hoggar' ? 'arbalete-de-precision' : id === 'fennec-des-decombres' ? 'cuirasse-de-sel' : id);
  const personal = { id: 'maison-armes', nom: 'Mon deck', cardIds: oldIds, decksVersion: 1 };
  const snapshot = JSON.stringify(personal);
  assert.deepEqual(normaliserDeckMaison(personal).cardIds, oldIds);
  assert.equal(JSON.stringify(personal), snapshot);
  assert.equal(RPG_DECKS_VERSION, 1);
});
