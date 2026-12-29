import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const lire = (chemin) => readFileSync(new URL(chemin, import.meta.url), 'utf8');

test('l’icône Conquête annonce elle aussi le nouveau nom', () => {
  const svg = lire('../public/icons/sablier/conquete.svg');
  const composant = lire('../src/games/RpgConqueteIcon.jsx');
  assert.match(svg, /<title id="titre">Conquête — la tour au sablier<\/title>/,
    'le titre du SVG annonce la Conquête');
  assert.doesNotMatch(svg, /Jeu Solo|JEU SOLO|jeu solo/, 'le SVG ne garde pas l’ancien nom');
  assert.doesNotMatch(composant, /Jeu Solo|JEU SOLO|jeu solo/,
    'le composant de l’icône ne garde pas l’ancien nom');
});
