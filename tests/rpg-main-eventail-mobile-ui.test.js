import test from 'node:test';
import assert from 'node:assert/strict';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { JSDOM } from 'jsdom';
import { createServer } from 'vite';

test('Conquête : l’éventail utilise les cartes de la page visible et reste centré après pagination', async () => {
  const dom = new JSDOM('<!doctype html><div id="root"></div>', { url: 'http://localhost/', pretendToBeVisual: true });
  const keys = ['window', 'document', 'navigator', 'HTMLElement', 'Element', 'Node', 'requestAnimationFrame', 'cancelAnimationFrame', 'IS_REACT_ACT_ENVIRONMENT'];
  const avant = Object.fromEntries(keys.map(k => [k, Object.getOwnPropertyDescriptor(globalThis, k)]));
  Object.assign(globalThis, { window: dom.window, document: dom.window.document, HTMLElement: dom.window.HTMLElement, Element: dom.window.Element, Node: dom.window.Node, requestAnimationFrame: dom.window.requestAnimationFrame.bind(dom.window), cancelAnimationFrame: dom.window.cancelAnimationFrame.bind(dom.window), IS_REACT_ACT_ENVIRONMENT: true });
  Object.defineProperty(globalThis, 'navigator', { value: dom.window.navigator, configurable: true });
  dom.window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
  dom.window.HTMLMediaElement.prototype.play = () => Promise.resolve();
  dom.window.HTMLMediaElement.prototype.pause = () => {};
  dom.window.HTMLMediaElement.prototype.load = () => {};
  const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error' });
  const root = createRoot(document.getElementById('root'));
  try {
    const { default: Board } = await vite.ssrLoadModule('/src/games/RpgMobaBoard.jsx');
    const { rpgMobaNouveauDuel } = await vite.ssrLoadModule('/src/games/rpgMobaLocal.js');
    let d;
    const props = { initialiser: () => (d = rpgMobaNouveauDuel({ joueurDeck: Array(30).fill('chien-du-guet'), sorcierDeck: Array(30).fill('chien-du-guet'), rng: () => .5 })), onQuitter() {}, sonActif: false,
      rendu: { ManaCost: () => null, CardStatIcon: () => null } };
    const render = () => act(async () => root.render(React.createElement(Board, props)));
    await render();
    await act(async () => document.querySelector('.moba__mulligan .moba__primary').click());
    d.joueur.main = Array(8).fill('chien-du-guet');
    d.joueur.or = 30;
    await render();
    const main = () => document.querySelector('.moba__hand-cards');
    assert.equal(main().style.getPropertyValue('--hand-count'), '6');
    assert.equal(main().children.length, 6);
    assert.equal(main().firstElementChild.style.getPropertyValue('--hand-fan'), '-2.5');
    assert.equal(main().lastElementChild.style.getPropertyValue('--hand-fan'), '2.5');
    await act(async () => document.querySelector('[aria-label="Page suivante de la main"]').click());
    assert.equal(main().style.getPropertyValue('--hand-count'), '2');
    assert.equal(main().children.length, 2);
    assert.equal(main().firstElementChild.style.getPropertyValue('--hand-fan'), '-0.5');
    assert.equal(main().lastElementChild.style.getPropertyValue('--hand-fan'), '0.5');
    d.joueur.main = ['chien-du-guet'];
    await render();
    assert.equal(main().style.getPropertyValue('--hand-count'), '1');
    assert.equal(main().firstElementChild.style.getPropertyValue('--hand-fan'), '0');
    assert.equal(main().firstElementChild.style.getPropertyValue('--hand-fan-arc'), '0');
    // Le rendu de repli conserve ses cartes texte et n'active pas la grille
    // tactile (celle-ci cible explicitement :has(> .moba__hand-item)).
    props.rendu = null;
    await render();
    assert.equal(main().querySelector('.moba__hand-item'), null);
    assert.ok(main().querySelector('.moba__card'));
  } finally {
    await act(async () => root.unmount());
    await vite.close(); dom.window.close();
    for (const [key, descriptor] of Object.entries(avant)) { if (descriptor) Object.defineProperty(globalThis, key, descriptor); else delete globalThis[key]; }
  }
});
