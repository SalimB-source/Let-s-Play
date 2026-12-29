import test from 'node:test';
import assert from 'node:assert/strict';
import { cardById } from '../src/games/rpgCards.js';
import { rpgMobaNotesCarte } from '../src/games/rpgMobaPresentation.js';

test('la fiche MOBA explique la règle sans changer la carte classique', () => {
  const carte = cardById('hatamoto-des-cendres');
  assert.match(rpgMobaNotesCarte(carte).join(' '), /créature adverse au hasard dans sa voie/);
  assert.doesNotMatch(carte.text, /dans sa voie/);
});
