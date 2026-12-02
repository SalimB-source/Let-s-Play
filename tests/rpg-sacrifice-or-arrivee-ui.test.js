import test from 'node:test';
import assert from 'node:assert/strict';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { JSDOM } from 'jsdom';
import { createServer } from 'vite';

test('le crâne de sacrifice est masqué sur une créature nouvellement arrivée, présent dès le mal d’invocation levé', async () => {
  const dom = new JSDOM('<!doctype html><div id="root"></div>', { url: 'http://localhost/', pretendToBeVisual: true });
  const keys = ['window', 'document', 'navigator', 'HTMLElement', 'Element', 'Node', 'requestAnimationFrame', 'cancelAnimationFrame', 'IS_REACT_ACT_ENVIRONMENT'];
  const anciens = Object.fromEntries(keys.map(key => [key, Object.getOwnPropertyDescriptor(globalThis, key)]));
  Object.assign(globalThis, { window: dom.window, document: dom.window.document, HTMLElement: dom.window.HTMLElement, Element: dom.window.Element, Node: dom.window.Node, requestAnimationFrame: dom.window.requestAnimationFrame.bind(dom.window), cancelAnimationFrame: dom.window.cancelAnimationFrame.bind(dom.window), IS_REACT_ACT_ENVIRONMENT: true });
  Object.defineProperty(globalThis, 'navigator', { value: dom.window.navigator, configurable: true });
  dom.window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
  const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error' });
  let root;
  try {
    const { RPG_RENDU_MOBA } = await vite.ssrLoadModule('/src/games/RpgDuelPage.jsx');
    const moteur = await vite.ssrLoadModule('/src/games/rpgDuel.js');
    const d = moteur.rpgNouveauDuel({ joueurDeck: [], sorcierDeck: [], pvp: true });
    d.numeroTour = 10; d.premierTour = false; d.mulliganFait = { joueur: true, sorcier: true };
    d.joueur.or = 10;
    d.joueur.main.push('chien-du-guet'); d.joueur.invocationNormaleJouee = false; d.tour = 'joueur';
    const pose = moteur.rpgJouerCreature(d, 'joueur', 'chien-du-guet');
    assert.ok(pose.ok, JSON.stringify(pose));
    const envoi = () => {};
    const rendre = (entite) => act(async () => root.render(
      React.createElement(RPG_RENDU_MOBA.TableCard, { entite, cote: 'joueur', effetMenuOuvert: true, onEnvoyerCimetiere: envoi })
    ));
    root = createRoot(document.getElementById('root'));
    await rendre(pose.entite);
    // Mal d’invocation actif : le crâne doit être masqué.
    pose.entite.malInvocation = true;
    await rendre(pose.entite);
    assert.equal(document.querySelector('.rpg-card__effet-btn--cimetiere'), null, 'crâne masqué à l’arrivée');
    // Mal d’invocation levé : le crâne revient.
    pose.entite.malInvocation = false;
    await rendre(pose.entite);
    assert.ok(document.querySelector('.rpg-card__effet-btn--cimetiere'), 'crâne présent après le lever');
    d.joueur.or = 20;
    d.joueur.main.push('forge-des-rois-cendres');
    d.joueur.invocationNormaleJouee = false;
    const site = moteur.rpgJouerCreature(d, 'joueur', 'forge-des-rois-cendres');
    assert.ok(site.ok, JSON.stringify(site));
    site.entite.malInvocation = true;
    await rendre(site.entite);
    assert.ok(document.querySelector('[aria-label="Envoyer le site au cimetière"]'), 'le site reste sacrifiable dès son arrivée en rendu classique');

  } finally {
    if (root) await act(async () => root.unmount());
    await vite.close(); dom.window.close();
    for (const [key, descriptor] of Object.entries(anciens)) { if (descriptor) Object.defineProperty(globalThis, key, descriptor); else delete globalThis[key]; }
  }
});
