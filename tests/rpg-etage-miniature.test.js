import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { RPG_STORY_TOURS } from '../src/games/rpgStoryTours.js';
import { RPG_TOUR_SAUVAGE_TOURS } from '../src/games/rpgToursMondeSauvage.js';
import { personnageEtage, portraitHistoire } from '../src/games/rpgStoryCast.js';
import { illustrationEtageTour, RPG_ETAGES_MINIATURES_REPLI } from '../src/games/rpgEtageMiniature.js';
import { cardArt } from '../src/games/rpgCardArt.js';

test('chaque étage possède une miniature livrée, sans mutation du gardien ou de sa progression', () => {
  for (const tour of RPG_STORY_TOURS) for (const etage of tour.etages) {
    const avant = JSON.stringify(etage);
    const id = illustrationEtageTour(etage);
    assert.ok(id);
    assert.equal(id, etage.avatar ?? RPG_ETAGES_MINIATURES_REPLI[etage.id], `${etage.id} : portrait explicite, pas de repli générique`);
    const chemin = new URL(cardArt(id), 'https://example.test/').pathname;
    assert.ok(existsSync(new URL(`../public${chemin}`, import.meta.url)), `${etage.id} : ${chemin} livré`);
    assert.equal(JSON.stringify(etage), avant);
  }
  const listes = RPG_STORY_TOURS[0].etages.map(illustrationEtageTour);
  assert.equal(new Set(listes).size, listes.length, 'cinq miniatures distinctes pour la première tour');
});

test('les neuf miniatures du Monde sauvage utilisent le portrait propre à leur gardien', () => {
  const composant = readFileSync(new URL('../src/games/RpgEtageMiniature.jsx', import.meta.url), 'utf8');
  assert.match(composant, /portraitHistoire\(personnageSauvage/);
  for (const tour of RPG_TOUR_SAUVAGE_TOURS) for (const etage of tour.etages) {
    const personnage = personnageEtage(etage.id);
    const portrait = portraitHistoire(personnage);
    assert.ok(portrait, `${etage.id} : portrait d'étage`);
    const fichier = new URL(portrait.split('?')[0], 'https://example.test/').pathname;
    assert.ok(existsSync(new URL(`../public${fichier}`, import.meta.url)), `${etage.id} : ${fichier}`);
  }
});
