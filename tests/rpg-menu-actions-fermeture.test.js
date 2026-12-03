import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { JSDOM } from 'jsdom';
import { createServer } from 'vite';

import { menuActionsOuvrable } from '../src/games/rpgMenuActionsCreature.js';

const SOURCE = readFileSync(new URL('../src/games/RpgDuelPage.jsx', import.meta.url), 'utf8');
const CSS = readFileSync(new URL('../src/games/rpg-battle.css', import.meta.url), 'utf8');

/** Le tour du joueur, rien d'autre en cours : le menu s'ouvre. */
const tourLibre = {
  monTour: true, phase: false, cibleAttaqueEnCours: null, combatEntrant: null,
  reponseActive: false, activationEnCours: null, menuOuvert: false, menuConsomme: false,
};

test('le menu d’actions s’ouvre sur le tour du joueur, et seulement là', () => {
  assert.equal(menuActionsOuvrable(tourLibre), true, 'un clic à vide ouvre le menu');
  for (const [cas, valeur] of [
    ['hors du tour du joueur', { monTour: false }],
    ['pendant la phase d’attaque', { phase: true }],
    ['pendant le choix d’une cible d’attaque', { cibleAttaqueEnCours: 'salem-1' }],
    ['pendant un combat entrant', { combatEntrant: { attaquants: ['salem-1'] } }],
    ['pendant une réponse', { reponseActive: true }],
    ['pendant une activation en cours', { activationEnCours: 'salem-1' }],
  ]) {
    assert.equal(menuActionsOuvrable({ ...tourLibre, ...valeur }), false, `refusé ${cas}`);
  }
  // Un menu déjà ouvert se referme au clic suivant : ce n'est pas une ouverture.
  assert.equal(menuActionsOuvrable({ ...tourLibre, menuOuvert: true }), false,
    'recliquer sur la même créature referme, sans rouvrir');
});

test('une action choisie consomme le menu : il ne se rouvre pas avant le prochain tour', () => {
  assert.equal(menuActionsOuvrable({ ...tourLibre, menuConsomme: true }), false,
    'la créature qui vient d’agir ne rouvre pas ses commandes');
  // Les cinq commandes du menu consomment : le clic suivant retombe sur le jeu.
  for (const gestionnaire of ['envoyerCreatureCimetiere', 'defendreCreature', 'preparerContre']) {
    const bloc = SOURCE.slice(SOURCE.indexOf(`const ${gestionnaire} = (entite) => {`));
    assert.match(bloc.slice(0, 900), /consommerMenuActions\(entite\.id\)/,
      `${gestionnaire} consomme le menu d'actions`);
  }
  assert.equal(SOURCE.match(/consommerMenuActions\(entite\.id\); activerCapacite\(entite\);/g)?.length, 2,
    'les deux plateaux consomment le menu avant d’activer la capacité');
  assert.match(SOURCE, /menuConsomme: menusActionsConsommes\.has\(entite\.id\)/,
    'le clic sur la créature tient compte du menu consommé');
  assert.match(SOURCE, /\[duel\?\.tour, duel\?\.numeroTour\]/,
    'les menus consommés se vident au changement de tour');
});

