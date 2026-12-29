import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const lire = (chemin) => readFileSync(new URL(`../src/games/${chemin}`, import.meta.url), 'utf8');

test('le flocon de Neige est blanc, y compris dans le filtre actif', () => {
  const emblemes = lire('rpgEmblemes.jsx');
  const css = lire('rpg-deckbox.css');

  assert.match(emblemes, /neige:\s*\([\s\S]*?<g fill="none" stroke="currentColor"/, 'le flocon SVG prend sa couleur dans le style');
  assert.match(css, /\.rpg-emblem--neige\s*\{\s*color:\s*#fff\s*;/, 'le flocon est blanc');
  assert.match(css, /\.rpg-deck-filter__chip\.is-active \.rpg-emblem--neige\s*\{\s*color:\s*#fff\s*;/, 'le filtre actif ne le recolore pas');
});
