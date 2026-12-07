import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const css = readFileSync(new URL('../src/games/rpg-annuler-attaque-mobile.css', import.meta.url), 'utf8');

test('une rangée distincte sépare la deuxième ligne alliée de la main dans les deux orientations', () => {
  assert.match(css, /"mana allies controls"\s*"\. cancel-attack \."\s*"hand hand hand"/);
  assert.match(css, /"equipe" "cancel-attack" "main"/);
  assert.match(css, /grid-template-rows:[^;]*44px var\(--rpg-touch-hand\)/);
  assert.match(css, /--rpg-board-band:[^;]*- 44px\) \/ 2\)/);
  assert.match(css, /100svh/, 'budget stable quand les barres du navigateur changent');
});

test('le X est rouge et conserve une cible tactile de 44 pixels et un focus visible', () => {
  assert.match(css, /width: 44px;\s*height: 44px;\s*min-height: 44px;/);
  assert.match(css, /color: #ff6464;/);
  assert.match(css, /stroke: currentColor;/);
  assert.match(css, /:focus-visible\s*\{[^}]*outline: 2px solid/);
});
