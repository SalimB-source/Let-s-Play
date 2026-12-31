import test from 'node:test';
import assert from 'node:assert/strict';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { JSDOM } from 'jsdom';
import { createServer } from 'vite';

async function avecTable(callback) {
  const dom = new JSDOM('<!doctype html><div id="root"></div>', { url: 'http://localhost/', pretendToBeVisual: true });
  const keys = ['window', 'document', 'navigator', 'HTMLElement', 'Element', 'Node', 'requestAnimationFrame', 'cancelAnimationFrame', 'IS_REACT_ACT_ENVIRONMENT'];
  const previous = Object.fromEntries(keys.map(k => [k, Object.getOwnPropertyDescriptor(globalThis, k)]));
  Object.assign(globalThis, { window: dom.window, document: dom.window.document, HTMLElement: dom.window.HTMLElement, Element: dom.window.Element, Node: dom.window.Node, requestAnimationFrame: dom.window.requestAnimationFrame.bind(dom.window), cancelAnimationFrame: dom.window.cancelAnimationFrame.bind(dom.window), IS_REACT_ACT_ENVIRONMENT: true });
  Object.defineProperty(globalThis, 'navigator', { configurable: true, value: dom.window.navigator });
  dom.window.matchMedia = () => ({ matches: true, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
  dom.window.HTMLMediaElement.prototype.play = () => Promise.resolve();
  dom.window.HTMLMediaElement.prototype.pause = () => {};
  dom.window.HTMLMediaElement.prototype.load = () => {};
  const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error' });
  const root = createRoot(document.getElementById('root'));
  const click = async element => { assert.ok(element, 'bouton présent'); assert.notEqual(element.disabled, true); await act(async () => element.dispatchEvent(new window.MouseEvent('click', { bubbles: true }))); };
  try { await callback({ vite, root, click }); }
  finally {
    await act(async () => root.unmount()); await vite.close(); dom.window.close();
    for (const key of keys) { if (previous[key]) Object.defineProperty(globalThis, key, previous[key]); else delete globalThis[key]; }
  }
}

test('Conquête : carte interactive, consultation sans changement des verrouillages', async () => avecTable(async ({ vite, root, click }) => {
  const { default: Page } = await vite.ssrLoadModule('/src/games/RpgDuelPage.jsx');
  const { RPG_STORY_TOURS } = await vite.ssrLoadModule('/src/games/rpgStoryTours.js');
  const scrolls = [];
  window.HTMLElement.prototype.scrollTo = function (options) { scrolls.push({ element: this, options }); };
  window.HTMLElement.prototype.scrollIntoView = function () {};
  await act(async () => root.render(React.createElement(Page)));
  await click(document.querySelector('[aria-label="Jouer en Conquête"]'));
  assert.equal(document.querySelector('.rpg-conquete-acces'), null);
  assert.ok(document.querySelector('.rpg-atlas--plein-ecran'), 'la carte est immersive dès l’entrée dans le mode');
  assert.equal(document.querySelector('[data-conquete-chronique]')?.hidden, true,
    'le contenu derrière la carte plein écran est masqué aux interactions et aux lecteurs d’écran');
  assert.equal(document.querySelector('[data-conquete-lecture]'), null, 'l’entrée dans Conquête ne lance pas la cinématique');
  assert.ok(scrolls.some(({element, options}) => element.matches('.rpg-mode-menu') && options.top === 0));
  const sauvegardeAvant = JSON.stringify(window.localStorage);
  const derniere = RPG_STORY_TOURS.at(-1);
  await click(document.querySelector(`[data-conquete-selection="${derniere.id}"]`));
  assert.equal(document.querySelector(`[data-tour="${derniere.id}"]`).disabled, true);
  assert.equal(document.querySelector('.rpg-story__detail'), null);
  assert.equal(JSON.stringify(window.localStorage), sauvegardeAvant);
  await click(document.querySelector(`[data-conquete-selection="${RPG_STORY_TOURS[0].id}"]`));
  assert.equal(document.querySelector(`[data-tour="${RPG_STORY_TOURS[0].id}"]`).disabled, false);
  await click(document.querySelector('.rpg-atlas-fiche__jouer'));
  assert.ok(document.querySelector('.rpg-story__detail'), 'la tour s’ouvre depuis sa fiche');
  assert.equal(document.querySelector('[data-conquete-lecture]')?.dataset.fragment, 'atlas-01-entree',
    'la cinématique ne démarre qu’à l’entrée dans la première tour');
  await click(document.querySelector('.rpg-conquete-lecture__fermer'));
  assert.equal(document.querySelector('[data-conquete-lecture]'), null, 'la cinématique se ferme sans quitter la tour');
  assert.equal(document.querySelector('[data-conquete-chronique]')?.hidden, true, 'les étages gardent toute la page');
  await click(document.querySelector('.rpg-tour-etages__chronique'));
  assert.equal(document.querySelector('[data-conquete-chronique]')?.hidden, false,
    'la chronique reste disponible à l’intérieur de la tour');
  await click(document.querySelector('.rpg-conquete-chronique__fermer'));
  assert.equal(document.querySelector('[data-conquete-chronique]')?.hidden, true);
  assert.ok(document.querySelector('.rpg-story__detail'), 'fermer la chronique ramène aux étages');
  await click(document.querySelector('.rpg-story__back'));
  assert.ok(document.querySelector('.rpg-atlas--plein-ecran'), 'le retour aux tours retrouve la carte immersive');
}));

test('Conquête terminée : choisir la carte à chaque entrée, changer de destination et retrouver sa progression', async () => avecTable(async ({ vite, root, click }) => {
  const { default: Page } = await vite.ssrLoadModule('/src/games/RpgDuelPage.jsx');
  const { RPG_STORY_TOURS } = await vite.ssrLoadModule('/src/games/rpgStoryTours.js');
  const { progressionHistoireVide, marquerEtageVaincu, sauverProgressionHistoire, chargerProgressionHistoire } = await vite.ssrLoadModule('/src/games/rpgStory.js');
  const finie = [...RPG_STORY_TOURS.flatMap(t => t.etages.map(e => e.id)), 'sylve-1']
    .reduce((p, id) => marquerEtageVaincu(p, id), progressionHistoireVide());
  assert.ok(sauverProgressionHistoire(finie));
  const avant = JSON.stringify(chargerProgressionHistoire());
  window.HTMLElement.prototype.scrollTo = function () {};
  window.HTMLElement.prototype.scrollIntoView = function () {};
  await act(async () => root.render(React.createElement(Page)));
  await click(document.querySelector('[aria-label="Jouer en Conquête"]'));
  let choix = document.querySelector('[data-conquete-choix-carte]');
  assert.ok(choix, 'le vétéran choisit sa destination avant de voir un atlas');
  assert.equal(choix.getAttribute('aria-modal'), 'true');
  assert.equal(document.activeElement.textContent, 'Choisissez votre carte');
  assert.match(choix.querySelector('[data-choisir-carte="bab-el"]').textContent, /12 \/ 12 tours conquises/);
  assert.match(choix.querySelector('[data-choisir-carte="monde-sauvage"]').textContent, /1 \/ 12 étages/);
  assert.equal(document.querySelector('.rpg-atlas'), null);
  assert.equal(JSON.stringify(chargerProgressionHistoire()), avant);

  // Le clavier reste dans le choix ; Échap ramène à l’accueil sans ouvrir de carte.
  const premier = choix.querySelector('button'), dernier = choix.querySelector('[data-choisir-carte="monde-sauvage"]');
  dernier.focus();
  await act(async () => dernier.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Tab', bubbles: true })));
  assert.equal(document.activeElement, premier);
  await act(async () => choix.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true })));
  assert.equal(document.querySelector('[data-conquete-choix-carte]'), null);
  await click(document.querySelector('[aria-label="Jouer en Conquête"]'));
  await click(document.querySelector('[data-choisir-carte="monde-sauvage"]'));
  assert.ok(document.querySelector('[data-map-monde-sauvage]'));
  assert.equal(document.querySelector('[data-conquete-choix-carte]'), null);
  assert.ok(document.querySelector('.rpg-atlas--plein-ecran'));
  await click(document.querySelector('.rpg-atlas__changer-carte'));
  await click(document.querySelector('[data-choisir-carte="bab-el"]'));
  assert.ok(document.querySelector('[aria-label="Carte interactive des tours de Bab El"]'));
  assert.equal(document.querySelector('[data-map-monde-sauvage]'), null);
  assert.equal(document.querySelector('[data-open-monde-sauvage]'), null, 'la flèche seule est remplacée par le bouton explicite');

  // Revenir d’une tour conserve la destination, sans redemander le choix.
  await click(document.querySelector('.rpg-atlas__changer-carte'));
  await click(document.querySelector('[data-choisir-carte="monde-sauvage"]'));
  await click(document.querySelector('[data-conquete-selection="tour-de-la-sylve"]'));
  await click(document.querySelector('.rpg-atlas-fiche__jouer'));
  assert.ok(document.querySelector('.rpg-story__detail'));
  await click(document.querySelector('.rpg-story__back'));
  assert.ok(document.querySelector('[data-map-monde-sauvage]'));
  assert.equal(document.querySelector('[data-conquete-choix-carte]'), null);

  await click(document.querySelector('.rpg-atlas__changer-carte'));
  await click(document.querySelector('.rpg-conquete-choix__retour'));
  await click(document.querySelector('[aria-label="Jouer en Conquête"]'));
  assert.ok(document.querySelector('[data-conquete-choix-carte]'), 'chaque visite redonne réellement le choix');
  assert.equal(JSON.stringify(chargerProgressionHistoire()), avant, 'aucune victoire n’est modifiée par la navigation');
}));

test('Conquête : une première carte inachevée ne propose pas l’expédition', async () => avecTable(async ({ vite, root, click }) => {
  const { default: Page } = await vite.ssrLoadModule('/src/games/RpgDuelPage.jsx');
  const { RPG_STORY_TOURS } = await vite.ssrLoadModule('/src/games/rpgStoryTours.js');
  const { progressionHistoireVide, marquerEtageVaincu, sauverProgressionHistoire } = await vite.ssrLoadModule('/src/games/rpgStory.js');
  const presqueFinie = RPG_STORY_TOURS.flatMap(t => t.etages).slice(0, -1)
    .reduce((p, e) => marquerEtageVaincu(p, e.id), progressionHistoireVide());
  assert.ok(sauverProgressionHistoire(presqueFinie));
  await act(async () => root.render(React.createElement(Page)));
  await click(document.querySelector('[aria-label="Jouer en Conquête"]'));
  assert.ok(document.querySelector('.rpg-atlas--plein-ecran'));
  assert.equal(document.querySelector('[data-conquete-choix-carte]'), null);
  assert.equal(document.querySelector('.rpg-atlas__changer-carte'), null);
  assert.equal(document.querySelector('[data-open-monde-sauvage]'), null);
}));
