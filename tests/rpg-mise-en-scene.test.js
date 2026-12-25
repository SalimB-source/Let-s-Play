import test from 'node:test';
import assert from 'node:assert/strict';
import { rpgSegmentCible } from '../src/games/rpgSegmentCible.js';

test('les liens rejoignent les bords sans traverser les cartes, et ignorent les rectangles invisibles ou superposés', () => {
  const table = { left: 10, top: 20, width: 500, height: 400 };
  const a = { left: 20, top: 30, width: 40, height: 60 };
  const b = { left: 120, top: 30, width: 40, height: 60 };
  assert.deepEqual(rpgSegmentCible(table, a, b), { x1: 50, y1: 40, x2: 110, y2: 40 });
  assert.equal(rpgSegmentCible(table, a, a), null);
  assert.equal(rpgSegmentCible(table, a, { ...b, width: 0 }), null);
  assert.equal(rpgSegmentCible(table, a, { ...b, left: 30 }), null);
});
