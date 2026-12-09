import test from 'node:test';
import assert from 'node:assert/strict';
import React, { act, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import { JSDOM } from 'jsdom';
import { createServer } from 'vite';

test('pièces : ancrage, victimes retirées, piles, PvP, préférences et nettoyage', async () => {
  const dom = new JSDOM('<div id="root"></div>', { url: 'http://localhost/', pretendToBeVisual: true });
  const keys = ['window', 'document', 'navigator', 'HTMLElement', 'IS_REACT_ACT_ENVIRONMENT'];
  const avant = Object.fromEntries(keys.map(k => [k, Object.getOwnPropertyDescriptor(globalThis, k)]));
  Object.assign(globalThis, { window: dom.window, document: dom.window.document, HTMLElement: dom.window.HTMLElement, IS_REACT_ACT_ENVIRONMENT: true });
  Object.defineProperty(globalThis, 'navigator', { value: dom.window.navigator, configurable: true });
  dom.window.matchMedia = () => ({ matches: false });
  dom.window.HTMLElement.prototype.getBoundingClientRect = function () {
    const [left, top, width, height] = (this.dataset.rect ?? '0,0,0,0').split(',').map(Number);
    return { left, top, width, height, right: left + width, bottom: top + height };
  };
  const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error' });
  const root = createRoot(document.getElementById('root'));
  try {
    const { GainsOr, useRpgGainsOr, positionGainOr, mesurerSourcesOr, destinationGainOr } = await vite.ssrLoadModule('/src/games/RpgGainsOr.jsx');
    const { writeRpgReducedPref, writeRpgVitessePref } = await vite.ssrLoadModule('/src/games/rpgAnimations.js');
    const sons = [];
    const jouerSfx = (...args) => sons.push(args);
    function Essai({ duel, actif = true, session = 'pvp:1', visible = true }) {
      const rootRef = useRef(null);
      const pieces = useRpgGainsOr({ duel, actif, session, rootRef, jouerSfx });
      return React.createElement('main', { ref: rootRef },
        React.createElement('span', { 'data-or-cote': 'joueur', 'data-rect': '80,600,40,40' }),
        React.createElement('span', { 'data-or-cote': 'sorcier', 'data-rect': '180,120,40,40' }),
        visible && React.createElement('button', { 'data-entity-id': 'victime', 'data-rect': '240,300,80,100' }),
        React.createElement(GainsOr, { pieces }));
    }
    const render = async (duel, options = {}) => act(async () => root.render(React.createElement(Essai, { duel, ...options })));
    const d = { numeroTour: 1, tour: 'joueur', gainsOr: 1, animationsOr: [] };
    await render(d, { actif: false }); assert.equal(sons.length, 0);
    await render(d);
    let coins = () => [...document.querySelectorAll('.rpg-gain-or')];
    assert.equal(sons.length, 1); assert.equal(coins().length, 1);
    assert.equal(coins()[0].style.left, '100px'); assert.equal(coins()[0].style.top, '596px');
    assert.equal(coins()[0].style.getPropertyValue('--or-duree'), '1050ms');
    assert.equal(coins()[0].closest('.rpg-gains-or').parentElement, document.body, 'portal hors du plateau');
    // Mutation du duel local, mais la victime n’existe plus lors du rendu.
    d.gainsOr = 2; d.animationsOr.push({ id: 2, montant: 1, cote: 'joueur', cause: 'sacrifice', origine: { type: 'creature', cote: 'joueur', entiteId: 'victime' } });
    await render(d, { visible: false });
    assert.equal(sons.length, 2); assert.equal(coins().length, 2);
    const mort = document.querySelector('[data-or-source="victime"]');
    assert.equal(mort.style.left, '280px'); assert.equal(mort.style.top, '296px');
    assert.equal(mort.dataset.orTrajet, 'compteur');
    assert.equal(mort.style.getPropertyValue('--or-dx'), '-180px');
    assert.equal(mort.style.getPropertyValue('--or-dy'), '339px');
    assert.deepEqual(destinationGainOr(document.querySelector('main'), { cote: 'sorcier', origine: { type: 'creature' } }), { x: 200, y: 155 });
    assert.equal(destinationGainOr(document.querySelector('main'), { cote: 'joueur', origine: { type: 'coffre' } }), null);
    assert.equal(destinationGainOr(document.createElement('div'), { cote: 'joueur', origine: { type: 'creature' } }), null);

    await render(structuredClone(d), { visible: false });
    assert.equal(sons.length, 2); assert.equal(coins().length, 2, 'snapshot identique sans rejeu');
    await render(d, { actif: false }); assert.equal(coins().length, 0, 'désactivation immédiate');
    d.numeroTour = 3; d.gainsOr = 3;
    d.animationsOr.push({ id: 3, cote: 'sorcier', montant: 2, cause: 'tour', origine: { type: 'coffre', cote: 'sorcier' } });
    await render(d); assert.equal(coins().length, 0, 'aucun rattrapage à la réactivation');
    writeRpgReducedPref(true);
    d.gainsOr = 4; d.animationsOr.push({ ...d.animationsOr[1], id: 4 });
    await render(d);
    assert.equal(sons.length, 3, 'mouvement réduit sans couper le son');
    assert.ok(coins()[0].classList.contains('is-reduced'));
    assert.equal(coins()[0].style.left, '200px');
    await render(d, { session: 'pvp:2' }); assert.equal(coins().length, 0, 'changement de partie nettoyé');
    assert.equal(sons.length, 3, 'aucun rejeu historique');
    writeRpgReducedPref(false); writeRpgVitessePref(.5);
    d.gainsOr = 5; d.animationsOr.push({ ...d.animationsOr[1], id: 5 });
    await render(d, { session: 'pvp:2' });
    assert.equal(coins()[0].style.getPropertyValue('--or-duree'), '525ms');
    await act(async () => new Promise(resolve => setTimeout(resolve, 610)));
    assert.equal(coins().length, 0, 'expiration des pièces et minuteurs');
    // Sources sans rendu préalable : case MOBA ou classique exacte.
    const plateau = document.createElement('div');
    plateau.innerHTML = '<div data-entites-pile="cache autre" data-rect="40,200,80,90"></div><div data-moba-lane="left" data-moba-side="sorcier" data-moba-slot="2" data-rect="400,300,80,100"></div><div class="rpg-creature-slots--joueur"><div data-creature-slot="3" data-rect="60,400,80,100"></div></div>';
    assert.deepEqual(mesurerSourcesOr(plateau).get('cache'), { x: 80, y: 196 });
    assert.deepEqual(positionGainOr(plateau, { origine: { type: 'creature', entiteId: 'cache' } }), { x: 80, y: 196 });
    assert.deepEqual(positionGainOr(plateau, { origine: { type: 'creature', cote: 'sorcier', mobaLane: 'left', mobaSlot: 2 } }), { x: 440, y: 296 });
    assert.deepEqual(positionGainOr(plateau, { origine: { type: 'creature', cote: 'joueur', emplacement: 2 } }), { x: 100, y: 396 });
  } finally {
    await act(async () => root.unmount());
    await vite.close(); dom.window.close();
    for (const [key, descriptor] of Object.entries(avant)) { if (descriptor) Object.defineProperty(globalThis, key, descriptor); else delete globalThis[key]; }
  }
});
