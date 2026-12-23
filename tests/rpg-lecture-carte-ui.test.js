import test from 'node:test';
import assert from 'node:assert/strict';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { JSDOM } from 'jsdom';
import { createServer } from 'vite';

test('les règles courtes restent complètes ; le ? fonctionne au clic, au clavier et change de carte sans rester ouvert', async () => {
  const dom = new JSDOM('<!doctype html><div id="root"></div>', { pretendToBeVisual: true });
  const keys = ['window', 'document', 'HTMLElement', 'IS_REACT_ACT_ENVIRONMENT'];
  const anciens = Object.fromEntries(keys.map(key => [key, Object.getOwnPropertyDescriptor(globalThis, key)]));
  Object.assign(globalThis, { window: dom.window, document: dom.window.document, HTMLElement: dom.window.HTMLElement, IS_REACT_ACT_ENVIRONMENT: true });
  const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error' });
  let root;
  try {
    const { HoverCardPreview } = await vite.ssrLoadModule('/src/games/RpgDuelPage.jsx');
    const { GuideCard } = await vite.ssrLoadModule('/src/games/RpgCardGuide.jsx');
    const { cardById } = await vite.ssrLoadModule('/src/games/rpgCards.js');
    const box = document.getElementById('root'); root = createRoot(box);
    let clics = 0;
    const structure = cardById('tribut-des-cryptes');
    for (const variante of ['', 'catalogue', 'annonce', 'appui-long']) {
      await act(async () => root.render(React.createElement('div', { onClick: () => clics++ }, React.createElement(HoverCardPreview, { key: variante, carte: structure, variante, interactif: true }))));
      assert.match(box.textContent, /Au début de votre tour : gagnez 1 or\. Vos créatures Ténèbres : \+8 % de Coup critique\./);
      assert.match(box.textContent, /5 PV/);
      assert.doesNotMatch(box.textContent, /réserve commune|prochain tour|compteurs d’Heures/);
      const aide = box.querySelector('.rpg-regle-details button');
      assert.equal(aide.getAttribute('aria-expanded'), 'false');
      await act(async () => aide.click());
      assert.equal(clics, 0);
      assert.equal(aide.getAttribute('aria-expanded'), 'true');
      const details = box.querySelector('.rpg-regle-details .rpg-activation-description__explication');
      assert.equal(details.textContent, structure.detailsRegles);
      assert.equal(details.id, aide.getAttribute('aria-controls'));
      await act(async () => aide.dispatchEvent(new dom.window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true })));
      assert.equal(aide.getAttribute('aria-expanded'), 'false');
      assert.equal(box.querySelector('.rpg-regle-details .rpg-activation-description__explication'), null);
    }
    await act(async () => box.querySelector('.rpg-regle-details button').click());
    await act(async () => root.render(React.createElement(HoverCardPreview, { carte: cardById('citadelle-du-dernier-hiver'), variante: 'catalogue' })));
    assert.equal(box.querySelector('.rpg-regle-details .rpg-activation-description__explication'), null);
    assert.match(box.textContent, /1 dégât et sont gelées.*fin de leur prochain tour.*-1\/\+0/);
    assert.match(box.textContent, /Heures 3.*12 PV/);
    assert.doesNotMatch(box.textContent, /Posez-le sur une case libre/);
    await act(async () => root.render(React.createElement(GuideCard, { carte: structure, cardArt: () => '' })));
    assert.doesNotMatch(box.textContent, /réserve commune|prochain tour/);
    await act(async () => box.querySelector('.rpg-regle-details button').click());
    assert.match(box.textContent, /destructible.*prochain tour.*réserve commune/);
  } finally {
    if (root) await act(async () => root.unmount());
    await vite.close(); dom.window.close();
    for (const [key, descriptor] of Object.entries(anciens)) {
      if (descriptor) Object.defineProperty(globalThis, key, descriptor); else delete globalThis[key];
    }
  }
});
