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
  const click = async element => { assert.ok(element, 'bouton présent'); assert.notEqual(element.disabled, true); await act(async () => element.click()); };
  try { await callback({ vite, root, click }); }
  finally {
    await act(async () => root.unmount()); await vite.close(); dom.window.close();
    for (const key of keys) { if (previous[key]) Object.defineProperty(globalThis, key, previous[key]); else delete globalThis[key]; }
  }
}

for (const mobile of [true, false]) test(`ciblage de sort sans bouton Annuler la cible : ${mobile ? 'mobile' : 'PC'}`, async () => avecTable(async ({ vite, root, click }) => {
  window.matchMedia = query => ({ matches: mobile ? query.includes('coarse') : query.includes('hover'), addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
  const { default: Page } = await vite.ssrLoadModule('/src/games/RpgDuelPage.jsx');
  const { rpgNouveauDuel, rpgJouerCreature } = await vite.ssrLoadModule('/src/games/rpgDuel.js');
  const d = rpgNouveauDuel({ joueurDeck: [], sorcierDeck: [], modeMana: 'essai', joueurCouleurs: ['eau'], sorcierCouleurs: ['sable'], lignes: true, pvp: true, rng: () => .99 });
  Object.assign(d, { tour: 'sorcier', numeroTour: 10, phase: 'principale', premierTour: false, manaEssaiDemarre: true, mulliganFait: { joueur: true, sorcier: true } });
  for (const side of ['joueur', 'sorcier']) Object.assign(d[side], { or: 100, main: [], manaChoixEnAttente: false });
  d.sorcier.main = ['chien-du-guet'];
  const pose = rpgJouerCreature(d, 'sorcier', 'chien-du-guet', null, { emplacement: 0 });
  assert.ok(pose.ok);
  d.tour = 'joueur'; d.joueur.main = ['lame-de-mer'];
  const intentions = [];
  await act(async () => root.render(React.createElement(Page, { pvp: { vue: structuredClone(d), seq: 1, onIntention: async i => { intentions.push(i); return { ok: true }; }, onQuitter() {}, onAbandon() {} } })));
  await click(document.querySelector('.rpg-hand__card[data-card-id="lame-de-mer"]'));
  assert.ok(document.querySelector('.rpg-hand__card.is-targeting'), 'le sort attend toujours sa cible');
  assert.equal([...document.querySelectorAll('button')].some(b => /Annuler la cible|Renoncer à la cible/.test(b.textContent)), false, 'pas de commande d’annulation pour le sort');
  assert.equal(intentions.length, 0, 'la désignation ne lance pas encore le sort');
  await click(document.querySelector(`[data-entity-id="${pose.entite.id}"]`));
  assert.equal(intentions.length, 1);
  assert.equal(intentions[0].type, 'jouer-carte');
  assert.equal(intentions[0].carteId, 'lame-de-mer');
  assert.equal(intentions[0].cibleId, pose.entite.id);
}));
