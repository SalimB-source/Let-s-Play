import test from 'node:test';
import assert from 'node:assert/strict';
import { estPaysageTactile } from '../src/games/rpgOrientationPortrait.js';

function appareil({ tactile = true, type, angle, viewportPaysage = false } = {}) {
  return {
    matchMedia: query => ({ matches: query === '(pointer: coarse)' ? tactile : viewportPaysage }),
    screen: { orientation: { type } },
    orientation: angle,
  };
}

test('seul le paysage tactile est bloqué, quelle que soit sa direction', () => {
  for (const type of ['landscape-primary', 'landscape-secondary']) assert.equal(estPaysageTactile(appareil({ type })), true);
  for (const type of ['portrait-primary', 'portrait-secondary']) assert.equal(estPaysageTactile(appareil({ type })), false);
  assert.equal(estPaysageTactile(appareil({ type: 'landscape-primary', tactile: false })), false);
  assert.equal(estPaysageTactile(null), false);
});

test('le clavier virtuel ne transforme pas le portrait en paysage', () => {
  assert.equal(estPaysageTactile(appareil({ type: 'portrait-primary', viewportPaysage: true })), false);
  assert.equal(estPaysageTactile(appareil({ type: 'landscape-primary', viewportPaysage: false })), true);
});

test('anciens navigateurs : angle de l’appareil puis viewport en dernier recours', () => {
  assert.equal(estPaysageTactile(appareil({ angle: 90 })), true);
  assert.equal(estPaysageTactile(appareil({ angle: -90 })), true);
  assert.equal(estPaysageTactile(appareil({ angle: 0, viewportPaysage: true })), false);
  assert.equal(estPaysageTactile(appareil({ viewportPaysage: true })), true);
  assert.equal(estPaysageTactile(appareil()), false);
});
