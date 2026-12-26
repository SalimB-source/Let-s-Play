import test from 'node:test';
import assert from 'node:assert/strict';

test('les nouveaux indicateurs dirigent aussi les attaques ciblées hors de la voie', async () => {
  const { rpgMobaCombatIndicators } = await import('../src/games/rpgMobaCombatIndicators.js');
  const { mobaNouveau, mobaPlacer } = await import('../src/games/rpgMoba.js');
  const moba = mobaNouveau(); mobaPlacer(moba, 'joueur', 'left', 0, 'a'); mobaPlacer(moba, 'sorcier', 'right', 0, 'c');
  const duel = { moba, joueur: { creatures: [{ id: 'a', carteId: 'feriel', name: 'Fériel', mobaLane: 'left' }] }, sorcier: { creatures: [{ id: 'c', carteId: 'ashigaru-des-braises', name: 'Ashigaru', mobaLane: 'right' }] } };
  const arrows = rpgMobaCombatIndicators(duel, 'joueur', ['a'], { a: 'c' }, {}, { individuel: true });
  assert.deepEqual(arrows.attackArrows, { c: ['a'] });
});
