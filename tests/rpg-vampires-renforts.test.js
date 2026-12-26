import test from 'node:test';
import assert from 'node:assert/strict';

import { cardById } from '../src/games/rpgCards.js';

test('Garde du voile : coût 3, statistiques 0/3 et capacités conservées', () => {
  const carte = cardById('garde-du-voile');
  assert.deepEqual([carte.cost, carte.atk, carte.def], [3, 0, 3]);
  assert.equal(carte.defenseur, true);
  assert.equal(carte.activation.nom, 'Écueil');
  assert.deepEqual(carte.activation.effet, { type: 'contresort', cible: 'creature' });
});
