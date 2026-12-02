import test from 'node:test';
import assert from 'node:assert/strict';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { JSDOM } from 'jsdom';
import { createServer } from 'vite';

async function contexte(fn) {
  const dom = new JSDOM('<!doctype html><div id="root"></div>', { url: 'http://localhost/', pretendToBeVisual: true });
  const keys = ['window', 'document', 'navigator', 'HTMLElement', 'Element', 'Node', 'requestAnimationFrame', 'cancelAnimationFrame', 'IS_REACT_ACT_ENVIRONMENT'];
  const anciens = Object.fromEntries(keys.map(key => [key, Object.getOwnPropertyDescriptor(globalThis, key)]));
  Object.assign(globalThis, { window: dom.window, document: dom.window.document, HTMLElement: dom.window.HTMLElement, Element: dom.window.Element, Node: dom.window.Node, requestAnimationFrame: dom.window.requestAnimationFrame.bind(dom.window), cancelAnimationFrame: dom.window.cancelAnimationFrame.bind(dom.window), IS_REACT_ACT_ENVIRONMENT: true });
  Object.defineProperty(globalThis, 'navigator', { value: dom.window.navigator, configurable: true });
  dom.window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
  dom.window.HTMLMediaElement.prototype.play = () => Promise.resolve();
  dom.window.HTMLMediaElement.prototype.pause = () => {};
  dom.window.HTMLMediaElement.prototype.load = () => {};
  const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error' });
  const root = createRoot(document.getElementById('root'));
  try { await fn({ vite, root, dom }); } finally {
    await act(async () => root.unmount());
    await vite.close(); dom.window.close();
    for (const [key, descriptor] of Object.entries(anciens)) { if (descriptor) Object.defineProperty(globalThis, key, descriptor); else delete globalThis[key]; }
  }
}

test('paiement : son unique, dédoublonnage PvP, nouvelle session et animations réduites', async () => {
  await contexte(async ({ vite, root, dom }) => {
    const { useRpgPrixPv } = await vite.ssrLoadModule('/src/games/useRpgPrixPv.js');
    const sons = [];
    function Vue({ duel, session = 'partie', actif = true }) {
      const flash = useRpgPrixPv(duel, session, actif, nom => sons.push(nom));
      return React.createElement('div', { 'data-flash': flash ?? '' });
    }
    const render = (duel, session, actif) => act(async () => root.render(React.createElement(Vue, { duel, session, actif })));
    let d = { joueur: { prixPvPayes: 3 }, sorcier: {} };
    await render(d);
    assert.deepEqual(sons, [], 'pas de rejeu de l’historique');
    d.joueur.prixPvPayes++;
    await render(d);
    assert.deepEqual(sons, ['degats']);
    const token = document.querySelector('[data-flash]').dataset.flash;
    assert.ok(token);
    await render(structuredClone(d));
    assert.deepEqual(sons, ['degats'], 'la vue clonée ne rejoue pas le son');
    assert.equal(document.querySelector('[data-flash]').dataset.flash, token);
    d.sorcier.prixPvPayes = 20;
    await render(d);
    assert.equal(sons.length, 1, 'aucun signal pour un paiement adverse');
    dom.window.matchMedia = () => ({ matches: true });
    d.joueur.prixPvPayes++;
    await render(d);
    assert.equal(sons.length, 2, 'le son reste actif en mode réduit');
    assert.notEqual(document.querySelector('[data-flash]').dataset.flash, token);
    await render(d, 'autre-partie');
    assert.equal(document.querySelector('[data-flash]').dataset.flash, '');
    assert.equal(sons.length, 2);
  });
});

test('PvP : payer puis être soigné entre deux vues montre la vignette sans impact de dégâts', async () => {
  await contexte(async ({ vite, root }) => {
    const { default: Page } = await vite.ssrLoadModule('/src/games/RpgDuelPage.jsx');
    const moteur = await vite.ssrLoadModule('/src/games/rpgDuel.js');
    const { rpgPvpVue } = await vite.ssrLoadModule('/src/games/rpgPvp.js');
    const d = moteur.rpgNouveauDuel({ joueurDeck: [], sorcierDeck: [], pvp: true });
    Object.assign(d, { numeroTour: 10, premierTour: false, mulliganFait: { joueur: true, sorcier: true } });
    d.joueur.or = 20; d.joueur.main = ['momie-de-lin'];
    const pose = moteur.rpgJouerCreature(d, 'joueur', 'momie-de-lin');
    assert.ok(pose.ok, JSON.stringify(pose));
    Object.assign(pose.entite, { malInvocation: false, ready: true });
    const render = seq => act(async () => root.render(React.createElement(Page, { pvp: { vue: rpgPvpVue(d, 'joueur'), seq, code: 'PRIX', onQuitter() {} } })));
    await render(1);
    assert.equal(document.querySelector('.rpg-prix-pv-vignette'), null);
    assert.ok(moteur.rpgActiverCapacite(d, 'joueur', pose.entite.id).ok);
    d.joueur.pv = 25; // Le soin arrive avant le prochain rendu, pas après le flash.
    await render(2);
    assert.ok(document.querySelector('.rpg-prix-pv-vignette'));
    assert.equal(document.querySelector('.card-table').dataset.screenImpact, undefined);
    assert.equal(d.joueur.degatsRecus, 0);
    await act(async () => new Promise(resolve => setTimeout(resolve, 950)));
    assert.equal(document.querySelector('.rpg-prix-pv-vignette'), null);
    await render(3);
    assert.equal(document.querySelector('.rpg-prix-pv-vignette'), null, 'pas de rejeu à la synchronisation suivante');
  });
});

test('Conquête : la présentation d’un paiement reste indépendante des PV de voie', async () => {
  await contexte(async ({ vite, root }) => {
    const { default: Board } = await vite.ssrLoadModule('/src/games/RpgMobaBoard.jsx');
    const local = await vite.ssrLoadModule('/src/games/rpgMobaLocal.js');
    let d;
    const sons = [];
    const props = { initialiser: () => (d = local.rpgMobaNouveauDuel({ joueurDeck: Array(30).fill('chien-du-guet'), sorcierDeck: Array(30).fill('chien-du-guet'), rng: () => .5 })), onQuitter() {}, onPlaySfx: nom => sons.push(nom), sonActif: false };
    const render = () => act(async () => root.render(React.createElement(Board, props)));
    await render();
    await act(async () => document.querySelector('.moba__mulligan .moba__primary').click());
    d.joueur.or = 30; d.numeroTour = 10; d.premierTour = false;
    const voie = d.moba.lanes.find(lane => lane.id === 'right');
    const pvAvant = voie.hp.joueur;
    // État de présentation : ne pas réactiver les anciens sorts transférés
    // aux créatures, dont le coût en voie reste volontairement interdit.
    const { rpgNoterPrixPv } = await vite.ssrLoadModule('/src/games/rpgPrixPv.js');
    rpgNoterPrixPv(d, 'joueur', 3);
    assert.equal(voie.hp.joueur, pvAvant, 'le signal ne prélève aucun coût');
    const avant = sons.filter(nom => nom === 'degats').length;
    await render();
    assert.equal(d.joueur.prixPvPayes, 3);
    assert.equal(d.joueur.degatsRecus, 0);
    assert.ok(document.querySelector('.rpg-prix-pv-vignette'));
    assert.equal(sons.filter(nom => nom === 'degats').length, avant + 1);
  });
});
