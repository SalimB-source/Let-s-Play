import test from 'node:test';
import assert from 'node:assert/strict';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { renderToStaticMarkup } from 'react-dom/server';
import { JSDOM } from 'jsdom';
import { createServer } from 'vite';

test('le bouclier affiche le Blocage préparé avec les effets de la créature', async () => {
  const dom = new JSDOM('<!doctype html><div id="root"></div>', { url: 'http://localhost/', pretendToBeVisual: true });
  const keys = ['window', 'document', 'navigator', 'HTMLElement', 'Element', 'Node', 'requestAnimationFrame', 'cancelAnimationFrame', 'IS_REACT_ACT_ENVIRONMENT'];
  const anciens = Object.fromEntries(keys.map(key => [key, Object.getOwnPropertyDescriptor(globalThis, key)]));
  Object.assign(globalThis, { window: dom.window, document: dom.window.document, HTMLElement: dom.window.HTMLElement, Element: dom.window.Element, Node: dom.window.Node, requestAnimationFrame: dom.window.requestAnimationFrame.bind(dom.window), cancelAnimationFrame: dom.window.cancelAnimationFrame.bind(dom.window), IS_REACT_ACT_ENVIRONMENT: true });
  Object.defineProperty(globalThis, 'navigator', { value: dom.window.navigator, configurable: true });
  dom.window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
  dom.window.HTMLMediaElement.prototype.play = () => Promise.resolve();
  dom.window.HTMLMediaElement.prototype.pause = () => {};
  dom.window.HTMLMediaElement.prototype.load = () => {};
  const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error' });
  let root;
  try {
    const { default: Board } = await vite.ssrLoadModule('/src/games/RpgMobaBoard.jsx');
    const { RPG_RENDU_MOBA, HoverCardPreview } = await vite.ssrLoadModule('/src/games/RpgDuelPage.jsx');
    const { cardById } = await vite.ssrLoadModule('/src/games/rpgCards.js');
    const local = await vite.ssrLoadModule('/src/games/rpgMobaLocal.js');
    let d;
    const initialiser = () => (d = local.rpgMobaNouveauDuel({ joueurDeck: Array(30).fill('ashigaru-des-braises'), sorcierDeck: Array(30).fill('ashigaru-des-braises'), rng: () => .5 }));
    const props = { initialiser, onQuitter() {}, rendu: RPG_RENDU_MOBA, sonActif: false };
    root = createRoot(document.getElementById('root'));
    const render = () => act(async () => root.render(React.createElement(Board, props)));
    const click = async el => { assert.ok(el); assert.equal(el.disabled, false); await act(async () => el.click()); };
    await render(); await click(document.querySelector('.moba__mulligan .moba__primary'));
    d.numeroTour = 10; d.premierTour = false; d.joueur.or = 100; d.joueur.main = ['ashigaru-des-braises'];
    const pose = local.rpgMobaJouerCreature(d, 'joueur', 'ashigaru-des-braises', 'right', 0);
    assert.ok(pose.ok, JSON.stringify(pose)); pose.entite.malInvocation = false;
    await render();
    const carte = () => document.querySelector(`[data-moba-entity="${pose.entite.id}"] .rpg-card`);
    assert.ok(carte().querySelector('[data-effet="esquive"]'));
    assert.equal(carte().querySelector('[data-effet="blocage"]'), null);
    await click(carte()); await click(document.querySelector('.rpg-card__effet-btn--defense'));
    assert.equal(pose.entite.defensePreparee, true);
    assert.ok(carte().querySelector('[data-effet="blocage"]'));
    assert.ok(carte().querySelector('[data-effet="esquive"]'));
    assert.equal(carte().querySelectorAll('[data-effet="blocage"]').length, 1);
    assert.equal(JSON.parse(carte().dataset.apercuEntite).defensePreparee, true);
    const doc = new JSDOM(renderToStaticMarkup(React.createElement(HoverCardPreview, { carte: cardById(pose.entite.carteId), entite: pose.entite })));
    assert.ok(doc.window.document.querySelector('[data-pastille="blocage"]'));
    doc.window.close();
    pose.entite.defensePreparee = false; await render();
    assert.equal(carte().querySelector('[data-effet="blocage"]'), null);
    assert.ok(carte().querySelector('[data-effet="esquive"]'));
    const garde = { ...pose.entite, carteId: 'garde-du-voile', name: 'Garde du voile', defenseur: true };
    const gardeDoc = new JSDOM(renderToStaticMarkup(React.createElement(RPG_RENDU_MOBA.TableCard, { entite: garde, cote: 'ennemi' })));
    assert.ok(gardeDoc.window.document.querySelector('[data-effet="blocage"]'));
    gardeDoc.window.close();
  } finally {
    if (root) await act(async () => root.unmount());
    await vite.close(); dom.window.close();
    for (const [key, descriptor] of Object.entries(anciens)) { if (descriptor) Object.defineProperty(globalThis, key, descriptor); else delete globalThis[key]; }
  }
});
