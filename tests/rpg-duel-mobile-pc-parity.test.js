/** Vérifie que le duel tactile en paysage reprend les repères visuels PC. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const css = readFileSync(new URL('../src/games/rpg-duel-mobile-polish.css', import.meta.url), 'utf8');

test('le HUD mobile paysage reprend les matériaux visuels du duel PC', () => {
  assert.match(css, /@media \(orientation: landscape\)[\s\S]*?\.rpg-wizard-plate__avatar[\s\S]*?border: 1px solid/);
  assert.match(css, /\.rpg-wizard-plate \.rpg-gold-counter[\s\S]*?linear-gradient/);
  assert.match(css, /\.rpg-card-piles \.rpg-card-pile[\s\S]*?box-shadow/);
  assert.match(css, /\.rpg-turn-rail[\s\S]*?linear-gradient/);
  assert.match(css, /\.rpg-btn--endturn[\s\S]*?#ffe5a6/);
  assert.match(css, /\.rpg-hand-dock[\s\S]*?drop-shadow/);
});

test('les repères de séparation des deux champs restent visibles en paysage', () => {
  assert.match(css, /\.card-table > \.card-row--ennemi::after[\s\S]*?border-top/);
  assert.match(css, /\.card-table > \.card-row--equipe::after[\s\S]*?border-top/);
});

test('les réserves latérales en paysage sont compactes et séparées', () => {
  const zones = readFileSync(new URL('../src/games/rpg-zones-mobile.css', import.meta.url), 'utf8');
  assert.match(zones, /width: 48px;[\s\S]*?height: 36px;/);
  assert.match(zones, /\.rpg-ascension-placement--sorcier[\s\S]*?top: calc\(50% - 48px\)/);
  assert.match(zones, /\.rpg-ascension-placement--joueur[\s\S]*?top: calc\(50% \+ 12px\)/);
});

test('le HUD tactile paysage montre la main, les commandes et masque le journal et Ascension', () => {
  const bloc = css.slice(css.indexOf('/* HUD du duel paysage tactile'));
  assert.match(bloc, /\.card-table > \.rpg-combat-feed,\s*\.rpg-battle[^\n]+\.rpg-ascension-zone,[\s\S]*?display: none !important/);
  assert.match(bloc, /\.card-table > \.rpg-wizard-plate--ennemi[\s\S]*?top: max\(56px/);
  assert.match(bloc, /\.card-table > \.rpg-hidden-hand[\s\S]*?left: 50%/);
  assert.match(bloc, /\.card-table > \.rpg-hand-dock[\s\S]*?height: var\(--rpg-touch-hand\)/);
  assert.match(bloc, /\.card-table > \.rpg-turn-rail[\s\S]*?right: max\(8px/);
  assert.match(bloc, /\.card-table > \.rpg-bottombar[\s\S]*?display: flex !important/);
});
