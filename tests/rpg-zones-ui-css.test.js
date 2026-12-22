/**
 * La zone d'un sort, côté **styles et source** — le contrat que jsdom ne voit
 * pas.
 *
 * Les cases du champ ne sont pas des éléments ordinaires : le calque des cases
 * (`.rpg-creature-slots`) éteint les pointeurs (`pointer-events: none`) et se
 * tient **sous** les cartes (`z-index: 0` contre `1`). Une case interactive
 * doit donc, à la fois, rendre les pointeurs à elle-même et passer devant les
 * cartes. La grille n’apparaît désormais que pendant la désignation d’une
 * zone : elle doit alors redevenir cliquable, sinon l’ancre ne se pose pas et
 * les sorts de zone sont illançables. Ces tests tiennent la leçon.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const css = readFileSync(new URL('../src/games/rpg-mana-essai.css', import.meta.url), 'utf8');
const page = readFileSync(new URL('../src/games/RpgDuelPage.jsx', import.meta.url), 'utf8');

/** Les déclarations d'un sélecteur exact, ou `null`. */
function regle(selecteur) {
  const echappe = selecteur.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const trouve = new RegExp(`(?:^|\\n)${echappe}\\s*\\{([^}]*)\\}`, 'u').exec(css);
  return trouve ? trouve[1] : null;
}

test('le calque des cases éteint bien les pointeurs et passe sous les cartes', () => {
  const slots = regle('.rpg-creature-slots');
  assert.ok(slots, 'le calque des cases existe');
  assert.match(slots, /pointer-events:\s*none/u);
  assert.match(slots, /z-index:\s*0/u);
  // C'est ce couple qui oblige chaque case interactive à se reprendre : les
  // cartes de la rangée montent à `z-index: 1`, au-dessus du calque.
  assert.match(css, /\.rpg-card-stack__toggle \{ position: relative; z-index: 1; \}/u,
    'les cartes passent devant le calque des cases');
});

test('une case de zone réactive les pointeurs — sinon le clic ne l’atteint jamais', () => {
  const caseZone = regle('.rpg-creature-slot--zone-sort');
  assert.ok(caseZone, 'la case de zone a ses styles');
  assert.match(caseZone, /pointer-events:\s*auto/u, 'sans pointer-events, la case est inerte');
  assert.match(caseZone, /cursor:\s*pointer/u);
  assert.match(caseZone, /position:\s*relative/u);
  // La pose automatique ne crée plus de boutons de choix de case.
});

test('en désignation, le calque des cases passe devant les cartes', () => {
  const calque = regle('.card-table.is-choix-zone .rpg-creature-slots');
  assert.ok(calque, 'la table porte un état de désignation de zone');
  assert.match(calque, /pointer-events:\s*auto/u);
  const zIndex = Number(/z-index:\s*(\d+)/u.exec(calque)?.[1]);
  assert.ok(zIndex >= 2, `le calque doit passer devant les cartes (z-index ${zIndex})`);
});

test('la page ouvre l’état de zone et câble les cases', () => {
  assert.match(page, /is-choix-zone/u, 'la table signale la désignation de zone');
  assert.match(page, /zoneSortEnCours \? ' is-choix-zone' : ''/u);
  assert.match(page, /onChoisirZone=\{campZoneSortPermis\('sorcier'\)/u);
  assert.match(page, /onChoisirZone=\{campZoneSortPermis\('joueur'\)/u, 'seul le camp visable s’allume');
  assert.match(page, /zoneSort=\{campZoneSortPermis\('sorcier'\) \? \{ cases: casesZoneSort\(/u);
  // Le bandeau de validation et le renoncement sont cliquables eux aussi.
  assert.match(page, /rpg-zone-sort__valider/u);
  assert.match(page, /rpg-zone-sort__annuler/u);
});


test('la confirmation de zone est ancrée au-dessus de la main, pas au centre de l’écran', () => {
  const bandeau = regle('.rpg-hand-dock > .rpg-zone-sort');
  assert.ok(bandeau);
  assert.match(bandeau, /position:\s*absolute/u);
  assert.match(bandeau, /bottom:\s*calc\(100% \+ 8px\)/u);
  assert.match(bandeau, /top:\s*auto/u);
  assert.match(bandeau, /transform:\s*translateX\(-50%\)/u);
  assert.match(bandeau, /pointer-events:\s*auto/u, 'les boutons restent cliquables dans le dock');
  assert.match(bandeau, /flex-wrap:\s*wrap/u, 'les commandes passent à la ligne sur mobile');
  assert.match(bandeau, /max-width:\s*min\(calc\(100% - 12px\), 620px\)/u);
  assert.match(css, /\.rpg-hand-dock:has\(> \.rpg-zone-sort\) \{ overflow: visible; \}/u);
});
