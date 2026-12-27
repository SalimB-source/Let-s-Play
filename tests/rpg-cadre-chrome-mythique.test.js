import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { JSDOM } from 'jsdom';
import { createServer } from 'vite';
import { cadreChrome, cadresSablier } from '../src/games/rpgCadreSablier.js';
import { RPG_DUEL_CARDS, cardRarityInfo } from '../src/games/rpgCards.js';

const css = readFileSync(new URL('../src/games/rpg-carte-moderne.css', import.meta.url), 'utf8');
const creature = ({ kind }) => kind === 'creature' || kind === 'hero';
const mythique = (carte) => cardRarityInfo(carte).key === 'mythique';

test('en aperçu, seules les créatures mythiques ont un cadre chromé', async () => {
  const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'silent' });
  try {
    const { HoverCardPreview } = await vite.ssrLoadModule('/src/games/RpgDuelPage.jsx');
    const face = (carte, props) => new JSDOM(renderToStaticMarkup(React.createElement(HoverCardPreview, { carte, ...props })))
      .window.document.querySelector('.rpg-hover-card-preview__face > .rpg-face-moderne');
    const chromee = (carte, props) => {
      const calque = face(carte, props);
      assert.equal(Boolean(calque.querySelector('.rpg-face-moderne__reflet')), calque.dataset.chrome === 'true', carte.id);
      return calque.dataset.chrome === 'true';
    };
    const mythiques = RPG_DUEL_CARDS.filter((carte) => creature(carte) && mythique(carte));
    assert.ok(mythiques.length > 0);
    for (const carte of mythiques) assert.equal(chromee(carte, { variante: 'appui-long' }), true, carte.id);
    const [exemple] = mythiques;
    assert.equal(chromee(exemple, { variante: 'catalogue' }), true);
    assert.equal(chromee(exemple, { faceSeulement: true }), false, 'la grille du catalogue garde son cadre');
    const autres = [
      RPG_DUEL_CARDS.find((carte) => creature(carte) && !mythique(carte)),
      RPG_DUEL_CARDS.find((carte) => !creature(carte) && mythique(carte)),
    ].filter(Boolean);
    for (const carte of autres) assert.equal(chromee(carte, { variante: 'appui-long' }), false, carte.id);
  } finally { await vite.close(); }
});

test('le chrome garde la couleur de l’élément et la silhouette du Défenseur', () => {
  const dessin = (carte, options) => decodeURIComponent(cadreChrome(carte, options).carte);
  const eau = { kind: 'creature', element: 'eau' };
  assert.notEqual(dessin(eau), dessin({ kind: 'creature', element: 'braise' }));
  assert.notEqual(dessin(eau), dessin(eau, { ecu: true }));
  assert.notEqual(cadreChrome(eau).zone, cadreChrome(eau, { ecu: true }).zone);
  assert.notEqual(cadreChrome(eau).carte, cadresSablier(eau).carte);
  assert.equal(cadreChrome(eau), cadreChrome({ ...eau }), 'un même dessin est partagé');
});

test('le reflet s’arrête en mouvement réduit', () => {
  assert.match(css, /\.rpg-battle\.is-reduced \.rpg-face-moderne__reflet::before \{ animation: none; \}/);
  assert.match(css, /@media \(prefers-reduced-motion: reduce\) \{\s*\.rpg-face-moderne__reflet::before \{ animation: none; \}/);
});
