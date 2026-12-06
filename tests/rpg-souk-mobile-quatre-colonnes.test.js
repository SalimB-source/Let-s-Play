import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const css = readFileSync(new URL('../src/games/rpg-souk.css', import.meta.url), 'utf8');
const page = readFileSync(new URL('../src/games/RpgSouk.jsx', import.meta.url), 'utf8');

test('le Souk mobile présente un grand booster avec navigation et boutons tactiles', () => {
  const mobile = css.slice(css.lastIndexOf("/* Sur téléphone, un grand booster"));
  assert.match(mobile, /max-width:\s*700px/);
  // En paysage, la largeur de l'appareil peut dépasser 700 px : c'est sa
  // hauteur, et non max-device-width, qui permet de reconnaître un téléphone.
  assert.match(mobile, /@media\s*\(max-width:\s*700px\),\s*\(orientation:\s*landscape\)\s*and\s*\(max-height:\s*600px\)\s*and\s*\(pointer:\s*coarse\)/);
  assert.doesNotMatch(mobile, /max-device-width/);
  assert.match(mobile, /grid-template-columns:\s*minmax\(0,\s*1fr\)/);
  assert.match(css, /container-type:\s*inline-size/);
  assert.match(mobile, /rayon:not\(\.is-mobile-active\)\s*\{\s*display:\s*none/);
  assert.match(mobile, /carrousel-btn\s*\{[^}]*width:\s*44px/s);
  assert.match(mobile, /--pw:\s*min\(86cqw,\s*280px\)/);
  assert.match(mobile, /paquet-prix\s*\{[^}]*min-height:\s*48px/s);
  assert.match(mobile, /coffret\s*\{[^}]*min-height:\s*48px/s);
  assert.match(page, /onOuvrir\?\.\(rayon\.id\)/);
  assert.match(page, /onOuvrirCoffret\?\.\(etat\.rayon\.id\)/);
});
