import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const read = (path) => readFile(new URL(path, import.meta.url), 'utf8');
test('les modes en ligne sont grisés uniquement lorsqu’ils sont verrouillés', async () => {
  const [rpg, rpgCss, mirage, mirageCss] = await Promise.all([
    read('../src/games/RpgAccueilVeillee.jsx'), read('../src/games/rpg-accueil-veillee.css'),
    read('../src/games/MirageRushPage.jsx'), read('../src/games/mirage-rush.css'),
  ]);
  assert.match(rpg, /enLigne \? '' : ' is-locked'/);
  assert.match(mirage, /const locked = isOnline && !onlineEnabled/);
  assert.match(mirage, /disabled=\{locked\}/);
  assert.match(rpgCss, /\.rpg-accueil__mode\.is-locked\s*\{[^}]*grayscale\(1\)/);
  assert.match(mirageCss, /\.mirage-mode-action\.is-locked\s*\{[^}]*background:\s*linear-gradient\(125deg, #393939, #242424\)/);
  assert.match(mirageCss, /\.mirage-mode-action\.is-locked:hover \.mirage-mode-cta/);
});
