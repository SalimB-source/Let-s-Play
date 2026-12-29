import test from 'node:test';
import assert from 'node:assert/strict';
import { animationsSortsZone } from '../src/games/rpgSortZoneAnimation.js';
const positions = ['joueur', 'sorcier'].flatMap((camp, ci) => Array.from({ length: 8 }, (_, index) => ({ camp, index,
  left: index % 4 * 100, top: ci * 300 + Math.floor(index / 4) * 100, width: 90, height: 90 })));
const event = (zone, carteId = 'tempete-de-sable') => ({ id: 1, type: 'sort-zone', carteId, zone });
test('la vague suit toute la rangée, y compris les cases vides', () => {
  const vagues = animationsSortsZone([event({ forme: 'rangee', camp: 'sorcier', ligne: 'front' })], positions);
  assert.equal(vagues.length, 1);
  assert.deepEqual([vagues[0].x, vagues[0].width, vagues[0].height], [0, 390, 90]);
});
test('les deux rangées couvrent un seul camp d’une seule vague', () => {
  const vagues = animationsSortsZone([event({ forme: 'deux-rangees', camp: 'sorcier' }, 'tempete-de-foudre-et-de-givre')], positions);
  assert.equal(vagues.length, 1);
  assert.equal(vagues[0].element, 'foudre'); assert.equal(vagues[0].camp, 'sorcier');
  assert.deepEqual([vagues[0].x, vagues[0].width, vagues[0].height], [0, 390, 190]);
});
test('le carré occupe quatre cases et utilise la couleur du sort', () => {
  const [vague] = animationsSortsZone([event({ forme: 'carre', camp: 'joueur', colonne: 1 }, 'nuage-de-cendres')], positions);
  assert.equal(vague.element, 'braise'); assert.equal(vague.width, 190); assert.equal(vague.height, 190);
});
test('pas de vague sans mesure, pour un événement étranger ou en animation réduite', () => {
  const a = event({ forme: 'rangee', camp: 'sorcier', ligne: 'front' });
  assert.deepEqual(animationsSortsZone([a], []), []);
  assert.deepEqual(animationsSortsZone([a], positions, true), []);
  assert.deepEqual(animationsSortsZone([{ ...a, type: 'attaque-ratee' }], positions), []);
});
