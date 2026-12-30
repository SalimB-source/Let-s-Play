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
  test(`${deck.id} : trente cartes sans Structure, qui se choisit à part`, () => {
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

test('un ancien deck personnel garde sa taille et ses Structures pour un remplacement manuel', () => {
  for (const { id, element } of RPG_STRUCTURES) {
    assert.ok(RPG_STRUCTURE_REMPLACANTES[id].every((r) => cardById(r).rarity === 'commune' && cardColors(r).join() === element), id);
  }
  // Les Structures étaient autrefois rangées parmi les cartes du deck. La
  // normalisation conserve la liste entière, même si elle n'est plus jouable.
  const base = RPG_DECKS_PRECONSTRUITS[0].cardIds.slice(0, 18);
  const ancien = [...base, 'atelier-des-deniers-ardents', 'echoppe-des-dinars'];
  const collection = collectionJoueur({ acquis: { cartes: [] }, distante: [], souk: [], coffret: { cardIds: ancien } });
  const deck = normaliserDeckMaison({ id: 'maison-a', nom: 'A', cardIds: ancien });
  assert.equal(deck.cardIds.length, 20);
  assert.deepEqual(deck.cardIds, ancien, 'aucune carte personnelle n’est supprimée silencieusement');
  assert.equal(deck.structureId, undefined);
  assert.equal(rpgValiderDeckMaison(deck.cardIds, collection).ok, false, 'le deck historique doit être corrigé manuellement');
  const repare = reparerCasierHorsStock({ decks: [deck], supprimes: [] }, collection);
  assert.equal(repare.modifie, false, 'aucune complétion automatique du deck personnel');
  assert.deepEqual(repare.casier.decks[0].cardIds, ancien);
  assert.deepEqual(normaliserDeckMaison(deck).cardIds, ancien, 'la liste ancienne reste intacte après relecture');
  assert.equal(convertirDeckSansTerrain(ancien).length, 30, 'la conversion explicite du contenu reste disponible');
  const sansStructures = rpgSansStructures(ancien);
  assert.equal(sansStructures.length, ancien.length, 'les remplacements gardent la taille du deck historique');
  assert.deepEqual(sansStructures.slice(0, base.length), base);
  assert.ok(RPG_STRUCTURE_REMPLACANTES['atelier-des-deniers-ardents'].includes(sansStructures[base.length]));
  assert.ok(RPG_STRUCTURE_REMPLACANTES['echoppe-des-dinars'].includes(sansStructures[base.length + 1]));
});

test('le deck enregistre la Structure choisie et ignore tout autre identifiant', () => {
  const deck = (structureId) => normaliserDeckMaison({ id: 'maison-a', nom: 'A', cardIds: [], structureId });
  assert.equal(deck('tribut-des-cryptes').structureId, 'tribut-des-cryptes');
  assert.equal(deck('tarek').structureId, undefined);
  assert.equal(deck(null).structureId, undefined);
});
