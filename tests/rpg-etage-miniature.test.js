import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { RPG_STORY_TOURS } from '../src/games/rpgStoryTours.js';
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
