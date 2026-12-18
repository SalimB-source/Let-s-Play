import test from 'node:test';
import assert from 'node:assert/strict';
import { RPG_DECKS_THEMATIQUES } from '../src/games/rpgDecksThematiques.js';
import { RPG_DECKS_DEBUTANTS } from '../src/games/rpgDecksDebutants.js';
import { RPG_DECKS, RPG_DECKS_ARCHETYPES, RPG_DECKS_PRECONSTRUITS, RPG_DUEL_CARDS, rpgValiderDeck, cardById, cardColors, cardCopyLimit } from '../src/games/rpgCards.js';
import { RPG_MANA_ESSAI_DECKS, validerDeckManaEssai } from '../src/games/rpgManaEssai.js';
import { MOBA_DECKS, rpgMobaCreerPartie, rpgMobaValiderDeck } from '../src/games/rpgMobaLocal.js';
import { rpgNouveauDuel } from '../src/games/rpgDuel.js';
import { RPG_SITES_LEGENDAIRES } from '../src/games/rpgSitesLegendaires.js';
import { RPG_STORY_DECKS, RPG_STORY_TOURS, deckHistoire } from '../src/games/rpgStoryTours.js';
import { RPG_TUTORIELS, paquetDeLaLecon } from '../src/games/rpgTutorial.js';

const ids = ['sable', 'sources', 'sahir', 'lionne', 'papyrus', 'vikings', 'vampires', 'corsaires', 'ascension-eclipse', 'ascension-verre', 'ascension-dragon', 'ascension-rempart'];
const signature = (cartes) => cartes.join('|');

test('un catalogue commun : douze listes bicolores complètes et jouables dans les trois moteurs', () => {
  assert.deepEqual(RPG_DECKS_THEMATIQUES.map(({ id }) => id), ids);
  assert.equal(MOBA_DECKS, RPG_DECKS_PRECONSTRUITS);
  assert.equal(MOBA_DECKS.length, 5);
  const listes = new Set();
  for (const deck of RPG_DECKS_THEMATIQUES) {
    assert.equal(deck.cardIds.length, 20, deck.id);
    assert.equal(deck.elements.length, 2, deck.id);
    assert.deepEqual(rpgMobaValiderDeck(deck), { ok: true }, deck.id);
    assert.deepEqual(validerDeckManaEssai(deck), { ok: true }, deck.id);
    assert.equal(rpgValiderDeck(deck.cardIds).ok, true, deck.id);
    assert.equal(listes.has(signature(deck.cardIds)), false, deck.id);
    listes.add(signature(deck.cardIds));
    const compte = new Map();
    for (const id of deck.cardIds) {
      compte.set(id, (compte.get(id) ?? 0) + 1);
      assert.ok(compte.get(id) <= cardCopyLimit(cardById(id)), id);
      assert.ok(cardColors(cardById(id)).every((couleur) => deck.elements.includes(couleur)), id);
    }
    for (const couleur of deck.elements) assert.ok(deck.cardIds.some((id) => cardColors(cardById(id)).includes(couleur)), couleur);
  }
});

test('le Chevalier-chien rejoint les decks Sable débutant et thématique, légaux dans les trois moteurs', () => {
  const id = 'chevalier-chien-des-salines';
  const decks = [
    RPG_DECKS_DEBUTANTS.find((deck) => deck.id === 'preconstruit-depart-sable'),
    RPG_DECKS_THEMATIQUES.find((deck) => deck.id === 'sable'),
  ];
  assert.ok(decks.every(Boolean));
  for (const deck of decks) {
    assert.ok(deck.cardIds.includes(id), `${deck.id} inclut le Chevalier-chien`);
    assert.deepEqual(cardColors(cardById(id)), ['sable', 'neige']);
    assert.equal(rpgValiderDeck(deck.cardIds).ok, true, `${deck.id} est légal en Duel`);
    assert.deepEqual(rpgMobaValiderDeck(deck), { ok: true }, `${deck.id} est légal en Conquête`);
    assert.deepEqual(validerDeckManaEssai(deck), { ok: true }, `${deck.id} est légal en Mana Essai`);
  }
});

