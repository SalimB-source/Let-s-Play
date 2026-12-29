import test from 'node:test';
import assert from 'node:assert/strict';
import { RPG_STRUCTURES, RPG_STRUCTURE_REMPLACANTES, rpgSansStructures } from '../src/games/rpgStructures.js';
import { RPG_DECKS_THEMATIQUES } from '../src/games/rpgDecksThematiques.js';
import { RPG_SOUVERAINS_DECKS } from '../src/games/rpgTourSouverains.js';
import { RPG_DECKS_PRECONSTRUITS, cardById, cardColors, carteJouableSansTerrain, convertirDeckSansTerrain, rpgValiderDeck } from '../src/games/rpgCards.js';
import { collectionJoueur, possedeCarte } from '../src/games/rpgCollection.js';
import { normaliserDeckMaison, peutAjouterCarte, reparerCasierHorsStock, rpgValiderDeckMaison } from '../src/games/rpgDeckBuilder.js';
import { RPG_DECK_TAILLE } from '../src/games/rpgDeckFormat.js';
import { carteAuVivier } from '../src/games/rpgBoosters.js';
import { rpgStructureDuDeck } from '../src/games/rpgStructuresNiveaux.js';

const souverains = Object.entries(RPG_SOUVERAINS_DECKS).map(([id, cardIds]) => ({ id, cardIds }));
for (const deck of [...RPG_DECKS_PRECONSTRUITS, ...RPG_DECKS_THEMATIQUES, ...souverains]) {
  test(`${deck.id} : vingt cartes sans Structure, qui se choisit à part`, () => {
    assert.equal(deck.cardIds.length, RPG_DECK_TAILLE);
    assert.ok(deck.cardIds.every((id) => !cardById(id).structure));
    assert.deepEqual(rpgValiderDeck(deck.cardIds), { ok: true, terrains: 0 });
    const structure = cardById(rpgStructureDuDeck(deck.cardIds));
    assert.ok(structure.structure);
    assert.ok(deck.cardIds.some((id) => cardColors(id).includes(structure.element)));
  });
}

test('une Structure n’est plus une carte de deck, d’étal ni de Souk, mais elle est offerte à tous', () => {
  for (const { id } of RPG_STRUCTURES) {
    assert.equal(carteJouableSansTerrain(cardById(id)), false);
    assert.equal(peutAjouterCarte(id, [], [id]).ok, false);
    assert.equal(carteAuVivier(id), false);
    assert.equal(possedeCarte([], id), true);
  }
});

test('un ancien deck garde vingt cartes : deux communes possédées remplacent ses Structures', () => {
  for (const { id, element } of RPG_STRUCTURES) {
    assert.ok(RPG_STRUCTURE_REMPLACANTES[id].every((r) => cardById(r).rarity === 'commune' && cardColors(r).join() === element), id);
  }
  // Le deck d'un joueur dont la collection se limite à ces cartes.
  const base = RPG_DECKS_PRECONSTRUITS[0].cardIds.slice(0, 18);
  const ancien = [...base, 'atelier-des-deniers-ardents', 'echoppe-des-dinars'];
  const collection = collectionJoueur({ acquis: { cartes: [] }, distante: [], souk: [], coffret: { cardIds: ancien } });
  const deck = normaliserDeckMaison({ id: 'maison-a', nom: 'A', cardIds: ancien });
  assert.equal(deck.cardIds.length, 20);
  assert.deepEqual(deck.cardIds.slice(0, 18), base);
  assert.equal(deck.structureId, undefined);
  assert.deepEqual(rpgValiderDeckMaison(deck.cardIds, collection), { ok: true, raisons: [] });
  assert.equal(reparerCasierHorsStock({ decks: [deck], supprimes: [] }, collection).modifie, false);
  assert.deepEqual(normaliserDeckMaison(deck).cardIds, deck.cardIds, 'la conversion ne se rejoue pas');
  assert.equal(convertirDeckSansTerrain(ancien).length, 20);
  assert.deepEqual(rpgSansStructures(base), base);
});

test('le deck enregistre la Structure choisie et ignore tout autre identifiant', () => {
  const deck = (structureId) => normaliserDeckMaison({ id: 'maison-a', nom: 'A', cardIds: [], structureId });
  assert.equal(deck('tribut-des-cryptes').structureId, 'tribut-des-cryptes');
  assert.equal(deck('tarek').structureId, undefined);
  assert.equal(deck(null).structureId, undefined);
});
