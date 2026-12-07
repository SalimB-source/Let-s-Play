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
  const click = async element => { assert.ok(element, 'bouton présent'); assert.equal(element.disabled, false); await act(async () => element.click()); };
  try { await callback({ vite, root, click }); }
  finally {
    await act(async () => root.unmount()); await vite.close(); dom.window.close();
    for (const key of keys) { if (previous[key]) Object.defineProperty(globalThis, key, previous[key]); else delete globalThis[key]; }
  }
}

for (const mobile of [true, false]) test(`annuler la sélection : ${mobile ? 'mobile, X sous le champ' : 'PC, bouton inchangé'}`, async () => avecTable(async ({ vite, root, click }) => {
  window.matchMedia = query => ({ matches: mobile ? query.includes('coarse') : query.includes('hover'), addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
  const { default: Page } = await vite.ssrLoadModule('/src/games/RpgDuelPage.jsx');
  const { rpgNouveauDuel, rpgJouerCreature } = await vite.ssrLoadModule('/src/games/rpgDuel.js');
  const d = rpgNouveauDuel({ joueurDeck: [], sorcierDeck: [], modeMana: 'essai', joueurCouleurs: ['sable'], sorcierCouleurs: ['sable'], lignes: true, pvp: true, rng: () => .99 });
  Object.assign(d, { tour: 'joueur', numeroTour: 10, phase: 'principale', premierTour: false, manaEssaiDemarre: true, mulliganFait: { joueur: true, sorcier: true } });
  let attaquant;
  for (const side of ['joueur', 'sorcier']) {
    Object.assign(d[side], { or: 100, main: ['chien-du-guet'], manaChoixEnAttente: false });
    d.tour = side;
    const r = rpgJouerCreature(d, side, 'chien-du-guet', null, { emplacement: 0 });
    assert.ok(r.ok);
    Object.assign(r.entite, { ready: true, malInvocation: false, tourPose: 0 });
    if (side === 'joueur') attaquant = r.entite;
  }
  d.tour = 'joueur';
  const intentions = [];
  await act(async () => root.render(React.createElement(Page, { pvp: { vue: structuredClone(d), seq: 1, onIntention: async i => { intentions.push(i); return { ok: true }; }, onQuitter() {}, onAbandon() {} } })));
  await click(document.querySelector(`[data-entity-id="${attaquant.id}"]`));
  await click(document.querySelector('[aria-label="Attaquer"]'));
  const boutons = document.querySelectorAll('.rpg-btn--cancel-attack');
  assert.equal(boutons.length, 1, 'une seule commande accessible');
  const bouton = boutons[0];
  if (mobile) {
    assert.equal(bouton.parentElement.classList.contains('card-table'), true);
    assert.equal(bouton.getAttribute('aria-label'), 'Annuler l’attaque');
    assert.equal(bouton.querySelector('svg').getAttribute('aria-hidden'), 'true');
    assert.equal(bouton.textContent.trim(), '', 'icône seule');
  } else {
    assert.ok(bouton.closest('.rpg-actions__combat'));
    assert.equal(bouton.textContent.trim(), 'Annuler l’attaque');
  }
  await click(bouton);
  assert.equal(document.querySelector('.rpg-btn--cancel-attack'), null);
  assert.equal(intentions.length, 0, 'annuler ne déclare aucune attaque');
}));
