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

test('les bandes et les cartes se partagent toute la hauteur, la main n’en prend pas', () => {
  assert.match(paysage, /--pay-bande: calc\(\(var\(--pay-hauteur\) - var\(--pay-tete\) - var\(--pay-mediane\) - var\(--pay-pied\)\) \/ 2\)/);
  assert.match(paysage, /--rpg-touch-hand: 0px;/);
  assert.match(paysage, /--pay-carte: calc\(\.93 \* min\(\s*calc\(\(var\(--pay-bande\) - var\(--pay-rangs\)\) \/ 2\.5\)/);
  assert.match(regle('> .card-row[data-lignes="true"]'), /--essai-colonne: var\(--pay-carte\)/);
});

test('les réserves de chaque camp occupent la bande de leur camp', () => {
  const basDuJoueur = /top: calc\(var\(--pay-tete\) \+ var\(--pay-bande\) \+ var\(--pay-mediane\)\)/;
  assert.match(regle('> .rpg-sites-lateraux'), /top: var\(--pay-tete\)[\s\S]*height: var\(--pay-bande\)/);
  assert.match(regle('> .rpg-sites-lateraux--joueur'), basDuJoueur);
  assert.match(regle('> .card-row--equipe'), basDuJoueur);
});

test('un rail de vie par joueur borde le champ à gauche, sur la bande de son camp', () => {
  assert.match(regle('> .rpg-wizard-plate'), /top: var\(--pay-tete\);\s*right: auto;\s*bottom: auto;\s*left: var\(--pay-rail-gauche\)/);
  assert.match(regle('> .rpg-wizard-plate'), /width: var\(--pay-rail\);[\s\S]*height: var\(--pay-bande\)/);
  assert.match(regle('> .rpg-wizard-plate--joueur'), /top: auto;\s*bottom: var\(--pay-pied\)/);
  // Le cimetière et le deck restent dans la colonne de la main.
  assert.match(regle('> .rpg-wizard-plate > .rpg-zones-mobile'), /left: var\(--pay-colonne\)/);
  assert.match(paysage, /--pay-tete: calc\(var\(--pay-marge-haut\) \+ 3px\)/);
  assert.match(paysage, /--pay-pied: calc\(var\(--pay-marge-bas\) \+ 3px\)/);
});

test('le champ est centré sur l’écran, les infos des deux camps se font face au milieu', () => {
  assert.match(paysage, /--pay-bandeau-gauche: calc\(\(100vw - var\(--pay-champ\)\) \/ 2\)/);
  assert.match(regle('> .card-row'), /left: var\(--pay-bandeau-gauche\);\s*right: var\(--pay-bandeau-gauche\)/);
  assert.match(regle('> .rpg-wizard-plate > .rpg-zones-mobile'), /top: calc\(var\(--pay-face\) - var\(--pay-tete\)\)/);
  assert.match(regle('> .rpg-wizard-plate--joueur > .rpg-zones-mobile'), /bottom: calc\(var\(--pay-face\) - var\(--pay-pied\)\)/);
});

test('la main tient en bas à gauche, trois cartes par rangée', () => {
  assert.match(regle('> .rpg-hand-dock'), /inset: calc\(var\(--pay-hauteur\) - var\(--pay-face\) \+ 4px\) auto var\(--pay-bas\) var\(--pay-gauche\)/);
  assert.match(regle('> .rpg-hand-dock'), /width: var\(--pay-identite\)/);
  assert.match(paysage, /--pay-main-colonnes: 3;/);
  assert.match(paysage, /:nth-child\(7 of \.rpg-hand__card, \.rpg-hand__pile\)\) \{ --pay-main-colonnes: 4; \}/);
  // À gauche du champ, la carte se glisse de côté.
  assert.match(paysage, /--main-glisser-libre: 1;/);
  assert.match(page, /getPropertyValue\('--main-glisser-libre'\)/);
});

test('les cartes gardent la même taille, plateau vide ou plein', () => {
  assert.match(paysage, /--essai-colonne: var\(--pay-carte\);/);
  assert.doesNotMatch(paysage, /data-seule|--pay-posee|data-ligne="fond"/);
});

test('« Fin du tour » s’allume quand il ne reste ni carte, ni attaque, ni effet', () => {
  const calcul = page.slice(page.indexOf('const tourEpuise ='), page.indexOf('const raisonIndisponible'));
  assert.match(calcul, /attaqueTousDisponible && !attaqueJouee/);
  assert.match(calcul, /rpgPeutActiverCapacite[\s\S]*rpgPeutActiverArme/);
  assert.match(calcul, /main\.some\(\(carteId\) => carteJouable/);
  assert.match(page, /data-tour-epuise=\{tourEpuise \? 'true' : undefined\}/);
  assert.match(paysage, /\.rpg-btn--endturn:not\(\[data-tour-epuise\]\)/);
});

test('les cartes de la main portent les mêmes valeurs que les cartes posées', () => {
  assert.match(paysage, /:is\(\.card-row \.rpg-card--img \.rpg-card__foot, \.rpg-hand \.rpg-hand__card--img \.rpg-hand__stats\) \{/);
  // Quand les cartes se recouvrent, la défense reste dans la partie visible.
  assert.match(paysage, /--pay-vue: min\(var\(--rpg-main-largeur\), var\(--pay-pas\)\)/);
  assert.match(paysage, /right: calc\(102cqw - var\(--pay-vue\)\)/);
});

test('la réserve visée s’éclaire et la phase se lit en un mot', () => {
  assert.match(page, /data-visee=\{!entite && familleVisee === famille \? 'true' : undefined\}/);
  assert.match(paysage, /\.rpg-sites-lateraux__slot\[data-visee\]/);
  for (const mot of ['Préparation', 'Attaque', 'Défense']) assert.ok(page.includes(`mot: '${mot}'`));
  assert.match(paysage, /\.rpg-phase-step\.is-active::after \{\s*content: attr\(data-mot\)/);
});

test('le menu d’une créature s’ouvre sous sa carte, sans couvrir l’adversaire', () => {
  assert.match(paysage, /--menu-sous-carte: 1/);
  assert.match(page, /sousCarte \? r\.bottom \+ 3 : auDessus/);
});

test('l’Ascension et le journal restent masqués en paysage', () => {
  assert.match(paysage, /\.rpg-ascension-zone, \.rpg-ascension-placement\),[^{]*\.rpg-console-log \{\s*display: none;/);
});

test('la vie est une barre debout, portrait sur la rangée de mêlée ; l’or suit les piles', () => {
  const vie = readFileSync(new URL('../src/games/rpg-vie-dark-fantasy.css', import.meta.url), 'utf8');
  // Le centre du portrait est celui de la rangée de mêlée : une demi-carte 4:5.
  assert.match(regle('> .rpg-wizard-plate'), /--vie-milieu: calc\(var\(--pay-carte\) \* \.625\)/);
  // La barre pivote, le chiffre reste droit, dans les deux camps.
  assert.match(vie, /__rond\[class\] \{[^}]*rotate: -90deg/);
  assert.match(vie, /--joueur\[class\] \.rpg-jauge-vie__rond\[class\] \{ rotate: 90deg; \}/);
  assert.match(vie, /\.rpg-jauge-vie__chiffre \{\s*rotate: 90deg/);
  assert.match(vie, /--joueur\[class\] \.rpg-jauge-vie__chiffre \{ rotate: -90deg; \}/);
  // Le sang commence après la plaque du chiffre, et la traînée le suit en retard.
  assert.match(vie, /__nappe \{\s*inset: [^;]*var\(--vie-pied\);/);
  assert.match(vie, /__trainee \{[^}]*width: calc\(var\(--rpg-jauge-part, 1\) \* 100%\)[^}]*transition: width 620ms [^;]* 480ms;/);
  assert.match(regle('> .rpg-wizard-plate > .rpg-gold-counter'), /var\(--pay-colonne\) \+ var\(--pay-piles-largeur\)/);
  // La colonne de la main laisse au médaillon la place qui le sépare du champ.
  assert.match(paysage, /var\(--pay-rail-gauche\) - var\(--pay-bord\) - 4px/);
});

test('une structure ou un site remplit sa case, à la taille des créatures', () => {
  assert.match(paysage, /\.rpg-sites-lateraux__slot > :is\(\.rpg-sites-lateraux__empty, \.rpg-card--site\) \{[^}]*max-width: none/);
  // Un :has() dans un :has() annule toute la règle, sans erreur visible.
  assert.doesNotMatch(paysage, /:has\((?:[^()]|\((?!has))*:has\(/);
});

test('le PC reprend la disposition du paysage, sans toucher au tactile', () => {
  const pc = readFileSync(new URL('../src/games/rpg-duel-disposition-pc.css', import.meta.url), 'utf8');
  const page = readFileSync(new URL('../src/games/RpgDuelPage.jsx', import.meta.url), 'utf8');
  assert.ok(page.indexOf("./rpg-duel-disposition-pc.css") > page.indexOf("./rpg-duel-paysage.css"));
  const regles = pc.replace(/\/\*[\s\S]*?\*\//g, '');
  assert.match(regles, /^\s*@media \(min-width: 1101px\) and \(hover: hover\) and \(pointer: fine\) \{/);
  assert.equal(regles.match(/@media/g).length, 1, 'tout vit sous la requête du bureau');
  for (const [, selecteur] of regles.matchAll(/(\.rpg-battle[^{},]*?)\s+\./g)) assert.match(selecteur, /:not\(\.rpg-battle--touch\)/);
  assert.match(regles, /--pay-main-colonnes: 3;/);
  assert.match(regles, /--essai-colonne: var\(--pay-carte\);/);
  assert.equal(regles.match(/var\(--pay-face\)/g).length >= 5, true, 'les deux rangées d’infos se font face autour du milieu');
  assert.doesNotMatch(regles, /data-seule|--pay-posee|data-ligne="fond"/, 'une seule taille de carte, plateau vide ou plein');
  for (const depart of [...regles.matchAll(/:has\(/g)].map(({ index }) => index + 5)) {
    let fin = depart;
    for (let ouvertes = 1; ouvertes; fin += 1) ouvertes += regles[fin] === '(' ? 1 : regles[fin] === ')' ? -1 : 0;
    assert.ok(!regles.slice(depart, fin).includes(':has('), 'un :has imbriqué annule la règle en silence');
  }
  assert.doesNotMatch(regles, /ascension/i, 'l’Ascension reste masquée par la feuille premium');
});
