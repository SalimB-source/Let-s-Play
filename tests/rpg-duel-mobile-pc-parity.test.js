/** Vérifie que le duel tactile en paysage reprend les repères visuels PC. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const css = readFileSync(new URL('../src/games/rpg-duel-mobile-polish.css', import.meta.url), 'utf8');

test('le HUD mobile paysage reprend les matériaux visuels du duel PC', () => {
  const paysage = css.match(/@media \(orientation: landscape\) \{([\s\S]*?)\n\}/);
  assert.ok(paysage, 'un bloc de parité paysage existe');
  const bloc = paysage[1];
  assert.match(bloc, /\.rpg-wizard-plate__avatar[\s\S]*border: 1px solid/);
  assert.match(bloc, /\.rpg-wizard-plate \.rpg-gold-counter[\s\S]*linear-gradient/);
  assert.match(bloc, /\.rpg-card-piles \.rpg-card-pile[\s\S]*box-shadow/);
  assert.match(bloc, /\.rpg-turn-rail[\s\S]*linear-gradient/);
  assert.match(bloc, /\.rpg-btn--endturn[\s\S]*#ffe5a6/);
  assert.match(bloc, /\.rpg-hand-dock[\s\S]*drop-shadow/);
});

test('les repères de séparation des deux champs restent visibles en paysage', () => {
  assert.match(css, /\.card-table > \.card-row--ennemi::after[\s\S]*border-top/);
  assert.match(css, /\.card-table > \.card-row--equipe::after[\s\S]*border-top/);
});
