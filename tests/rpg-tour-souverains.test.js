import test from 'node:test';
import assert from 'node:assert/strict';
import { RPG_STORY_TOURS, deckHistoire, tourHistoireParId } from '../src/games/rpgStoryTours.js';
import { RPG_SOUVERAINS_DECKS, RPG_SOUVERAINS_THEMES } from '../src/games/rpgTourSouverains.js';
import { RPG_DECKS_THEMATIQUES } from '../src/games/rpgDecksThematiques.js';
import { renforcerDeckHistoire } from '../src/games/rpgStoryDeckRenforts.js';
import { cardById, cardCopyLimit, carteEstArme, rpgValiderDeck } from '../src/games/rpgCards.js';
import { rpgMobaValiderDeck } from '../src/games/rpgMobaLocal.js';
import { puissanceCarte } from '../src/games/rpgCardPower.js';
import { tourEstDebloquee, etageEstDebloque, normaliserProgressionHistoire } from '../src/games/rpgStory.js';
import { plateauDeDeck, resoudrePlateauxDuDuel } from '../src/games/rpgPlateaux.js';
import { RPG_PLATEAUX_MUSICAUX } from '../src/games/rpgPlateauMusic.js';
import { tableSceneTheme } from '../src/games/rpgTableSceneThemes.js';
import { butinDeTour, recompenseEtage } from '../src/games/rpgCredits.js';

const tour = tourHistoireParId('tour-des-souverains');

test('six souverains distincts suivent la Tour Oubliée, tous avec l’IA terminale', () => {
  assert.equal(RPG_STORY_TOURS.at(-1), tour);
  assert.equal(RPG_STORY_TOURS.at(-2).id, 'tour-oubliee');
  assert.equal(tour.etages.length, 6);
  assert.equal(new Set(tour.etages.map(e => e.deck)).size, 6);
  for (const etage of tour.etages) {
    assert.equal(etage.ia.niveau, 'oubliee');
    assert.equal(etage.atouts.pv, 20);
    assert.equal(etage.atouts.bouclier, undefined);
    assert.equal(etage.atouts.main, undefined);
    assert.ok(cardById(etage.avatar));
  }
});

test('chaque liste est légale, jouable et plus chargée que le renfort maximal de son thème', () => {
  const score = ids => ids.reduce((n, id) => n + puissanceCarte(cardById(id)), 0);
  for (const [id, ids] of Object.entries(RPG_SOUVERAINS_DECKS)) {
    const theme = RPG_DECKS_THEMATIQUES.find(t => t.id === RPG_SOUVERAINS_THEMES[id]);
    assert.equal(deckHistoire(id), ids);
    assert.ok(Object.isFrozen(ids));
    assert.equal(ids.length, 30);
    assert.equal(rpgValiderDeck(ids).ok, true, id);
    assert.equal(rpgMobaValiderDeck({ cardIds: ids, elements: theme.elements }).ok, true, id);
    for (const carteId of new Set(ids)) assert.ok(ids.filter(c => c === carteId).length <= cardCopyLimit(cardById(carteId)), carteId);
    assert.equal(ids.filter(c => carteEstArme(cardById(c))).length, 2, id);
    assert.equal(new Set(ids.filter(c => carteEstArme(cardById(c)))).size, 2, id);
    assert.equal(ids.filter(c => cardById(c).structure).length, 0, `${id} garde les Structures hors des 30 cartes`);
    assert.ok(ids.filter(c => ['creature', 'hero'].includes(cardById(c).kind) && cardById(c).cost <= 3).length >= 5, id);
    assert.ok(score(ids) > score(renforcerDeckHistoire(theme.id, 99)), id);
  }
});

test('les anciennes sauvegardes sont conservées et le verrou exige les six étages oubliés', () => {
  const oubliee = tourHistoireParId('tour-oubliee');
  const ids = oubliee.etages.map(e => e.id);
  const ancienne = { version: 2, etagesVaincus: ids.slice(0, -1) };
  assert.equal(tourEstDebloquee(ancienne, tour.id), false);
  const progression = normaliserProgressionHistoire({ ...ancienne, etagesVaincus: ids });
  assert.deepEqual(progression.etagesVaincus, ids);
  assert.equal(progression.version, 3);
  assert.equal(tourEstDebloquee(progression, tour.id), true);
  assert.equal(etageEstDebloque(progression, tour.etages[0].id), true);
  assert.equal(etageEstDebloque(progression, tour.etages[1].id), false);
  assert.deepEqual(ancienne.etagesVaincus, ids.slice(0, -1));
});

test('les primes déclarées sont lues par le système existant', () => {
  assert.equal(butinDeTour(tour.id), 40);
  for (const etage of tour.etages) {
    assert.equal(recompenseEtage(etage.id), etage.recompense.premiere);
    assert.equal(recompenseEtage(etage.id, { premiere: false }), etage.recompense.rejoue);
  }
});


test('les Souverains imposent la galaxie, et la Cour du Fléau au troisième étage, sans sélection dans le profil', () => {
  for (const etage of tour.etages) {
    const attendu = etage.id === 'souverains-3' ? 'cour-du-fleau' : 'galaxie-des-heures';
    const terrain = plateauDeDeck(etage.deck);
    assert.equal(terrain.motif, 'deck', etage.id);
    assert.equal(terrain.plateau.id, attendu, etage.id);
    for (const plateauChoisi of [null, 'table-des-heures', 'cour-de-l-empereur', 'galaxie-des-heures']) {
      const resolution = resoudrePlateauxDuDuel({
        deckJoueur: 'cour-des-djinns', deckAdverse: etage.deck,
        plateauChoisi, variantesFantaisistes: true, rng: () => .9,
      });
      // En Conquête, le lancement pose le terrain adverse sur les deux camps.
      // La galaxie choisie au profil est panoramique : elle couvre aussi l'adversaire.
      const pose = plateauChoisi === 'galaxie-des-heures' ? plateauChoisi : attendu;
      assert.equal(resolution.adversaire.plateau.id, pose, `${etage.id}/${plateauChoisi}`);
      assert.equal(resolution.adversaire.variante, false);
    }
  }
  assert.ok(RPG_PLATEAUX_MUSICAUX.has('galaxie-des-heures'));
  assert.ok(tableSceneTheme('galaxie-des-heures'));
});

test('les decks et terrains des autres tours ne sont pas remplacés par la galaxie', () => {
  for (const autre of RPG_STORY_TOURS.filter(t => t.id !== tour.id)) {
    for (const etage of autre.etages) {
      assert.notEqual(plateauDeDeck(etage.deck).plateau.id, 'galaxie-des-heures', etage.id);
    }
  }
});
