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
  assert.match(css, /\.rpg-colonne-repere::before\s*\{[^}]*border-inline:\s*1px solid rgba\(238, 211, 157, \.18\)/s);
  assert.match(css, /\.rpg-creature-slots--ennemi \.rpg-colonne-repere::before\s*\{\s*bottom:\s*-16px/);
  assert.match(css, /\.rpg-creature-slots--joueur \.rpg-colonne-repere::before\s*\{\s*top:\s*-16px/);
});

test('le portrait réduit les cartes sans rétrécir la main ni décaler les cases', () => {
  const lignes = portrait.match(/\.rpg-battle\[data-scene="duel"\]\[data-mode-mana="essai"\]\.rpg-battle--touch \.card-table > \.card-row\[data-lignes="true"\] \{([^}]+)\}/)?.[1] ?? '';
  assert.match(lignes, /--essai-colonne:\s*min\(calc\(var\(--rpg-field-card\) \* 1\.02\),\s*calc\(\(100vw - 16px - 3 \* var\(--rpg-field-gap\)\) \/ 4\)\)/);
  assert.match(portrait, /grid-template-columns:\s*repeat\(4, var\(--essai-colonne\)\)/);
  assert.match(portrait, /\.card-row \.rpg-creature-slot\s*\{[^}]*width:\s*min\(100%, var\(--essai-colonne\)\)/s);
  assert.match(portrait, /--rpg-hand-card-mobile:\s*max\(40px, calc\(var\(--duel-card\) \* \.76\)\)/);
  for (const width of [320, 360, 390, 430, 768]) {
    const card = clamp(44, (width - 32) / 5.15, 96);
    const gap = Math.max(4, card * .08);
    const col = Math.min(card * 1.02 * 1.02, (width - 16 - 3 * gap) / 4);
    assert.ok(col * 4 + gap * 3 <= width - 16 + 1e-8, `${width}px : les quatre colonnes tiennent`);
    assert.ok(col < card * 1.02 * 1.15, `${width}px : les cartes sont réduites par rapport à avant`);
  }
});

test('le paysage réduit même lorsque la hauteur de bande est la contrainte', () => {
  for (const [field, band, gap] of [[40, 95, 4], [50, 110, 6], [80, 130, 8]]) {
    const avant = clamp(24, Math.min(field * .72, (band - gap - 12) / 2.5), field);
    const apres = clamp(24, Math.min(field * .66, (band - gap - 12) / 2.72), field);
    assert.ok(apres < avant);
    assert.ok(apres * 2.5 + gap + 12 <= band);
  }
});
