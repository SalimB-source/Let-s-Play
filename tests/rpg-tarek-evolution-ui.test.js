import test from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { JSDOM } from 'jsdom';
import { createServer } from 'vite';

test('Tarek : illustrations et niveaux corrects sur les fiches et plateaux Duel/Conquête', async () => {
  const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error' });
  try {
    const { TableCard, HoverCardPreview } = await vite.ssrLoadModule('/src/games/RpgDuelPage.jsx');
    const { cardById } = await vite.ssrLoadModule('/src/games/rpgCards.js');
    const carte = cardById('tarek');
    for (const niveauEvolution of [1, 2, 3]) {
      const entite = { id: 'tarek-test', carteId: 'tarek', name: 'TAREK', niveauEvolution,
        atk: niveauEvolution + 1, pv: niveauEvolution + 2, pvMax: niveauEvolution + 2, ready: true };
      const art = niveauEvolution === 3 ? 'tarek' : `tarek-niveau-${niveauEvolution}`;
      for (const cote of ['joueur', 'ennemi']) for (const moba of [null, { className: 'moba__slot' }]) {
        const dom = new JSDOM(renderToStaticMarkup(React.createElement(TableCard, { entite, cote, moba })));
        try {
          assert.match(dom.window.document.querySelector('.rpg-card').getAttribute('aria-label'),
            new RegExp(`attaque ${entite.atk}, défense ${entite.pv}`));
          assert.ok([...dom.window.document.images].some(img => img.src.includes(`/cards/${art}.jpg`)));
          assert.match(dom.window.document.body.textContent, new RegExp(`Niv\\. ${niveauEvolution}`));
        } finally { dom.window.close(); }
      }
      const dom = new JSDOM(renderToStaticMarkup(React.createElement(HoverCardPreview, { carte, entite, variante: 'catalogue' })));
      try {
        assert.ok([...dom.window.document.images].some(img => img.src.includes(`/cards/${art}.jpg`)));
        assert.match(dom.window.document.body.textContent, /deux chiens/);
      } finally { dom.window.close(); }
    }
  } finally { await vite.close(); }
});
