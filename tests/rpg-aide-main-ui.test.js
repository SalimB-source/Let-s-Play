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

test('main classique : motifs précis, aucune dépense, puis ciblage et annulation visibles', async () => avecTable(async ({ vite, root, click }) => {
  const { default: Page } = await vite.ssrLoadModule('/src/games/RpgDuelPage.jsx');
  const { rpgNouveauDuel, rpgJouerCreature } = await vite.ssrLoadModule('/src/games/rpgDuel.js');
  const d = rpgNouveauDuel({ joueurDeck: [], sorcierDeck: [], modeMana: 'essai', joueurCouleurs: ['sable', 'eau'], sorcierCouleurs: ['sable'], lignes: true, pvp: true, rng: () => .99 });
  Object.assign(d, { tour: 'joueur', numeroTour: 10, phase: 'principale', premierTour: false, manaEssaiDemarre: true, mulliganFait: { joueur: true, sorcier: true } });
  for (const side of ['joueur', 'sorcier']) Object.assign(d[side], { or: 1, main: [], manaChoixEnAttente: false });
  d.joueur.main = ['jitte-d-amayas', 'lame-de-mer', 'chien-du-guet'];
  const intentions = [];
  const render = async seq => act(async () => root.render(React.createElement(Page, { pvp: { vue: structuredClone(d), seq, onIntention: async i => { intentions.push(i); return { ok: true }; }, onQuitter() {}, onAbandon() {} } })));
  const hand = id => document.querySelector(`.rpg-hand__card[data-card-id="${id}"]`);
  const aide = () => document.querySelector('.rpg-aide-main');
  await render(1);
  assert.equal(hand('jitte-d-amayas').getAttribute('aria-disabled'), 'true');
  assert.match(hand('jitte-d-amayas').getAttribute('aria-description'), /Or insuffisant : 1 \/ 2/);
  await click(hand('jitte-d-amayas'));
  assert.match(aide().textContent, /Or insuffisant : 1 \/ 2/);
  assert.equal(document.querySelector('.rpg-hand__card.is-targeting'), null);
  d.joueur.or = 100;
  await render(2);
  assert.match(aide().textContent, /Aucun porteur compatible/, 'motif recalculé après mise à jour réseau');
  await click(hand('lame-de-mer'));
  assert.match(aide().textContent, /Aucune cible valide/);
  d.joueur.main.push('chien-du-guet');
  const pose = rpgJouerCreature(d, 'joueur', 'chien-du-guet', null, { emplacement: 0 });
  assert.ok(pose.ok);
  d.flashCartes = []; d.flashCarteSeq = 0;
  await render(3);
  await click(hand('jitte-d-amayas'));
  assert.match(aide().textContent, /Choisissez une créature alliée à équiper/);
  assert.match(aide().textContent, /Touchez le vide pour annuler/);
  assert.equal(hand('jitte-d-amayas').getAttribute('aria-disabled'), null);
  assert.equal(document.querySelector('.rpg-battle').dataset.mainCiblage, 'true');
  assert.ok(document.querySelector(`[data-entity-id="${pose.entite.id}"].is-ciblable`));
  await click(document.querySelector('.card-table'));
  assert.equal(aide().textContent, '');
  assert.equal(document.querySelector('.rpg-battle').dataset.mainCiblage, undefined);
  assert.equal(intentions.length, 0, 'expliquer, sélectionner et annuler ne transmettent rien');
}));

for (const realCards of [false, true]) test(`MOBA : consultation sans jouer (${realCards ? 'rendu du jeu' : 'rendu simple'})`, async () => avecTable(async ({ vite, root, click }) => {
  const { default: Board } = await vite.ssrLoadModule('/src/games/RpgMobaBoard.jsx');
  const { rpgMobaNouveauDuel } = await vite.ssrLoadModule('/src/games/rpgMobaLocal.js');
  let d;
  const initialiser = () => (d = rpgMobaNouveauDuel({ joueurDeck: Array(30).fill('chien-du-guet'), sorcierDeck: Array(30).fill('chien-du-guet'), rng: () => .99 }));
  const { RPG_RENDU_MOBA } = await vite.ssrLoadModule('/src/games/RpgDuelPage.jsx');
  const props = { initialiser, onQuitter() {}, rendu: realCards ? RPG_RENDU_MOBA : null };
  await act(async () => root.render(React.createElement(Board, props)));
  await click(document.querySelector('.moba__mulligan .moba__primary'));
  d.joueur.or = 0; d.joueur.main = ['chien-du-guet'];
  await act(async () => root.render(React.createElement(Board, props)));
  const card = document.querySelector('.moba__hand .moba__card');
  assert.equal(card.disabled, false, 'reste focalisable pour consulter le motif');
  assert.equal(card.getAttribute('aria-disabled'), 'true');
  const snapshot = JSON.stringify(d);
  await click(card);
  assert.match(document.querySelector('.rpg-aide-main').textContent, /Or insuffisant : 0 \/ 2/);
  assert.equal(JSON.stringify(d), snapshot);
  d.joueur.or = 100;
  await act(async () => root.render(React.createElement(Board, props)));
  assert.equal(document.querySelector('.rpg-aide-main').textContent, '');
  await click(document.querySelector('.moba__hand .moba__card'));
  assert.match(document.querySelector('.rpg-aide-main').textContent, /Choisissez une case/);
  await click(document.querySelector('.moba__battlefield'));
  assert.equal(document.querySelector('.rpg-aide-main').textContent, '');
}));
