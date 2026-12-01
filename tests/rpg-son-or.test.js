import test from 'node:test';
import assert from 'node:assert/strict';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { JSDOM } from 'jsdom';
import { useSonGainOr } from '../src/games/useSonGainOr.js';

test('un son par événement de gain, même dépensé, sans répétition au rendu ni au snapshot PvP', async () => {
  const dom = new JSDOM('<div id="root"></div>');
  const keys = ['window', 'document', 'navigator', 'IS_REACT_ACT_ENVIRONMENT'];
  const saved = Object.fromEntries(keys.map(key => [key, Object.getOwnPropertyDescriptor(globalThis, key)]));
  Object.assign(globalThis, { window: dom.window, document: dom.window.document, IS_REACT_ACT_ENVIRONMENT: true });
  Object.defineProperty(globalThis, 'navigator', { value: dom.window.navigator, configurable: true });
  const sons = []; const jouer = (...args) => sons.push(args);
  function Essai({ duel, actif }) { useSonGainOr(duel, 'pvp:session', actif, jouer); return null; }
  const root = createRoot(dom.window.document.getElementById('root'));
  const rendre = (duel, actif = true) => act(async () => root.render(React.createElement(Essai, { duel, actif })));
  try {
    const duel = { gainsOr: 1, joueur: { or: 1 } };
    await rendre(duel); assert.deepEqual(sons, [['piece_or', 0]]);
    await rendre(duel); assert.equal(sons.length, 1);
    duel.gainsOr += 2; duel.joueur.or = 1; // deux gains et deux dépenses, solde inchangé
    await rendre(duel); assert.deepEqual(sons.slice(1), [['piece_or', 0], ['piece_or', .18]]);
    await rendre(structuredClone(duel)); assert.equal(sons.length, 3);
    await rendre({ ...duel, gainsOr: 4 }); assert.equal(sons.length, 4);
  } finally {
    await act(async () => root.unmount()); dom.window.close();
    for (const key of keys) saved[key] ? Object.defineProperty(globalThis, key, saved[key]) : delete globalThis[key];
  }
});
