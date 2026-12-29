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
