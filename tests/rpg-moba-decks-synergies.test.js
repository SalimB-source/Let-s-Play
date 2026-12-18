import test from 'node:test';
import assert from 'node:assert/strict';
import { cardById, cardColors, cardCopyLimit, cardHasPrintedType } from '../src/games/rpgCards.js';
import { RPG_DECKS_THEMATIQUES } from '../src/games/rpgDecksThematiques.js';
import { MOBA_DECKS, MOBA_CARTES_AUTORISEES, rpgMobaCreerPartie, rpgMobaValiderDeck } from '../src/games/rpgMobaLocal.js';
import { MOBA_DECKS_TOURS, rpgMobaDeckLibreAleatoire, rpgMobaDeckTourAleatoire } from '../src/games/rpgMobaDecks.js';

const IDS_THEMATIQUES = [
  'sable', 'sources', 'sahir', 'lionne', 'papyrus', 'vikings', 'vampires', 'corsaires',
  'ascension-eclipse', 'ascension-verre', 'ascension-dragon', 'ascension-rempart',
];

test('douze decks thématiques distincts, légaux, audités et réellement jouables en Conquête', () => {
  assert.deepEqual(RPG_DECKS_THEMATIQUES.map(({ id }) => id), IDS_THEMATIQUES);
  const auditees = new Set(MOBA_CARTES_AUTORISEES);
  for (const deck of RPG_DECKS_THEMATIQUES) {
    assert.equal(deck.cardIds.length, 20, deck.id);
    assert.deepEqual(rpgMobaValiderDeck(deck), { ok: true }, deck.id);
    assert.ok(deck.name && deck.description && deck.elements.length === 2);
    assert.ok(Object.isFrozen(deck) && Object.isFrozen(deck.cardIds) && Object.isFrozen(deck.elements));
    const compte = new Map();
    const creatures = [];
    for (const id of deck.cardIds) {
      const carte = cardById(id);
      assert.ok(carte, `${deck.id} : carte inconnue ${id}`);
      assert.ok(auditees.has(id), `${deck.id} : ${id} doit être adapté au MOBA`);
      assert.ok(cardColors(carte).every((couleur) => deck.elements.includes(couleur)), `${deck.id} : ${id} hors identité`);
      compte.set(id, (compte.get(id) ?? 0) + 1);
      assert.ok(compte.get(id) <= cardCopyLimit(carte), `${deck.id} : ${id} dépasse son quota`);
      if (['creature', 'hero'].includes(carte.kind)) creatures.push(carte);
    }
    for (const couleur of deck.elements) {
      assert.ok(deck.cardIds.some((id) => cardColors(cardById(id)).includes(couleur)),
        `${deck.id} : la couleur ${couleur} doit contribuer au plan de jeu`);
    }
    assert.ok(creatures.filter((carte) => carte.cost <= 3).length >= 6, `${deck.id} manque de premières poses`);
    assert.ok(deck.cardIds.some((id) => cardById(id).kind === 'magie'), `${deck.id} manque de magie`);
    assert.ok(deck.cardIds.some((id) => cardById(id).kind === 'arme'), `${deck.id} manque d’arme`);
    assert.ok(rpgMobaCreerPartie(deck, deck, { rng: () => .5 }).ok, `${deck.id} ne démarre pas`);
  }
  assert.equal(new Set(RPG_DECKS_THEMATIQUES.map((deck) => deck.cardIds.join('|'))).size, 12);
});

test('le Chevalier-chien est intégré aux listes Sable classiques et Conquête', () => {
  const chevalier = 'chevalier-chien-des-salines';
  const sable = RPG_DECKS_THEMATIQUES.find((deck) => deck.id === 'sable');
  const sableDebutant = MOBA_DECKS.find((deck) => deck.id === 'preconstruit-depart-sable');
  assert.ok(sable.cardIds.includes(chevalier));
  assert.ok(sableDebutant.cardIds.includes(chevalier));
  assert.ok(cardHasPrintedType(chevalier, 'Chevalier'));
});

test('les synergies des decks nordiques, vampires et corsaires reposent sur leurs cartes de soutien', () => {
  const deck = (id) => RPG_DECKS_THEMATIQUES.find((candidate) => candidate.id === id);
  const vikings = deck('vikings').cardIds;
  const vampires = deck('vampires').cardIds;
  const corsaires = deck('corsaires').cardIds;
  assert.ok(vikings.filter((id) => cardHasPrintedType(id, 'Viking')).length >= 8,
    'la Valkyrie et Eirik ont une vraie compagnie viking à soutenir');
  assert.ok(vampires.filter((id) => cardHasPrintedType(id, 'Vampire')).length >= 8,
    'le Général et l’Archonte ont des Vampires à renforcer');
  for (const id of [
    'rais-de-la-galiote', 'cotre-de-course', 'la-vengeance-de-la-reine-anne',
    'la-barbe-rousse', 'grappin-d-abordage', 'lettre-de-marque', 'le-routier',
  ]) {
    assert.ok(corsaires.includes(id), `${id} contribue à l’Abordage et au Butin`);
  }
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
