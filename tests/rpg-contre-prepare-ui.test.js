import test from 'node:test';
import assert from 'node:assert/strict';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { renderToStaticMarkup } from 'react-dom/server';
import { JSDOM } from 'jsdom';
import { createServer } from 'vite';

test('aucun œil ni préparation en Conquête et sur la face classique, même dans une ancienne sauvegarde', async () => {
  const dom = new JSDOM('<!doctype html><div id="root"></div>', { url: 'http://localhost/', pretendToBeVisual: true });
  const keys = ['window', 'document', 'navigator', 'HTMLElement', 'Element', 'Node', 'requestAnimationFrame', 'cancelAnimationFrame', 'IS_REACT_ACT_ENVIRONMENT'];
  const previous = Object.fromEntries(keys.map(key => [key, Object.getOwnPropertyDescriptor(globalThis, key)]));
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
    const { RPG_RENDU_MOBA } = await vite.ssrLoadModule('/src/games/RpgDuelPage.jsx');
    const local = await vite.ssrLoadModule('/src/games/rpgMobaLocal.js');
    let d;
    const initialiser = () => (d = local.rpgMobaNouveauDuel({ joueurDeck: Array(30).fill('gardienne-des-portes-de-sable'), sorcierDeck: Array(30).fill('gardienne-des-portes-de-sable'), joueurCouleurs: ['sable'], sorcierCouleurs: ['sable'], rng: () => .5 }));
    const props = { initialiser, onQuitter() {}, rendu: { TableCard: RPG_RENDU_MOBA.TableCard, HoverCardPreview: RPG_RENDU_MOBA.HoverCardPreview, ManaCost: RPG_RENDU_MOBA.ManaCost, CardStatIcon: RPG_RENDU_MOBA.CardStatIcon }, sonActif: false };
    root = createRoot(document.getElementById('root'));
    const render = () => act(async () => root.render(React.createElement(Board, props)));
    const click = async el => { assert.ok(el, 'commande présente'); assert.equal(el.disabled, false); await act(async () => el.click()); };
    await render();
    await click(document.querySelector('.moba__mulligan .moba__primary'));
    d.joueur.or = 100;
    d.numeroTour = 10; d.premierTour = false; d.joueur.main = ['garde-du-voile'];
    const pose = local.rpgMobaJouerCreature(d, 'joueur', 'garde-du-voile', 'right', 0);
    assert.ok(pose.ok, JSON.stringify(pose)); pose.entite.malInvocation = false;
    d.joueur.main = ['chien-du-guet', 'garde-du-voile'];
    await render();
    const carte = () => document.querySelector(`[data-moba-entity="${pose.entite.id}"] .rpg-card`);
    assert.equal(carte().querySelector('.rpg-card__contre-prepare'), null);
    await click(carte());
    assert.ok(document.querySelector('.rpg-card__effet-btn--atk'), 'Défenseur peut attaquer');
    assert.equal(document.querySelector('.rpg-card__effet-btn--oeil'), null);
    pose.entite.contrePrepare = true; // ancienne sauvegarde
    await render();
    assert.equal(carte().querySelector('.rpg-card__contre-prepare'), null);
    assert.doesNotMatch(carte().getAttribute('aria-description') ?? '', /Contre préparé/);
    // La même face sert au duel classique, y compris pour le camp adverse.
    const html = renderToStaticMarkup(React.createElement(RPG_RENDU_MOBA.TableCard, { entite: pose.entite, cote: 'ennemi' }));
    assert.doesNotMatch(html, /rpg-card__contre-prepare|Contre préparé|effet-btn--oeil/);
    // Conquête peut aussi utiliser sa face autonome sans TableCard.
    await act(async () => root.render(React.createElement(Board, { ...props, rendu: null })));
    const repli = document.querySelector(`[data-moba-entity="${pose.entite.id}"] .moba__slot`);
    assert.ok(repli);
    assert.equal(repli.querySelector('.rpg-card__contre-prepare'), null);
    assert.doesNotMatch(repli.getAttribute('aria-description') ?? '', /Contre préparé/);
  } finally {
    if (root) await act(async () => root.unmount());
    await vite.close(); dom.window.close();
    for (const [key, descriptor] of Object.entries(previous)) { if (descriptor) Object.defineProperty(globalThis, key, descriptor); else delete globalThis[key]; }
  }
});
