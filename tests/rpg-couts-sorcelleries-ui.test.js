import test from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';
import { JSDOM } from 'jsdom';

test('les aperçus des 41 sorcelleries annoncent leur coût en pièces d’or', async () => {
  const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error' });
  try {
    const { HoverCardPreview } = await vite.ssrLoadModule('/src/games/RpgDuelPage.jsx');
    const { RPG_MAGIE_CARDS } = await vite.ssrLoadModule('/src/games/rpgCards.js');
    for (const carte of RPG_MAGIE_CARDS) {
      const dom = new JSDOM(renderToStaticMarkup(React.createElement(HoverCardPreview, { carte, variante: 'catalogue' })));
      try {
        const label = [...dom.window.document.querySelectorAll('[aria-label]')].map(el => el.getAttribute('aria-label')).join(' ');
        assert.ok(label.includes(`coût ${carte.cost} pièce${carte.cost > 1 ? 's' : ''} d’or`), carte.id);
        assert.ok(label.includes('Sorcellerie'), carte.id);
      } finally { dom.window.close(); }
    }
  } finally { await vite.close(); }
});
