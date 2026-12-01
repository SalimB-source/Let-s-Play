import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ajusterDestinationVol } from '../src/games/rpgVolCarte.js';

test('la carte volante garde ses proportions et se centre sur chaque destination', () => {
  const source = { left: 10, top: 500, width: 80, height: 100 };
  for (const destination of [
    { left: 100, top: 80, width: 120, height: 150 }, // portrait
    { left: 100, top: 80, width: 260, height: 140 }, // deux cases
    { left: 100, top: 80, width: 420, height: 140 }, // trois cases
    { left: 100, top: 80, width: 50, height: 45 }, // petit terrain
  ]) {
    const vol = ajusterDestinationVol(source, destination);
    const largeur = source.width * vol.echelle, hauteur = source.height * vol.echelle;
    assert.ok(largeur <= destination.width + 0.001 && hauteur <= destination.height + 0.001);
    assert.ok(Math.abs(largeur / hauteur - source.width / source.height) < 0.0001);
    assert.ok(Math.abs(vol.left + largeur / 2 - (destination.left + destination.width / 2)) < 0.0001);
    assert.ok(Math.abs(vol.top + hauteur / 2 - (destination.top + destination.height / 2)) < 0.0001);
  }
});

test('toutes les étapes du vol utilisent une échelle uniforme', () => {
  const css = readFileSync(new URL('../src/games/rpg-battle.css', import.meta.url), 'utf8');
  const jsx = readFileSync(new URL('../src/games/RpgDuelPage.jsx', import.meta.url), 'utf8');
  const keyframes = css.match(/@keyframes rpg-card-flight-to-table\s*\{([\s\S]*?)\n\}/)?.[1];
  assert.ok(keyframes);
  assert.match(keyframes, /scale\(var\(--rpg-flight-scale\)\)/);
  assert.doesNotMatch(keyframes, /rpg-flight-scale-[xy]/);
  assert.match(jsx, /ajusterDestinationVol\(carteEnVol\.from, carteEnVol\.to\)/);
  assert.doesNotMatch(jsx, /rpg-flight-scale-[xy]/);
});
