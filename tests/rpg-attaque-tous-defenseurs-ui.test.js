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
  dom.window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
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

test('PvP : le vrai bouton attaque le Défenseur puis reprend la vague après la réponse adverse', async () => avecTable(async ({ vite, root, click }) => {
  const { default: Page } = await vite.ssrLoadModule('/src/games/RpgDuelPage.jsx');
  const { rpgNouveauDuel, rpgJouerCreature, rpgReglerHasard } = await vite.ssrLoadModule('/src/games/rpgDuel.js');
  const { rpgPvpAppliquer } = await vite.ssrLoadModule('/src/games/rpgPvp.js');
  const d = rpgNouveauDuel({ joueurDeck: [], sorcierDeck: [], modeMana: 'essai', joueurCouleurs: ['sable'], sorcierCouleurs: ['sable'], lignes: true, pvp: true, rng: () => .99 });
  Object.assign(d, { tour: 'joueur', numeroTour: 10, phase: 'principale', premierTour: false, manaEssaiDemarre: true, mulliganFait: { joueur: true, sorcier: true } });
  for (const side of ['joueur', 'sorcier']) Object.assign(d[side], { or: 100, main: [], manaChoixEnAttente: false });
  const poser = (side, slot) => {
    d.tour = side; d[side].invocationNormaleJouee = false; d[side].main.push('chien-du-guet');
    const r = rpgJouerCreature(d, side, 'chien-du-guet', null, { emplacement: slot }); assert.ok(r.ok, JSON.stringify(r));
    Object.assign(r.entite, { ready: true, malInvocation: false, tourPose: 0, esquive: false });
    return r.entite;
  };
  const a = poser('joueur', 0), b = poser('joueur', 1), garde = poser('sorcier', 0);
  Object.assign(garde, { defenseurAccorde: true, atk: 0, pv: 1, def: 1, pvMax: 1 }); d.tour = 'joueur';
  rpgReglerHasard(d, () => .99);
  let seq = 1;
  const intentions = [];
  const onIntention = async intention => {
    intentions.push(intention);
    assert.ok(rpgPvpAppliquer(d, 'joueur', intention).ok);
    return { ok: true, etat: structuredClone(d), seq: ++seq };
  };
  const render = () => act(async () => root.render(React.createElement(Page, { pvp: { vue: structuredClone(d), seq, onIntention, onQuitter() {}, onAbandon() {} } })));
  await render();
  await click(document.querySelector('.rpg-btn--attaque-tous'));
  assert.equal(intentions.length, 1);
  assert.equal(intentions[0].cibleId, garde.id);
  assert.deepEqual(intentions[0].attaquants, [a.id]);
  await render(); assert.equal(intentions.length, 1, 'attendre la réponse, pas deux déclarations simultanées');
  assert.ok(rpgPvpAppliquer(d, 'sorcier', { type: 'bloquer', blocages: {} }).ok);
  seq++;
  await render();
  assert.equal(intentions.length, 2);
  assert.deepEqual(intentions[1].attaquants, [b.id]);
  assert.equal(intentions[1].cibleId, null, 'le Défenseur mort ne reste pas une cible figée');
}));

test('Conquête : le vrai bouton reste présent et déclare une attaque sur le Défenseur', async () => avecTable(async ({ vite, root, click }) => {
  const { default: Board } = await vite.ssrLoadModule('/src/games/RpgMobaBoard.jsx');
  const { RPG_RENDU_MOBA } = await vite.ssrLoadModule('/src/games/RpgDuelPage.jsx');
  const local = await vite.ssrLoadModule('/src/games/rpgMobaLocal.js');
  let d;
  const initialiser = () => (d = local.rpgMobaNouveauDuel({ joueurDeck: Array(30).fill('chien-du-guet'), sorcierDeck: Array(30).fill('chien-du-guet'), rng: () => .99 }));
  const props = { initialiser, rendu: RPG_RENDU_MOBA, onQuitter() {}, sonActif: false };
  const render = () => act(async () => root.render(React.createElement(Board, props)));
  await render(); await click(document.querySelector('.moba__mulligan .moba__primary'));
  Object.assign(d, { tour: 'joueur', numeroTour: 10, phase: 'principale', premierTour: false });
  for (const side of ['joueur', 'sorcier']) Object.assign(d[side], { or: 100, main: [], manaChoixEnAttente: false });
  const poser = (side, slot) => {
    d.tour = side; d.moba.creaturesJouees[side] = false; d[side].invocationNormaleJouee = false; d[side].main.push('chien-du-guet');
    const r = local.rpgMobaJouerCreature(d, side, 'chien-du-guet', 'left', slot); assert.ok(r.ok, JSON.stringify(r));
    Object.assign(r.entite, { ready: true, malInvocation: false, tourPose: 0 }); return r.entite;
  };
  const a = poser('joueur', 0); poser('joueur', 1);
  const garde = poser('sorcier', 0); garde.defenseurAccorde = true; d.tour = 'joueur';
  await render(); await click(document.querySelector('.moba__attack-all'));
  assert.deepEqual(d.combatDeclare.attaquants, [a.id]);
  assert.equal(d.combatDeclare.cibleIndividuelle.cibleId, garde.id);
  assert.equal(d.fenetreReponse, true);
}));
