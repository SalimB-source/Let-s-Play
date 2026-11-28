import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const lire = (file) => readFileSync(new URL(`../src/games/${file}`, import.meta.url), 'utf8');
const css = lire('rpg-mobile-immersif.css');

test('les deux plateaux chargent la présentation tactile immersive', () => {
  for (const fichier of ['RpgDuelPage.jsx', 'RpgMobaBoard.jsx']) assert.match(lire(fichier), /import '\.\/rpg-mobile-immersif\.css'/);
  assert.match(css, /@media \(max-width: 700px\), \(hover: none\) and \(pointer: coarse\) and \(max-height: 500px\)/);
  assert.match(css, /\.card-table > \.rpg-bordure,[\s\S]*?\.moba > \.rpg-bordure\s*\{\s*display: none/);
  assert.doesNotMatch(css, /\.rpg-card[^\s,{]*\s*\{[^}]*display:\s*none/);
});

test('les emplacements Conquête neutres restent présents et les choix restent visibles', () => {
  assert.match(css, /\.moba__slot\.is-empty:disabled\s*\{[^}]*background:\s*transparent/);
  assert.match(css, /\.moba__slot\.is-empty:disabled \.moba__empty-label\s*\{\s*visibility:\s*hidden/);
  assert.doesNotMatch(css, /\.moba__slot\.is-empty:not\(:disabled\)/);
  assert.match(lire('rpg-moba.css'), /\.moba__slot\.is-empty:not\(:disabled\)\s*\{[^}]*background:/);
  assert.match(lire('rpg-moba.css'), /\.is-touch-drop-target > \.moba__slot[^}]*outline:/);
});

test('en portrait les deux camps et leurs réserves sont séparés, avec les marges système', () => {
  assert.match(css, /\.moba__player--sorcier\s*\{\s*top:\s*0/);
  assert.match(css, /\.moba__player--joueur\s*\{[^}]*bottom:\s*0/);
  assert.match(css, /\.moba__piles--sorcier\s*\{\s*top:\s*10%/);
  assert.match(css, /\.moba__piles--joueur\s*\{[^}]*bottom:\s*26%/);
  for (const edge of ['top', 'right', 'bottom', 'left']) assert.match(css, new RegExp(`env\\(safe-area-inset-${edge}`));
  assert.match(css, /max-height: 650px[\s\S]*?\.moba__field-scroll\s*\{\s*bottom:\s*35%/);
});

test('le relief mobile concerne les commandes, sans révéler les cases ni animer la table', () => {
  const relief = css.split('/* Relief des commandes')[1];
  assert.ok(relief);
  assert.match(relief, /\.rpg-turn-rail, \.rpg-bottombar\) \.rpg-btn/);
  assert.match(relief, /\.moba__controls button/);
  assert.match(relief, /box-shadow:\s*inset 0 1px 0/);
  assert.match(relief, /:not\(:disabled\):active/);
  assert.match(relief, /:disabled\s*\{/);
  assert.doesNotMatch(relief, /\.moba__slot|\.rpg-creature-slot|animation:|transform:|pointer-events:|min-height:|padding:/);
});
