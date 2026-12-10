import test from 'node:test';
import assert from 'node:assert/strict';
import { RPG_STORY_TOURS } from '../src/games/rpgStoryTours.js';
import { resumeConquete } from '../src/games/rpgConqueteAccueil.js';
import { RPG_CONQUETE_LIEUX, RPG_CARTE_ZOOM_MAX, prochaineTourCarte, prerequisTourCarte, etatLieuConquete, zoomCarteBorne, cheminCarte } from '../src/games/rpgConqueteCarte.js';

test('atlas : chaque tour sauvegardée possède un lieu distinct sur le fond de carte', () => {
  assert.deepEqual(Object.keys(RPG_CONQUETE_LIEUX).sort(), RPG_STORY_TOURS.map(t => t.id).sort());
  const positions = new Set();
  for (const tour of RPG_STORY_TOURS) {
    const lieu = RPG_CONQUETE_LIEUX[tour.id];
    assert.ok(lieu.x > 0 && lieu.x < 100 && lieu.y > 0 && lieu.y < 100);
    assert.ok(lieu.nom && lieu.region && lieu.couleur && lieu.type);
    positions.add(`${lieu.x},${lieu.y}`);
  }
  assert.equal(positions.size, RPG_STORY_TOURS.length);
});

test('atlas : états et prochaine ascension suivent la progression réelle sans la modifier', () => {
  const vide = resumeConquete({ etagesVaincus: [] }, {});
  assert.equal(etatLieuConquete(vide.tours[0]), 'disponible');
  assert.equal(etatLieuConquete(vide.tours[1]), 'verrouillee');
  assert.equal(prochaineTourCarte(vide.tours).tour.id, RPG_STORY_TOURS[0].id);
  const progression = { etagesVaincus: [...RPG_STORY_TOURS[0].etages.map(e => e.id), RPG_STORY_TOURS[1].etages[0].id] };
  const bilan = resumeConquete(progression, { toursPayees: [RPG_STORY_TOURS[0].id] });
  const avant = structuredClone(bilan);
  assert.equal(etatLieuConquete(bilan.tours[0]), 'conquise');
  assert.equal(etatLieuConquete(bilan.tours[1]), 'en-cours');
  assert.equal(prochaineTourCarte(bilan.tours).tour.id, RPG_STORY_TOURS[1].id);
  assert.deepEqual(bilan, avant);
  assert.equal(prochaineTourCarte([]), null);
});

test('atlas : les chemins suivent aussi les prérequis explicites des tours de fin', () => {
  const tours = resumeConquete({ etagesVaincus: [] }, {}).tours;
  assert.equal(prerequisTourCarte(tours, tours[0].tour.id), null);
  for (let i = 1; i < tours.length; i++) {
    const prerequis = prerequisTourCarte(tours, tours[i].tour.id);
    assert.equal(prerequis.id, tours[i].tour.deblocage?.tour ?? tours[i - 1].tour.id);
    const chemin = cheminCarte(RPG_CONQUETE_LIEUX[prerequis.id], RPG_CONQUETE_LIEUX[tours[i].tour.id]);
    assert.match(chemin, /^M [\d.]+ [\d.]+ C /);
    assert.doesNotMatch(chemin, /NaN|undefined/);
  }
  assert.equal(prerequisTourCarte(tours, 'tour-absente'), null);
});

test('atlas : zoom borné à la vue d’ensemble et à la limite haute, même après pincements répétés', () => {
  for (const minimum of [.25, .5, .8, 1]) {
    assert.equal(zoomCarteBorne(-5, minimum), minimum);
    assert.equal(zoomCarteBorne(NaN, minimum), minimum);
    assert.equal(zoomCarteBorne(100, minimum), RPG_CARTE_ZOOM_MAX);
    assert.equal(zoomCarteBorne(1.5, minimum), 1.5);
  }
});
