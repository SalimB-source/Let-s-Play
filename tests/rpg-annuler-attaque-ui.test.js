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

for (const mobile of [true, false]) test(`annulation sans bouton : ${mobile ? 'mobile' : 'PC'}`, async () => avecTable(async ({ vite, root, click }) => {
  window.matchMedia = query => ({ matches: mobile ? query.includes('coarse') : query.includes('hover'), addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
  const { default: Page } = await vite.ssrLoadModule('/src/games/RpgDuelPage.jsx');
  const { rpgNouveauDuel, rpgJouerCreature } = await vite.ssrLoadModule('/src/games/rpgDuel.js');
  const d = rpgNouveauDuel({ joueurDeck: [], sorcierDeck: [], modeMana: 'essai', joueurCouleurs: ['sable'], sorcierCouleurs: ['sable'], lignes: true, pvp: true, rng: () => .99 });
  Object.assign(d, { tour: 'joueur', numeroTour: 10, phase: 'principale', premierTour: false, manaEssaiDemarre: true, mulliganFait: { joueur: true, sorcier: true } });
  let attaquant, ennemi;
  for (const side of ['joueur', 'sorcier']) {
    Object.assign(d[side], { or: 100, main: ['chien-du-guet'], manaChoixEnAttente: false });
    d.tour = side;
    const r = rpgJouerCreature(d, side, 'chien-du-guet', null, { emplacement: 0 });
    assert.ok(r.ok);
    Object.assign(r.entite, { ready: true, malInvocation: false, tourPose: 0 });
    if (side === 'joueur') attaquant = r.entite;
    else ennemi = r.entite;
  }
  d.tour = 'joueur';
  const intentions = [];
  await act(async () => root.render(React.createElement(Page, { pvp: { vue: structuredClone(d), seq: 1, onIntention: async i => { intentions.push(i); return { ok: true }; }, onQuitter() {}, onAbandon() {} } })));
  const carte = () => document.querySelector(`[data-entity-id="${attaquant.id}"]`);
  const selectionner = async () => {
    await click(carte());
    const commande = document.querySelector('.rpg-card__effet-menu:not([data-sortie]) [aria-label="Attaquer"]');
    if (commande) await click(commande);
    assert.ok(carte().classList.contains('is-selected'), 'attaque en cours de sélection');
    assert.equal(document.querySelector('.rpg-btn--attaque-tous'), null, 'la phase de ciblage est ouverte');
    assert.equal(document.querySelector('.rpg-btn--cancel-attack'), null, 'aucun bouton d’annulation sur PC ni mobile');
  };
  const verifierAnnulation = () => {
    assert.equal(carte().classList.contains('is-selected'), false, 'créature désélectionnée');
    assert.ok(document.querySelector('.rpg-btn--attaque-tous'), 'le ciblage est fermé, pas seulement vidé');
    assert.equal(intentions.length, 0, 'annuler ne déclare aucune attaque');
  };

  await selectionner();
  await click(carte().querySelector('img'));
  verifierAnnulation();

  for (const selecteur of ['.card-table', '.card-row--equipe', '.card-row--ennemi .rpg-creature-slot.is-empty .rpg-creature-slot__numero', '.card-row--equipe .rpg-creature-slot.is-empty']) {
    await selectionner();
    await click(document.querySelector(selecteur));
    verifierAnnulation();
  }

  await selectionner();
  await act(async () => window.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'z', bubbles: true, cancelable: true })));
  verifierAnnulation();

  // Les vrais contrôles ne sont pas du vide, même lorsqu'ils sont désactivés.
  await selectionner();
  await act(async () => document.querySelector('.rpg-btn--endturn').dispatchEvent(new window.MouseEvent('click', { bubbles: true })));
  assert.ok(carte().classList.contains('is-selected'));
  assert.equal(intentions.length, 0);

  // Une cible légale continue de déclarer l’attaque, sans être avalée par le
  // gestionnaire de vide qui reçoit aussi l’événement par propagation.
  await click(document.querySelector(`[data-entity-id="${ennemi.id}"] img`));
  assert.equal(intentions.length, 1);
  assert.equal(intentions[0].type, 'attaquer');
  assert.equal(intentions[0].cibleId, ennemi.id);
}));
