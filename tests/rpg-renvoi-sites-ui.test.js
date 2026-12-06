import test from 'node:test';
import assert from 'node:assert/strict';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { JSDOM } from 'jsdom';
import { createServer } from 'vite';

test('Conquête : Courant de retour ne propose ni Structure ni Site éveillé dans les deux rendus', async () => {
  const dom = new JSDOM('<!doctype html><div id="root"></div>', { url: 'http://localhost/', pretendToBeVisual: true });
  const keys = ['window', 'document', 'navigator', 'HTMLElement', 'Element', 'Node', 'requestAnimationFrame', 'cancelAnimationFrame', 'IS_REACT_ACT_ENVIRONMENT'];
  const anciens = Object.fromEntries(keys.map(key => [key, Object.getOwnPropertyDescriptor(globalThis, key)]));
  Object.assign(globalThis, { window: dom.window, document: dom.window.document, HTMLElement: dom.window.HTMLElement, Element: dom.window.Element, Node: dom.window.Node, requestAnimationFrame: dom.window.requestAnimationFrame.bind(dom.window), cancelAnimationFrame: dom.window.cancelAnimationFrame.bind(dom.window), IS_REACT_ACT_ENVIRONMENT: true });
  Object.defineProperty(globalThis, 'navigator', { value: dom.window.navigator, configurable: true });
  dom.window.matchMedia = () => ({ matches: true, addEventListener() {}, removeEventListener() {} });
  const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error' });
  let root;
  try {
    const { default: Board } = await vite.ssrLoadModule('/src/games/RpgMobaBoard.jsx');
    const { RPG_RENDU_MOBA } = await vite.ssrLoadModule('/src/games/RpgDuelPage.jsx');
    const e = await vite.ssrLoadModule('/src/games/rpgMobaLocal.js');
    let d;
    const props = { initialiser: () => (d = e.rpgMobaNouveauDuel({ joueurDeck: Array(30).fill('chien-du-guet'), sorcierDeck: Array(30).fill('chien-du-guet'), rng: () => .99 })), rendu: null, onQuitter() {}, sonActif: false };
    root = createRoot(document.getElementById('root'));
    const render = () => act(async () => root.render(React.createElement(Board, props)));
    const click = async el => { assert.ok(el); assert.equal(el.disabled, false); await act(async () => el.dispatchEvent(new dom.window.MouseEvent('click', { bubbles: true }))); };
    await render();
    await click(document.querySelector('.moba__mulligan .moba__primary'));
    Object.assign(d, { numeroTour: 10, premierTour: false });
    const poser = (id, lane, slot) => {
      d.tour = 'sorcier'; d.sorcier.or = 100; d.sorcier.main = [id]; d.moba.creaturesJouees.sorcier = false;
      const r = e.rpgMobaJouerCreature(d, 'sorcier', id, lane, slot);
      assert.ok(r.ok, JSON.stringify(r)); return r.entite;
    };
    const structure = poser('echoppe-des-dinars', 'left', 0);
    const site = poser('forge-des-rois-cendres', 'left', 1);
    Object.assign(site, { siteEveille: true, pv: 8, pvMax: 8, def: 8, indestructible: false, heures: null });
    const creature = poser('chien-du-guet', 'right', 0);
    d.tour = 'joueur'; d.joueur.manaChoixEnAttente = false; d.joueur.or = 100; d.joueur.main = ['courant-de-retour']; d.sorcier.main = [];
    await render();
    // Laisser se terminer le flash de pose du Site, qui bloque les clics.
    await act(async () => { await new Promise(resolve => setTimeout(resolve, 1700)); });
    await click([...document.querySelectorAll('.moba__card')].find(el => el.textContent.includes('Courant de retour')));
    for (const rendu of [null, RPG_RENDU_MOBA]) {
      props.rendu = rendu; await render();
      for (const entite of [structure, site]) {
        const position = document.querySelector(`[data-moba-entity="${entite.id}"]`);
        assert.ok(position, `${entite.carteId} reste sur le plateau`);
        assert.equal(position.hasAttribute('data-rpg-guide-cible'), false);
        const bouton = position.matches('button') ? position : position.querySelector('button.moba__slot');
        assert.ok(bouton);
        assert.equal(bouton.disabled, true);
        assert.doesNotMatch(bouton.getAttribute('aria-label'), /cible de magie/);
      }
      const position = document.querySelector(`[data-moba-entity="${creature.id}"]`);
      assert.equal(position.getAttribute('data-rpg-guide-cible'), 'true', 'la créature reste proposée au renvoi');
    }
    assert.ok(e.rpgMobaPlacementCoherent(d));
  } finally {
    if (root) await act(async () => root.unmount());
    await vite.close(); dom.window.close();
    for (const [key, descriptor] of Object.entries(anciens)) { if (descriptor) Object.defineProperty(globalThis, key, descriptor); else delete globalThis[key]; }
  }
});
