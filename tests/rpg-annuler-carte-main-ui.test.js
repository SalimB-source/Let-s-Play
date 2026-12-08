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

for (const mobile of [true, false]) test(`main : vide et Site annulent sans paiement (${mobile ? 'mobile' : 'PC'})`, async () => avecTable(async ({ vite, root, click }) => {
  window.matchMedia = query => ({ matches: mobile ? query.includes('coarse') : query.includes('hover'), addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
  const { default: Page } = await vite.ssrLoadModule('/src/games/RpgDuelPage.jsx');
  const { rpgNouveauDuel, rpgJouerCreature } = await vite.ssrLoadModule('/src/games/rpgDuel.js');
  const d = rpgNouveauDuel({ joueurDeck: [], sorcierDeck: [], modeMana: 'essai', joueurCouleurs: ['sable', 'braise'], sorcierCouleurs: ['sable'], lignes: true, pvp: true, rng: () => .99 });
  Object.assign(d, { tour: 'joueur', numeroTour: 10, phase: 'principale', premierTour: false, manaEssaiDemarre: true, mulliganFait: { joueur: true, sorcier: true } });
  for (const side of ['joueur', 'sorcier']) Object.assign(d[side], { or: 100, main: [], manaChoixEnAttente: false });
  const sites = [];
  for (const [index, id] of ['temple-des-dunes-sans-fin', 'echoppe-des-dinars', 'chien-du-guet'].entries()) {
    d.joueur.main = [id];
    const r = rpgJouerCreature(d, 'joueur', id, null, { emplacement: index });
    assert.ok(r.ok, JSON.stringify(r));
    sites.push(r.entite);
  }
  sites[0].siteEveille = true; sites[0].pv = sites[0].pvMax = 5; sites[0].heures = null;
  d.joueur.main = ['jitte-d-amayas', 'sabre-maudit', 'chien-du-guet', 'lame-de-mer'];
  d.flashCarteSeq = 0; d.flashCartes = [];
  const intentions = [];
  await act(async () => root.render(React.createElement(Page, { pvp: { vue: structuredClone(d), seq: 1, onIntention: async i => { intentions.push(i); return { ok: true }; }, onQuitter() {}, onAbandon() {} } })));
  for (const id of ['jitte-d-amayas', 'sabre-maudit']) {
    const hand = () => document.querySelector(`.rpg-hand__card[data-card-id="${id}"]`);
    for (const blank of ['.card-table', '.card-row--equipe', '.rpg-hand']) {
      await click(hand());
      assert.ok(hand().classList.contains('is-targeting'), `${id} sélectionnée`);
      await click(document.querySelector(blank));
      assert.equal(hand().classList.contains('is-targeting'), false, `${id} annulée dans ${blank}`);
      assert.equal(intentions.length, 0);
    }
    if (id === 'chien-du-guet') continue;
    for (const site of sites.slice(0, 2)) {
      await click(hand());
      await click(document.querySelector(`[data-entity-id="${site.id}"]`));
      assert.equal(hand().classList.contains('is-targeting'), false, 'Site ou Structure annule');
      assert.equal(intentions.length, 0, 'aucune intention réseau');
    }
  }
  await click(document.querySelector('.rpg-hand__card[data-card-id="jitte-d-amayas"]'));
  await click(document.querySelector(`[data-entity-id="${sites[2].id}"]`));
  assert.equal(intentions.length, 1, 'le porteur légal reste utilisable');
  d.joueur.creatures = d.joueur.creatures.filter(e => e.id !== sites[1].id);
  await act(async () => root.render(React.createElement(Page, { key: 'pose', pvp: { vue: structuredClone(d), seq: 2, onIntention: async i => { intentions.push(i); return { ok: true }; }, onQuitter() {}, onAbandon() {} } })));
  for (const blank of ['.card-table', '.rpg-hand']) {
    await click(document.querySelector('.rpg-hand__card[data-card-id="chien-du-guet"]'));
    assert.ok(document.querySelector('.rpg-hand__card.is-pose-en-cours'));
    await click(document.querySelector(blank));
    assert.equal(document.querySelector('.rpg-hand__card.is-pose-en-cours'), null);
    assert.equal(intentions.length, 1, 'annuler la pose ne transmet rien');
  }

}));

for (const realCards of [false, true]) test(`MOBA : annulation dans le vide et sur Site (${realCards ? 'cartes du jeu' : 'rendu simple'})`, async () => avecTable(async ({ vite, root, click }) => {
  const { default: Board } = await vite.ssrLoadModule('/src/games/RpgMobaBoard.jsx');
  const { RPG_RENDU_MOBA } = await vite.ssrLoadModule('/src/games/RpgDuelPage.jsx');
  const { rpgMobaNouveauDuel, rpgMobaJouerCreature } = await vite.ssrLoadModule('/src/games/rpgMobaLocal.js');
  let d;
  const initialiser = () => (d = rpgMobaNouveauDuel({ joueurDeck: Array(30).fill('chien-du-guet'), sorcierDeck: Array(30).fill('chien-du-guet'), rng: () => .99 }));
  const props = { initialiser, onQuitter() {}, rendu: realCards ? RPG_RENDU_MOBA : null };
  await act(async () => root.render(React.createElement(Board, props)));
  await click(document.querySelector('.moba__mulligan .moba__primary'));
  Object.assign(d, { tour: 'joueur', phase: 'principale', numeroTour: 10, premierTour: false });
  d.joueur.or = 100; d.joueur.manaChoixEnAttente = false;
  const sites = [];
  for (const [index, id] of ['temple-des-dunes-sans-fin', 'echoppe-des-dinars'].entries()) {
    d.joueur.main = [id];
    const r = rpgMobaJouerCreature(d, 'joueur', id, 'left', index);
    assert.ok(r.ok, JSON.stringify(r)); sites.push(r.entite);
  }
  d.flashCartes = []; d.flashCarteSeq = 0;
  d.joueur.main = ['jitte-d-amayas', 'sabre-maudit', 'chien-du-guet'];
  await act(async () => root.render(React.createElement(Board, props)));
  const snapshot = JSON.stringify(d);
  for (const id of d.joueur.main) {
    const hand = () => realCards ? document.querySelector(`.moba__hand [data-card-id="${id}"]`) : [...document.querySelectorAll('.moba__hand .moba__card')][d.joueur.main.indexOf(id)];
    for (const blank of ['.moba__battlefield', '.moba__hand']) {
      await click(hand()); assert.ok(hand().classList.contains('is-selected'));
      await click(document.querySelector(blank)); assert.equal(hand().classList.contains('is-selected'), false);
      assert.equal(JSON.stringify(d), snapshot, 'aucune mutation du duel');
    }
    if (id === 'chien-du-guet') continue;
    for (const site of sites) {
      await click(hand());
      const slot = document.querySelector(`[data-moba-entity="${site.id}"]`);
      await click(slot.matches('button') ? slot : slot.querySelector('button'));
      assert.equal(hand().classList.contains('is-selected'), false);
      assert.equal(JSON.stringify(d), snapshot, 'ni paiement, ni attachement, ni annonce');
    }
  }
}));
