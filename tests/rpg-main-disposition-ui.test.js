import test from 'node:test';
import assert from 'node:assert/strict';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { JSDOM } from 'jsdom';
import { createServer } from 'vite';

// Le test CSS seul ne détectait pas que la vraie page ajoutait --touch
// à tout PC de 1100 px ou moins, désactivant ainsi les règles de la main PC.
test('la vraie page conserve la disposition PC à la souris, même sous 1100 px', async () => {
  const dom = new JSDOM('<!doctype html><div id="root"></div>', { url: 'http://localhost/', pretendToBeVisual: true });
  const keys = ['window', 'document', 'navigator', 'HTMLElement', 'Element', 'Node', 'requestAnimationFrame', 'cancelAnimationFrame', 'IS_REACT_ACT_ENVIRONMENT'];
  const before = Object.fromEntries(keys.map(k => [k, Object.getOwnPropertyDescriptor(globalThis, k)]));
  Object.assign(globalThis, { window: dom.window, document: dom.window.document, HTMLElement: dom.window.HTMLElement, Element: dom.window.Element, Node: dom.window.Node, requestAnimationFrame: dom.window.requestAnimationFrame.bind(dom.window), cancelAnimationFrame: dom.window.cancelAnimationFrame.bind(dom.window), IS_REACT_ACT_ENVIRONMENT: true });
  Object.defineProperty(globalThis, 'navigator', { value: dom.window.navigator, configurable: true });
  dom.window.HTMLMediaElement.prototype.play = () => Promise.resolve();
  dom.window.HTMLMediaElement.prototype.pause = () => {};
  dom.window.HTMLMediaElement.prototype.load = () => {};
  let width = 1366, touch = false, hover = true;
  dom.window.matchMedia = query => ({
    matches: query.split(',').some(part => {
      const clauses = [...part.matchAll(/\(([^)]+)\)/g)].map(([, c]) => c.trim());
      return clauses.every(c => c === 'pointer: coarse' ? touch : c === 'pointer: fine' ? !touch : c === 'hover: hover' ? hover : c === 'hover: none' ? !hover : c.startsWith('max-width:') ? width <= parseInt(c.split(':')[1]) : false);
    }),
    addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {},
  });
  const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error' });
  const root = createRoot(document.getElementById('root'));
  try {
    const { default: Page } = await vite.ssrLoadModule('/src/games/RpgDuelPage.jsx');
    const { rpgNouveauDuel } = await vite.ssrLoadModule('/src/games/rpgDuel.js');
    const duel = rpgNouveauDuel({ joueurDeck: [], sorcierDeck: [], modeMana: 'essai', joueurCouleurs: ['braise'], sorcierCouleurs: ['neige'], rng: () => .9, pvp: true });
    duel.mulliganFait = { joueur: true, sorcier: true };
    duel.joueur.main = ['chien-du-guet'];
    await act(async () => root.render(React.createElement(Page, { pvp: { vue: duel, seq: 1, onIntention: async () => ({ ok: true }), onQuitter() {}, onAbandon() {} } })));
    assert.ok(document.querySelector('.rpg-hand-dock'), 'la vraie main est montée');
    for (const scenario of [
      { width: 1366, touch: false, hover: true, mobile: false },
      { width: 1100, touch: false, hover: true, mobile: false },
      { width: 1024, touch: false, hover: true, mobile: false },
      { width: 900, touch: false, hover: true, mobile: false },
      { width: 1024, touch: true, hover: false, mobile: true },
      { width: 390, touch: true, hover: false, mobile: true },
      { width: 1366, touch: true, hover: false, mobile: true },
      { width: 1024, touch: false, hover: false, mobile: true },
      { width: 1366, touch: false, hover: true, android: true, mobile: true },
    ]) {
      ({ width, touch, hover } = scenario);
      dom.window.LetsPlayAndroid = scenario.android ? {} : undefined;
      await act(async () => dom.window.dispatchEvent(new dom.window.Event('resize')));
      assert.equal(document.querySelector('.rpg-battle').classList.contains('rpg-battle--touch'), scenario.mobile, JSON.stringify(scenario));
    }
  } finally {
    await act(async () => root.unmount());
    await vite.close(); dom.window.close();
    for (const [key, descriptor] of Object.entries(before)) { if (descriptor) Object.defineProperty(globalThis, key, descriptor); else delete globalThis[key]; }
  }
});
