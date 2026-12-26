import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const lire = f => readFileSync(new URL(`../src/games/${f}`, import.meta.url), 'utf8');
test('les sceaux des deux types de sorts sont découpés en losange', () => {
  const css = lire('rpg-battle.css');
  for (const type of ['rapide', 'sorcellerie']) {
    assert.match(css, new RegExp(`\\.rpg-sort-sceau--${type} \\{[^}]*clip-path: polygon\\(50% 0, 100% 50%, 50% 100%, 0 50%\\)`));
  }
});
