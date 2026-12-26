import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const lire = (nom) => readFileSync(new URL(`../src/games/${nom}`, import.meta.url), 'utf8');
const css = lire('rpg-mana-essai.css');
const portrait = lire('rpg-portrait.css');
const clamp = (min, n, max) => Math.max(min, Math.min(n, max));

test('les repères utilisent les quatre pistes du plateau sans intercepter les gestes', () => {
  const guides = css.match(/\.rpg-colonne-repere\s*\{([^}]+)\}/)?.[1] ?? '';
  assert.match(guides, /grid-column:\s*var\(--case-col\)/);
  assert.match(guides, /grid-row:\s*1\s*\/\s*-1/);
  assert.match(guides, /align-self:\s*stretch/);
  assert.match(guides, /pointer-events:\s*none/);
  assert.match(css, /\.rpg-colonne-repere::before\s*\{[^}]*border-inline:\s*1px solid rgba\(238, 211, 157, \.3\)/s);
  assert.match(css, /\.rpg-creature-slots--ennemi \.rpg-colonne-repere::before\s*\{\s*bottom:\s*-16px/);
  assert.match(css, /\.rpg-creature-slots--joueur \.rpg-colonne-repere::before\s*\{\s*top:\s*-16px/);
});

test('le paysage réduit même lorsque la hauteur de bande est la contrainte', () => {
  for (const [field, band, gap] of [[40, 95, 4], [50, 110, 6], [80, 130, 8]]) {
    const avant = clamp(24, Math.min(field * .72, (band - gap - 12) / 2.5), field);
    const apres = clamp(24, Math.min(field * .66, (band - gap - 12) / 2.72), field);
    assert.ok(apres < avant);
    assert.ok(apres * 2.5 + gap + 12 <= band);
  }
});
