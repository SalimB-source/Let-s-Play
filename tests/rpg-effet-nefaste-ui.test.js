import test from 'node:test';
import assert from 'node:assert/strict';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { JSDOM } from 'jsdom';
import { createServer } from 'vite';

test('le voile rouge attend la disparition du flash et se rejoue sans effet ancien', async () => {
  const dom = new JSDOM('<!doctype html><div id="root"></div>', { url: 'http://localhost/', pretendToBeVisual: true });
  const keys = ['window', 'document', 'navigator', 'HTMLElement', 'Element', 'Node', 'IS_REACT_ACT_ENVIRONMENT'];
  const old = Object.fromEntries(keys.map(key => [key, Object.getOwnPropertyDescriptor(globalThis, key)]));
  Object.assign(globalThis, { window: dom.window, document: dom.window.document, HTMLElement: dom.window.HTMLElement, Element: dom.window.Element, Node: dom.window.Node, IS_REACT_ACT_ENVIRONMENT: true });
  Object.defineProperty(globalThis, 'navigator', { value: dom.window.navigator, configurable: true });
  dom.window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
  const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error' });
  let root;
  try {
    const { useFlashCartes } = await vite.ssrLoadModule('/src/games/RpgFlashCarte.jsx');
    const { useEffetsNefastes, RpgEffetNefaste } = await vite.ssrLoadModule('/src/games/RpgEffetNefaste.jsx');
    function Plateau({ duel, session }) {
      const flash = useFlashCartes(duel, session);
      const effets = useEffetsNefastes(duel, session, flash);
      return React.createElement('div', { 'data-flash': flash?.id ?? '' },
        ...['a', 'b'].map(id => React.createElement('div', { key: id, 'data-id': id }, React.createElement(RpgEffetNefaste, { token: effets[id] }))));
    }
    root = createRoot(document.getElementById('root'));
    const render = async (duel, session = 'pvp') => act(async () => root.render(React.createElement(Plateau, { duel, session })));
    const voile = id => document.querySelector(`[data-id="${id}"] .rpg-effet-nefaste`);
    const base = { flashCarteSeq: 0, combatAnimationSeq: 0, joueur: { creatures: [{ id: 'a', carteId: 'chien-du-guet', atk: 2, def: 4, pv: 4 }] }, sorcier: { creatures: [{ id: 'b', carteId: 'chien-du-guet', atk: 2, def: 4, pv: 4 }] } };
    await render(base);
    const suivant = structuredClone(base);
    suivant.joueur.creatures[0].pv = 3; suivant.joueur.creatures[0].def = 3;
    suivant.sorcier.creatures[0].gelToursRestants = 1;
    suivant.flashCarteSeq = 1; suivant.flashCartes = [{ id: 1, type: 'activation', carteId: 'salem' }];
    suivant.combatAnimationSeq = 1; suivant.combatAnimations = [{ id: 1, type: 'impact-effet-nefaste', entityId: 'a', recus: 1 }];
    await render(suivant);
    assert.equal(document.querySelector('[data-flash]').dataset.flash, '1');
    assert.equal(voile('a'), null); assert.equal(voile('b'), null);
    await act(async () => { await new Promise(resolve => setTimeout(resolve, 1050)); });
    assert.equal(document.querySelector('[data-flash]').dataset.flash, '');
    assert.ok(voile('a')); assert.ok(voile('b'));
    await act(async () => { await new Promise(resolve => setTimeout(resolve, 700)); });
    assert.equal(voile('a'), null); assert.equal(voile('b'), null);
    await render(structuredClone(suivant));
    assert.equal(voile('a'), null, 'la vue clonée ne rejoue pas un ancien événement');
    const aNouveau = structuredClone(suivant); aNouveau.sorcier.creatures[0].empecheAttaqueToursRestants = 2;
    await render(aNouveau); assert.ok(voile('b'));
    await render(structuredClone(aNouveau), 'nouvelle-partie');
    assert.equal(voile('b'), null, 'la nouvelle session efface le voile et ses minuteries');
  } finally {
    if (root) await act(async () => root.unmount());
    await vite.close(); dom.window.close();
    for (const [key, descriptor] of Object.entries(old)) { if (descriptor) Object.defineProperty(globalThis, key, descriptor); else delete globalThis[key]; }
  }
});
