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

for (const mobile of [true, false]) test(`effet activé : pas de surlignage ni de ciblage d’une infiltrée sur ${mobile ? 'mobile' : 'PC'}`, async () => avecTable(async ({ vite, root, click }) => {
  window.matchMedia = query => ({ matches: mobile ? query.includes('coarse') : query.includes('hover'), addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
  const { default: Page } = await vite.ssrLoadModule('/src/games/RpgDuelPage.jsx');
  const { rpgNouveauDuel, rpgJouerCreature } = await vite.ssrLoadModule('/src/games/rpgDuel.js');
  const d = rpgNouveauDuel({ joueurDeck: [], sorcierDeck: [], pvp: true, rng: () => .99 });
  Object.assign(d, { tour: 'joueur', numeroTour: 10, phase: 'principale', premierTour: false, manaEssaiDemarre: true, mulliganFait: { joueur: true, sorcier: true } });
  for (const camp of ['joueur', 'sorcier']) Object.assign(d[camp], { or: 100, main: [], manaChoixEnAttente: false });
  const poser = (camp, id) => {
    d.tour = camp; d[camp].invocationNormaleJouee = false; d[camp].main = [id];
    const r = rpgJouerCreature(d, camp, id); assert.ok(r.ok, JSON.stringify(r));
    Object.assign(r.entite, { ready: true, malInvocation: false, tourPose: 0 }); return r.entite;
  };
  const source = poser('joueur', 'vampire-des-braises');
  const cache = poser('sorcier', 'traqueur-des-dunes-muettes');
  const visible = poser('sorcier', 'chien-du-guet');
  d.tour = 'joueur';
  const intentions = [];
  await act(async () => root.render(React.createElement(Page, { pvp: { vue: structuredClone(d), seq: 1, onIntention: async i => { intentions.push(i); return { ok: true }; }, onQuitter() {}, onAbandon() {} } })));
  const carte = id => document.querySelector(`[data-entity-id="${id}"]`);
  await click(carte(source.id));
  await click(document.querySelector('.rpg-card__effet-menu:not([data-sortie]) [aria-label="Activer l’effet"]'));
  assert.equal(carte(cache.id).classList.contains('is-ciblable'), false);
  assert.equal(carte(visible.id).classList.contains('is-ciblable'), true);
  await click(carte(cache.id));
  assert.equal(intentions.length, 0, 'un clic forcé sur la cachée ne déclenche aucune activation');
  await click(carte(visible.id));
  assert.equal(intentions.length, 1);
  assert.equal(intentions[0].type, 'activer');
  assert.equal(intentions[0].cibleId, visible.id);
}));
