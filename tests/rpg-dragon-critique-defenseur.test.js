import test from 'node:test';
import assert from 'node:assert/strict';
import { cardById } from '../src/games/rpgCards.js';
import { effetsDetailles } from '../src/games/effetIcons.js';
const ID = 'samourai-du-dragon-rouge';
test('fiche : Défenseur conservé, Coup critique et autres capacités visibles', () => {
  const c = cardById(ID); assert.equal(c.defenseur, true); assert.ok(c.esquive && c.contreAttaque);
  assert.deepEqual(c.coupCritique, { chance: 0.08, fois: 2 });
  const pastilles = effetsDetailles(c).pastilles; for (const cle of ['coupCritique', 'defenseur', 'esquive', 'contreAttaque']) assert.ok(pastilles.find(p => p.cle === cle)?.description);
});
