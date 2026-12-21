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

/** La géométrie du duel couché vit dans une seule feuille. Ces tests gardent les
 * relations qui empêchent les blocs de se recouvrir, pas des tailles en dur. */
const paysage = readFileSync(new URL('../src/games/rpg-duel-paysage.css', import.meta.url), 'utf8');
const page = readFileSync(new URL('../src/games/RpgDuelPage.jsx', import.meta.url), 'utf8');
const portrait = readFileSync(new URL('../src/games/rpg-portrait.css', import.meta.url), 'utf8');
const sites = readFileSync(new URL('../src/games/rpg-sites.css', import.meta.url), 'utf8');

/** Corps de la première règle dont le sélecteur se termine par `fin`. */
const regle = (fin) => {
  const debut = paysage.indexOf(`${fin} {`);
  assert.notEqual(debut, -1, `règle absente : ${fin}`);
  return paysage.slice(debut, paysage.indexOf('}', debut));
};

test('la feuille du paysage est chargée après la finition, qui ne place plus rien', () => {
  assert.ok(page.indexOf("'./rpg-duel-paysage.css'") > page.indexOf("'./rpg-duel-mobile-polish.css'"));
  assert.doesNotMatch(css, /rpg-sites-lateraux|--rpg-touch-hand|--rpg-field-card|position: absolute/);
  assert.doesNotMatch(sites, /rpg-battle--touch\s+\.card-table > \.rpg-sites-lateraux/);
  assert.doesNotMatch(paysage, /!important/);
});

test('le duel se joue téléphone couché, sans écran de rotation', () => {
  assert.doesNotMatch(portrait, /Tournez votre téléphone/);
});

test('les bandes et les cartes se déduisent de la hauteur laissée par la main', () => {
  assert.match(paysage, /--pay-bande: calc\(\(var\(--pay-hauteur\) - var\(--pay-tete\) - var\(--pay-mediane\) - var\(--rpg-touch-hand\)\) \/ 2\)/);
  assert.match(paysage, /--pay-carte: min\(\s*calc\(\(var\(--pay-bande\) - var\(--pay-rangs\)\) \/ 2\.5\)/);
  assert.match(regle('> .card-row[data-lignes="true"]'), /--essai-colonne: var\(--pay-carte\)/);
});

test('les réserves de chaque camp occupent la bande de leur camp', () => {
  const basDuJoueur = /top: calc\(var\(--pay-tete\) \+ var\(--pay-bande\) \+ var\(--pay-mediane\)\)/;
  assert.match(regle('> .rpg-sites-lateraux'), /top: var\(--pay-tete\)[\s\S]*height: var\(--pay-bande\)/);
  assert.match(regle('> .rpg-sites-lateraux--joueur'), basDuJoueur);
  assert.match(regle('> .card-row--equipe'), basDuJoueur);
});

test('la main commence après la colonne des identités et finit avant les actions', () => {
  assert.match(regle('> .rpg-hand-dock'), /inset: auto calc\([^;]*--pay-actions[^;]*0\s+calc\([^;]*--pay-identite/);
});