test('la fermeture du menu est animée, puis le menu disparaît', async () => {
  const dom = new JSDOM('<!doctype html><div id="root"></div>', { url: 'http://localhost/', pretendToBeVisual: true });
  const keys = ['window', 'document', 'navigator', 'HTMLElement', 'Element', 'Node', 'IS_REACT_ACT_ENVIRONMENT'];
  const previous = Object.fromEntries(keys.map((key) => [key, Object.getOwnPropertyDescriptor(globalThis, key)]));
  Object.assign(globalThis, {
    window: dom.window, document: dom.window.document, HTMLElement: dom.window.HTMLElement,
    Element: dom.window.Element, Node: dom.window.Node, IS_REACT_ACT_ENVIRONMENT: true,
  });
  Object.defineProperty(globalThis, 'navigator', { value: dom.window.navigator, configurable: true });
  dom.window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
  const rect = (left, top, width, height) => ({ left, top, width, height, right: left + width, bottom: top + height });
  dom.window.HTMLElement.prototype.getBoundingClientRect = function getRect() {
    if (this.classList.contains('rpg-battle') || this.classList.contains('card-table')) return rect(0, 0, 320, 240);
    if (this.classList.contains('rpg-card')) return rect(40, 40, 60, 80);
    return rect(0, 0, 0, 0);
  };
  Object.defineProperty(dom.window.HTMLElement.prototype, 'offsetWidth', { configurable: true, get() { return this.classList.contains('rpg-card__effet-menu') ? 128 : 0; } });
  Object.defineProperty(dom.window.HTMLElement.prototype, 'offsetHeight', { configurable: true, get() { return this.classList.contains('rpg-card__effet-menu') ? 58 : 0; } });

  const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error' });
  let root;
  try {
    const { DUREE_FERMETURE_MENU_ACTIONS, TableCard } = await vite.ssrLoadModule('/src/games/RpgDuelPage.jsx');
    assert.ok(DUREE_FERMETURE_MENU_ACTIONS > 0 && DUREE_FERMETURE_MENU_ACTIONS <= 300,
      'la fermeture est assez courte pour ne pas gêner, assez longue pour se voir');
    // La même durée pilote l'animation CSS : sinon le menu saute avant la fin.
    const animation = CSS.match(/\.rpg-card__effet-menu\[data-sortie\]\s*\{[^}]*animation:\s*rpgEffetMenuSortie\s+([0-9.]+)s/);
    assert.ok(animation, 'rpg-battle.css anime la sortie du menu');
    assert.equal(Number(animation[1]) * 1000, DUREE_FERMETURE_MENU_ACTIONS,
      'l’animation CSS dure exactement le temps du démontage');

    const entite = { id: 'salem-1', carteId: 'salem', name: 'Salem', atk: 2, pv: 3, pvMax: 3, ready: true };
    let activations = 0;
    root = createRoot(document.getElementById('root'));
    const render = (ouvert) => act(async () => root.render(React.createElement('div', { className: 'rpg-battle' },
      React.createElement('div', { className: 'card-table' }, React.createElement('div', { className: 'card-row' },
        React.createElement(TableCard, {
          entite, cote: 'joueur', effetMenuOuvert: ouvert, activationDispo: ouvert,
          onClick: () => {}, onActiver: () => { activations += 1; }, onFermerMenuEffet: () => {},
        }))))));

    await render(true);
    const menu = document.querySelector('.rpg-card__effet-menu');
    assert.ok(menu, 'le menu est ouvert');
    assert.equal(menu.hasAttribute('data-sortie'), false, 'aucune sortie tant qu’il est ouvert');

    // Le joueur clique sur une action : le menu se replie au lieu de sauter.
    menu.querySelector('.rpg-card__effet-btn--effet')
      .dispatchEvent(new dom.window.MouseEvent('click', { bubbles: true }));
    assert.equal(activations, 1, 'l’action est bien déclenchée');
    await render(false);
    const sortant = document.querySelector('.rpg-card__effet-menu');
    assert.ok(sortant, 'le menu reste monté le temps de son animation');
    assert.equal(sortant.getAttribute('data-sortie'), '', 'l’animation de sortie est en cours');
    assert.equal(sortant.style.pointerEvents, 'none', 'il ne capte plus les clics pendant sa sortie');

    await act(async () => { await new Promise((fin) => setTimeout(fin, DUREE_FERMETURE_MENU_ACTIONS + 90)); });
    assert.equal(document.querySelector('.rpg-card__effet-menu'), null, 'le menu a fini de se replier');

    // Il se rouvre normalement ensuite (créature qui n'a pas consommé d'action).
    await render(true);
    assert.ok(document.querySelector('.rpg-card__effet-menu'), 'une autre ouverture reste possible');
  } finally {
    if (root) await act(async () => root.unmount());
    await vite.close();
    for (const [key, descriptor] of Object.entries(previous)) {
      if (descriptor) Object.defineProperty(globalThis, key, descriptor);
      else delete globalThis[key];
    }
  }
});
