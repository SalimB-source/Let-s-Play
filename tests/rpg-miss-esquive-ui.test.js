import test from 'node:test';
import assert from 'node:assert/strict';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { renderToStaticMarkup } from 'react-dom/server';
import { JSDOM } from 'jsdom';
import { createServer } from 'vite';
import { signalMissCarte } from '../src/games/rpgDefenseVisuelle.js';

test('MISS : esquive sur la victime, raté inchangé, pas de MISS pour le seul Blocage', () => {
  const rate = { token: 42 };
  assert.equal(signalMissCarte(rate, null), rate);
  assert.equal(signalMissCarte(null, { blocage: 1 }), null);
  assert.deepEqual(signalMissCarte(null, { esquive: 2 }), { token: 'esquive-2', esquive: true });
  assert.deepEqual(signalMissCarte(rate, { esquive: 2 }), { token: 'esquive-2', esquive: true });
});

test('la face partagée Duel/PvP/Conquête affiche un seul MISS et distingue l’esquive du raté', async () => {
  const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error' });
  try {
    const { RPG_RENDU_MOBA } = await vite.ssrLoadModule('/src/games/RpgDuelPage.jsx');
    const entite = { id: 'fennec', carteId: 'fennec-des-decombres', atk: 3, pv: 1, pvMax: 1, ready: true };
    for (const cote of ['joueur', 'ennemi']) {
      for (const [props, texte] of [
        [{}, null],
        [{ defenseVisuelleFx: { blocage: 1 } }, null],
        [{ miss: { token: 1 } }, 'attaque ratée (MISS)'],
        [{ defenseVisuelleFx: { esquive: 2 } }, 'esquive réussie (MISS)'],
        [{ miss: { token: 1 }, defenseVisuelleFx: { esquive: 2 } }, 'esquive réussie (MISS)'],
      ]) {
        const dom = new JSDOM(renderToStaticMarkup(React.createElement(RPG_RENDU_MOBA.TableCard, { entite, cote, ...props })));
        try {
          const doc = dom.window.document;
          assert.equal(doc.querySelectorAll('.rpg-card__miss').length, texte ? 1 : 0);
          if (texte) {
            assert.equal(doc.querySelector('.rpg-card__miss').textContent, 'MISS');
            assert.ok(doc.querySelector('.rpg-card.is-miss'));
            assert.ok(doc.querySelector('.rpg-card').getAttribute('aria-label').includes(texte));
          }
        } finally { dom.window.close(); }
      }
    }
  } finally { await vite.close(); }
});

test('Conquête : le Fennec esquive le Viking, MISS sur le Fennec dans les deux rendus, même en mouvement réduit', async () => {
  const dom = new JSDOM('<!doctype html><div id="root"></div>', { url: 'http://localhost/', pretendToBeVisual: true });
  const keys = ['window', 'document', 'navigator', 'HTMLElement', 'Element', 'Node', 'requestAnimationFrame', 'cancelAnimationFrame', 'IS_REACT_ACT_ENVIRONMENT'];
  const anciens = Object.fromEntries(keys.map(key => [key, Object.getOwnPropertyDescriptor(globalThis, key)]));
  Object.assign(globalThis, { window: dom.window, document: dom.window.document, HTMLElement: dom.window.HTMLElement, Element: dom.window.Element, Node: dom.window.Node, requestAnimationFrame: dom.window.requestAnimationFrame.bind(dom.window), cancelAnimationFrame: dom.window.cancelAnimationFrame.bind(dom.window), IS_REACT_ACT_ENVIRONMENT: true });
  Object.defineProperty(globalThis, 'navigator', { value: dom.window.navigator, configurable: true });
  let reduites = false;
  dom.window.matchMedia = () => ({ matches: reduites, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
  dom.window.HTMLMediaElement.prototype.play = () => Promise.resolve();
  dom.window.HTMLMediaElement.prototype.pause = () => {};
  dom.window.HTMLMediaElement.prototype.load = () => {};
  const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error' });
  let root;
  try {
    const { default: Board } = await vite.ssrLoadModule('/src/games/RpgMobaBoard.jsx');
    const { RPG_RENDU_MOBA } = await vite.ssrLoadModule('/src/games/RpgDuelPage.jsx');
    const local = await vite.ssrLoadModule('/src/games/rpgMobaLocal.js');
    const moteur = await vite.ssrLoadModule('/src/games/rpgDuel.js');
    root = createRoot(document.getElementById('root'));
    for (const rendu of [RPG_RENDU_MOBA, null]) for (const reduit of [false, true]) {
      reduites = reduit;
      let d;
      const initialiser = () => (d = local.rpgMobaNouveauDuel({ joueurDeck: Array(30).fill('fennec-des-decombres'), sorcierDeck: Array(30).fill('guerrier-au-bouclier-rond'), rng: () => .99 }));
      const props = { initialiser, onQuitter() {}, rendu, sonActif: false, key: `${Boolean(rendu)}-${reduit}` };
      const render = () => act(async () => root.render(React.createElement(Board, props)));
      await render();
      await act(async () => document.querySelector('.moba__mulligan .moba__primary').click());
      Object.assign(d, { tour: 'joueur', numeroTour: 10, premierTour: false });
      for (const camp of ['joueur', 'sorcier']) Object.assign(d[camp], { or: 100, main: [], manaChoixEnAttente: false });
      d.joueur.main = ['fennec-des-decombres'];
      const f = local.rpgMobaJouerCreature(d, 'joueur', 'fennec-des-decombres', 'left', 0).entite;
      d.tour = 'sorcier'; d.sorcier.main = ['guerrier-au-bouclier-rond'];
      const v = local.rpgMobaJouerCreature(d, 'sorcier', 'guerrier-au-bouclier-rond', 'left', 0).entite;
      assert.ok(f && v);
      Object.assign(f, { ready: true, malInvocation: false }); d.tour = 'joueur';
      await render();
      assert.equal(document.querySelectorAll('.rpg-card__miss').length, 0);
      let jet = 0;
      moteur.rpgReglerHasard(d, () => [.01, .99, .01][jet++] ?? .99);
      assert.ok(local.rpgMobaDeclarerAttaqueIndividuelle(d, 'joueur', f.id, v.id).ok);
      assert.ok(local.rpgMobaResoudreAttaqueIndividuelle(d, 'joueur').ok);
      await render();
      const fennec = () => document.querySelector(`[data-moba-entity="${f.id}"]`);
      const miss = fennec().querySelector('.rpg-card__miss');
      assert.ok(miss, `MISS après esquive, rendu partagé=${Boolean(rendu)}, mouvement réduit=${reduit}`);
      assert.equal(miss.textContent, 'MISS');
      assert.equal(document.querySelector(`[data-moba-entity="${v.id}"] .rpg-card__miss`), null, 'Blocage seul ne montre pas MISS');
      assert.equal(f.pv, 1); assert.equal(v.pv, 2);
      await render();
      assert.equal(fennec().querySelector('.rpg-card__miss'), miss, 'un rendu ne rejoue pas une ancienne esquive');
      await act(async () => { await new Promise(resolve => setTimeout(resolve, 1450)); });
      assert.equal(fennec().querySelector('.rpg-card__miss'), null, 'le signal expire');
      await render();
      assert.equal(fennec().querySelector('.rpg-card__miss'), null, 'pas de rejeu après expiration');
    }
  } finally {
    if (root) await act(async () => root.unmount());
    await vite.close(); dom.window.close();
    for (const [key, ancien] of Object.entries(anciens)) { if (ancien) Object.defineProperty(globalThis, key, ancien); else delete globalThis[key]; }
  }
});
