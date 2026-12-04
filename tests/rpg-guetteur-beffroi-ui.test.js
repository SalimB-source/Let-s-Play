import test from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';
import { JSDOM } from 'jsdom';

test('l’aperçu du Guetteur décrit la récompense d’Heures sans afficher Rapport du greffier', async () => {
  const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error' });
  try {
    const { HoverCardPreview } = await vite.ssrLoadModule('/src/games/RpgDuelPage.jsx');
    const { cardById } = await vite.ssrLoadModule('/src/games/rpgCards.js');
    const dom = new JSDOM(renderToStaticMarkup(React.createElement(HoverCardPreview, { carte: cardById('guetteur-du-beffroi'), variante: 'catalogue' })));
    try {
      const texte = dom.window.document.body.textContent + [...dom.window.document.querySelectorAll('[aria-label]')].map(e => e.getAttribute('aria-label')).join(' ');
      assert.match(texte, /1 pièce d’or et piochez une carte/);
      assert.doesNotMatch(texte, /Rapport du greffier|effet activé/i);
    } finally { dom.window.close(); }
  } finally { await vite.close(); }
});