test('les préconstruits et leçons restent communs ; la campagne reçoit ses renforts séparément', () => {
  const listes = new Set(RPG_DECKS_THEMATIQUES.map((deck) => signature(deck.cardIds)));
  assert.equal(RPG_DECKS_ARCHETYPES.length, 8);
  assert.equal(RPG_MANA_ESSAI_DECKS.length, 12);
  assert.deepEqual(RPG_DECKS, [], 'les decks maison du joueur ne sont ni migrés ni écrasés');
  for (const deck of [...RPG_DECKS_ARCHETYPES, ...RPG_MANA_ESSAI_DECKS]) {
    assert.ok(listes.has(signature(deck.cardIds)), deck.id);
    assert.deepEqual(cardColors({ colors: deck.elements }), deck.elements, deck.id);
  }
  assert.equal(new Set(RPG_DECKS_ARCHETYPES.map((deck) => signature(deck.cardIds))).size, 8);
  assert.equal(new Set(RPG_MANA_ESSAI_DECKS.map((deck) => signature(deck.cardIds))).size, 12);
  for (const deck of RPG_DECKS_ARCHETYPES) {
    assert.equal(deckHistoire(deck.id), deck.cardIds, `${deck.id} garde la même identité en duel et en campagne`);
  }
  for (const [id, cartes] of Object.entries(RPG_STORY_DECKS)) {
    assert.equal(rpgValiderDeck(cartes).ok, true, `campagne renforcée : ${id}`);
    assert.equal(deckHistoire(id), cartes);
  }
  for (const tour of RPG_STORY_TOURS) for (const etage of tour.etages) {
    assert.equal(rpgValiderDeck(deckHistoire(etage.deck)).ok, true, `étage : ${etage.id}`);
  }
  for (const lecon of RPG_TUTORIELS) {
    assert.ok(listes.has(signature(paquetDeLaLecon(lecon))), `leçon : ${lecon.id}`);
  }
});

test('chaque site du catalogue est réparti dans des decks compatibles et jouables', () => {
  const attendus = [...RPG_SITES_LEGENDAIRES.map(({ id }) => id), 'source-de-bimini', 'le-tresor-de-lima'];
  assert.equal(attendus.length, 16);
  assert.deepEqual(RPG_DUEL_CARDS.filter((carte) => carte.kind === 'site' && !carte.structure).map(({ id }) => id).sort(), [...attendus].sort());
  const repartis = new Set();
  for (const deck of RPG_DECKS_THEMATIQUES) {
    const sites = deck.cardIds.filter((id) => cardById(id)?.kind === 'site' && !cardById(id)?.structure);
    assert.equal(sites.length, 2, deck.id);
    for (const id of sites) {
      repartis.add(id);
      assert.ok(cardColors(cardById(id)).every((couleur) => deck.elements.includes(couleur)), `${deck.id} : ${id}`);
    }
    assert.equal(RPG_DECKS_PRECONSTRUITS.some(({ id }) => id === `preconstruit-${deck.id}`), false, 'liste historique absente des choix de départ');
    const duel = rpgNouveauDuel({ joueurDeck: deck.cardIds, sorcierDeck: deck.cardIds, rng: () => .5 });
    const moba = rpgMobaCreerPartie(deck, deck, { rng: () => .5 });
    assert.equal(moba.ok, true, deck.id);
    for (const partie of [duel, moba.duel]) {
      for (const cote of ['joueur', 'sorcier']) {
        const cartes = [...partie[cote].main, ...partie[cote].deck];
        for (const site of sites) assert.ok(cartes.includes(site), `${deck.id} : ${site} absent de ${cote}`);
      }
    }
  }
  assert.deepEqual([...repartis].sort(), [...attendus].sort());
});

test('les matériaux nommés des decks Ascension restent présents en deux exemplaires', () => {
  const materiaux = {
    'ascension-eclipse': ['scorpion-du-seuil', 'ureus-du-seuil', 'momie-de-lin'],
    'ascension-verre': ['djinn-de-la-premiere-etincelle', 'djinn-de-la-flamme-mourante', 'dune-marchante'],
    'ascension-dragon': ['ronin-du-soleil-rouge', 'onna-musha-des-cendres'],
    'ascension-rempart': ['berserk-des-trois-hivers', 'jarl-au-marteau-de-guerre', 'guerrier-au-bouclier-rond', 'gardien-viking-du-fjord'],
  };
  for (const [id, cartes] of Object.entries(materiaux)) {
    const deck = RPG_DECKS_THEMATIQUES.find((theme) => theme.id === id);
    for (const carte of cartes) assert.equal(deck.cardIds.filter((c) => c === carte).length, 2, `${id} : ${carte}`);
  }
});
