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

test('Conquête mobile : choix rapide avant le bilan, consultation sans déverrouillage ni écriture', async () => avecTable(async ({ vite, root, click }) => {
  const { default: Page } = await vite.ssrLoadModule('/src/games/RpgDuelPage.jsx');
  const { RPG_STORY_TOURS } = await vite.ssrLoadModule('/src/games/rpgStoryTours.js');
  const defilements = [];
  const scrolls = [];
  window.HTMLElement.prototype.scrollTo = function (options) { scrolls.push({ element: this, options }); };
  window.HTMLElement.prototype.scrollIntoView = function () { defilements.push(this.className); };
  await act(async () => root.render(React.createElement(Page)));
  await click(document.querySelector('[aria-label="Jouer en Conquête"]'));
  const acces = document.querySelector('.rpg-conquete-acces');
  assert.ok(acces);
  assert.ok(scrolls.some(({element, options}) => element.matches('.rpg-mode-menu') && options.top === 0), 'entrée en haut de Conquête');
  assert.equal(document.querySelector('.rpg-free-tours').firstElementChild, acces);
  const select = acces.querySelector('select');
  assert.equal(select.labels[0].textContent, 'Choisir une tour');
  assert.equal(select.options.length, RPG_STORY_TOURS.length);
  const sauvegardeAvant = JSON.stringify(window.localStorage);
  const derniere = RPG_STORY_TOURS.at(-1);
  await act(async () => { select.value = derniere.id; select.dispatchEvent(new window.Event('change', { bubbles: true })); });
  assert.equal(select.value, derniere.id);
  const carte = document.querySelector(`[data-tour="${derniere.id}"]`);
  assert.ok(carte);
  assert.equal(carte.disabled, true, 'une tour verrouillée reste verrouillée');
  assert.ok(select.selectedOptions[0].textContent.includes('Verrouillée'));
  assert.equal(document.querySelector('.rpg-story__detail'), null);
  defilements.length = 0;
  await click(acces.querySelector('button'));
  assert.deepEqual(defilements, ['rpg-conquete-explorer__apercu']);
  assert.equal(JSON.stringify(window.localStorage), sauvegardeAvant);
  // La navigation existante et le raccourci partagent la même sélection.
  await click(document.querySelector(`[data-conquete-selection="${RPG_STORY_TOURS[0].id}"]`));
  assert.equal(select.value, RPG_STORY_TOURS[0].id);
  assert.equal(document.querySelector(`[data-tour="${RPG_STORY_TOURS[0].id}"]`).disabled, false);
}));
