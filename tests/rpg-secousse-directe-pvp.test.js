import test from 'node:test';
import assert from 'node:assert/strict';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { JSDOM } from 'jsdom';
import { createServer } from 'vite';

for (const resolutionLocale of [true, false]) test(`PvP : frappe directe sur bouclier, résolution ${resolutionLocale ? 'locale' : 'distante'}`, async () => {
  const dom = new JSDOM('<!doctype html><div id="root"></div>', { url: 'http://localhost/jeu/sablier-de-bab-el/defi/ABCDEF12', pretendToBeVisual: true });
  const keys = ['window', 'document', 'navigator', 'HTMLElement', 'Element', 'Node', 'requestAnimationFrame', 'cancelAnimationFrame', 'IS_REACT_ACT_ENVIRONMENT'];
  const anciennes = Object.fromEntries(keys.map(k => [k, Object.getOwnPropertyDescriptor(globalThis, k)]));
  Object.assign(globalThis, { window: dom.window, document: dom.window.document, HTMLElement: dom.window.HTMLElement, Element: dom.window.Element, Node: dom.window.Node, requestAnimationFrame: dom.window.requestAnimationFrame.bind(dom.window), cancelAnimationFrame: dom.window.cancelAnimationFrame.bind(dom.window), IS_REACT_ACT_ENVIRONMENT: true });
  Object.defineProperty(globalThis, 'navigator', { value: dom.window.navigator, configurable: true });
  dom.window.matchMedia = () => ({ matches: false, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
  dom.window.HTMLMediaElement.prototype.play = () => Promise.resolve(); dom.window.HTMLMediaElement.prototype.pause = () => {}; dom.window.HTMLMediaElement.prototype.load = () => {};
  const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'silent' });
  let root;
  try {
    const { default: Page } = await vite.ssrLoadModule('/src/games/RpgDuelPage.jsx');
    const { rpgNouveauDuel, rpgJouerCreature } = await vite.ssrLoadModule('/src/games/rpgDuel.js');
    const { rpgDeclarerAttaqueIndividuelleClassique } = await vite.ssrLoadModule('/src/games/rpgCombatIndividuelClassique.js');
    const { rpgPvpVue, rpgPvpAppliquer } = await vite.ssrLoadModule('/src/games/rpgPvp.js');
    const d = rpgNouveauDuel({ joueurDeck: [], sorcierDeck: [], joueurCouleurs: ['sable'], sorcierCouleurs: ['sable'], modeMana: 'essai', pvp: true });
    d.mulliganFait = { joueur: true, sorcier: true }; d.manaEssaiDemarre = true;
    d.numeroTour = 8; d.premierTour = false;
    const attaquant = resolutionLocale ? 'sorcier' : 'joueur';
    const defenseur = resolutionLocale ? 'joueur' : 'sorcier';
    d.tour = attaquant; d[attaquant].or = 10; d[attaquant].manaChoixEnAttente = null; d[attaquant].main = ['chien-du-guet'];
    const pose = rpgJouerCreature(d, attaquant, 'chien-du-guet'); assert.ok(pose.ok, pose.raison);
    pose.entite.ready = true; pose.entite.malInvocation = false; pose.entite.atk = 3;
    d[defenseur].bouclier = 10; d[defenseur].main = [];
    const declaration = rpgDeclarerAttaqueIndividuelleClassique(d, attaquant, pose.entite.id);
    assert.ok(declaration.ok, declaration.raison);
    const pvp = { vue: rpgPvpVue(d, 'joueur'), seq: 1, code: 'ABCDEF12', onQuitter() {},
      onIntention: async (intention) => {
        const resultat = rpgPvpAppliquer(d, defenseur, intention); assert.ok(resultat.ok, JSON.stringify(resultat));
        return { ok: true, etat: rpgPvpVue(d, 'joueur'), seq: 2 };
      } };
    root = createRoot(document.getElementById('root'));
    const render = () => act(async () => root.render(React.createElement(Page, { pvp: { ...pvp } })));
    await render();
    const table = document.querySelector('.card-table'); assert.ok(table);
    assert.equal(table.dataset.screenImpact, undefined, 'aucune secousse à la déclaration');
    if (resolutionLocale) {
      const bouton = document.querySelector('.rpg-btn--resolve-combat'); assert.ok(bouton);
      await act(async () => bouton.click());
    } else {
      const resultat = rpgPvpAppliquer(d, defenseur, { type: 'bloquer', blocages: {} }); assert.ok(resultat.ok, JSON.stringify(resultat));
      pvp.vue = rpgPvpVue(d, 'joueur'); pvp.seq = 2; await render();
    }
    assert.equal(d[defenseur].bouclier, 7);
    assert.equal(table.dataset.screenImpact, resolutionLocale ? 'received' : 'dealt');
    assert.equal(table.dataset.screenAttaqueDirecte, 'true');
    assert.match(table.className, /rpg-screen-shake--[ab]/);
  } finally {
    if (root) await act(async () => root.unmount());
    await vite.close(); dom.window.close();
    for (const [key, value] of Object.entries(anciennes)) { if (value) Object.defineProperty(globalThis, key, value); else delete globalThis[key]; }
  }
});
