import test from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { JSDOM } from 'jsdom';
import { createServer } from 'vite';

test('Mousse : illustrations et niveaux corrects sur les fiches et plateaux Duel/Conquête', async () => {
  const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error' });
  try {
    const { TableCard, HoverCardPreview } = await vite.ssrLoadModule('/src/games/RpgDuelPage.jsx');
    const { cardById } = await vite.ssrLoadModule('/src/games/rpgCards.js');
    const carte = cardById('mousse-des-galiotes');
    for (const niveauEvolution of [1, 2, 3]) {
      const entite = { id: 'mousse-des-galiotes-test', carteId: 'mousse-des-galiotes', name: ['Mousse des galiotes','Matelot des galiotes','Capitaine des galiotes'][niveauEvolution-1], niveauEvolution,
        atk: niveauEvolution === 3 ? 4 : niveauEvolution, pv: niveauEvolution === 3 ? 3 : niveauEvolution + 1, pvMax: niveauEvolution === 3 ? 3 : niveauEvolution + 1, ready: true };
      const art = niveauEvolution === 1 ? 'mousse-des-galiotes' : `mousse-des-galiotes-niveau-${niveauEvolution}`;
      for (const cote of ['joueur', 'ennemi']) for (const moba of [null, { className: 'moba__slot' }]) {
        const dom = new JSDOM(renderToStaticMarkup(React.createElement(TableCard, { entite, cote, moba })));
        try {
          assert.ok(dom.window.document.querySelector('.rpg-card').getAttribute('aria-label').startsWith(entite.name));
          assert.match(dom.window.document.querySelector('.rpg-card').getAttribute('aria-label'),
            new RegExp(`attaque ${entite.atk}, défense ${entite.pv}`));
          assert.ok([...dom.window.document.images].some(img => img.src.includes(`/cards/${art}.jpg`)));
          assert.match(dom.window.document.body.textContent, new RegExp(`Niv\\. ${niveauEvolution}`));
        } finally { dom.window.close(); }
      }
      const dom = new JSDOM(renderToStaticMarkup(React.createElement(HoverCardPreview, { carte, entite, variante: 'catalogue' })));
      try {
        assert.ok([...dom.window.document.images].some(img => img.src.includes(`/cards/${art}.jpg`)));
        assert.equal(dom.window.document.querySelector('.rpg-hover-card-preview__name').textContent,entite.name);
        assert.match(dom.window.document.body.textContent, /Solde/);
        assert.ok(!dom.window.document.querySelector('.rpg-card-icones')?.getAttribute('aria-label').includes('Malédiction'));
        for (const label of ['Abordage 3']) {
          const badges = [...dom.window.document.querySelectorAll('.rpg-card-icones')];
          assert.equal(badges.some(b => b.getAttribute('aria-label').includes(label)), niveauEvolution === 3, label);
        }
      } finally { dom.window.close(); }
    }
  } finally { await vite.close(); }
});
