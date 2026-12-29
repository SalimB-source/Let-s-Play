import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';

const lire = (chemin) => readFileSync(new URL(chemin, import.meta.url), 'utf8');
const css = lire('../src/games/rpg-navigation-relief.css');
const page = lire('../src/games/RpgDuelPage.jsx');

test('l’habillage de la barre passe après le thème du menu', () => {
  const theme = page.indexOf("import './rpg-interface-moderne.css'");
  const relief = page.indexOf("import './rpg-navigation-relief.css'");
  assert.ok(theme > 0 && relief > theme);
});

test('les images de la barre existent', () => {
  const images = [...css.matchAll(/url\('(\.\/[^']+)'\)/g)].map(([, chemin]) => chemin);
  assert.equal(images.length, 2);
  for (const image of images) {
    assert.ok(existsSync(new URL(`../src/games/${image}`, import.meta.url)), image);
  }
});

test('seuls transform et opacity sont animés', () => {
  const animations = [...css.matchAll(/@keyframes [\w-]+ \{((?:[^{}]*\{[^{}]*\})+)\s*\}/g)];
  assert.equal(animations.length, 2);
  for (const [, etapes] of animations) {
    for (const [, propriete] of etapes.matchAll(/([a-z-]+)\s*:/g)) {
      assert.ok(['transform', 'opacity'].includes(propriete), propriete);
    }
  }
});

test('téléphone debout : « Jouer » reste visible pendant le défilement de la barre', () => {
  const mobile = css.slice(css.indexOf('@media (max-width: 600px)'));
  assert.match(mobile, /rpg-mode-menu__jouer\s*\{[^}]*position:\s*sticky;\s*right:\s*0;/s);
  assert.match(mobile, /scroll-padding-right:\s*100px/);
});
