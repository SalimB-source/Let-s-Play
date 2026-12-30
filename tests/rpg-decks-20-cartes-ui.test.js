import test from 'node:test';
import assert from 'node:assert/strict';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { createServer } from 'vite';
import { JSDOM } from 'jsdom';
import { RPG_DECKS_PRECONSTRUITS, cardById } from '../src/games/rpgCards.js';

for (const taille of [20, 29, 30, 31]) test(`éditeur Conquête : compteur, ajout et sauvegarde avec ${taille} cartes`, async () => {
  const dom = new JSDOM('<div id="root"></div>', { url: 'http://localhost/', pretendToBeVisual: true });
  const keys = ['window', 'document', 'IS_REACT_ACT_ENVIRONMENT'];
  const previous = Object.fromEntries(keys.map(k => [k, Object.getOwnPropertyDescriptor(globalThis, k)]));
  Object.assign(globalThis, { window: dom.window, document: dom.window.document, IS_REACT_ACT_ENVIRONMENT: true });
  const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error' });
  const root = createRoot(document.getElementById('root'));
  try {
    const { default: Editor } = await vite.ssrLoadModule('/src/games/RpgMobaDeckEditor.jsx');
    const base = RPG_DECKS_PRECONSTRUITS[0], cardIds = Array.from({ length: taille }, (_, i) => base.cardIds[i % base.cardIds.length]);
    let saved = null;
    await act(async () => root.render(React.createElement(Editor, { deck: { ...base, cardIds }, joueur: 'joueur', onCancel() {}, onSave: d => { saved = d; } })));
    const compteur = () => document.querySelector('.moba__editor-progress strong').textContent;
    const utiliser = () => document.querySelector('.moba__editor-actions .moba__primary');
    const ajouts = () => [...document.querySelectorAll('button[aria-label^="Ajouter "]')];
    assert.equal(compteur(), `${taille} / 30 cartes`);
    assert.equal(utiliser().disabled, taille !== 30);
    if (taille >= 30) assert.ok(ajouts().every(b => b.disabled), 'la 31e carte est toujours bloquée, y compris sur une ancienne liste');
    if (taille === 29) {
      const manque = cardById(base.cardIds[29]);
      const bouton = ajouts().find(b => b.getAttribute('aria-label') === `Ajouter ${manque.name}`);
      assert.equal(bouton.disabled, false);
      await act(async () => { bouton.click(); bouton.click(); });
      assert.equal(compteur(), '30 / 30 cartes', 'deux clics groupés ne peuvent pas ajouter deux cartes');
      assert.ok(ajouts().every(b => b.disabled));
      assert.equal(utiliser().disabled, false);
      await act(async () => utiliser().click());
      assert.equal(saved.cardIds.length, 30);
      assert.deepEqual(saved.cardIds, base.cardIds);
      await act(async () => document.querySelector('button[aria-label^="Retirer "]:not(:disabled)').click());
      assert.equal(compteur(), '29 / 30 cartes');
      assert.equal(utiliser().disabled, true);
    }
    assert.equal(cardIds.length, taille, 'l’éditeur ne modifie pas la liste source');
  } finally {
    await act(async () => root.unmount()); await vite.close(); dom.window.close();
    for (const [key, descriptor] of Object.entries(previous)) { if (descriptor) Object.defineProperty(globalThis, key, descriptor); else delete globalThis[key]; }
  }
});
