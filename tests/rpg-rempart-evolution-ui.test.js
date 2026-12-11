import test from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { JSDOM } from 'jsdom';
import { createServer } from 'vite';

test('Rempart : illustrations et niveaux corrects sur les fiches et plateaux Duel/Conquête', async () => {
  const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error' });
  try {
    const { TableCard, HoverCardPreview } = await vite.ssrLoadModule('/src/games/RpgDuelPage.jsx');
    const { cardById } = await vite.ssrLoadModule('/src/games/rpgCards.js');
    const carte = cardById('rempart-des-sables-eternels');
    for (const niveauEvolution of [1, 2, 3]) {
      const entite = { id: 'rempart-des-sables-eternels-test', carteId: 'rempart-des-sables-eternels', name: 'Le Rempart des sables éternels', niveauEvolution,
        atk: [3,4,5][niveauEvolution-1], pv: [5,5,6][niveauEvolution-1], pvMax: [5,5,6][niveauEvolution-1], ready: true, defenseur: true };
      const art = niveauEvolution === 3 ? 'rempart-des-sables-eternels' : `rempart-des-sables-eternels-niveau-${niveauEvolution}`;
      for (const cote of ['joueur', 'ennemi']) for (const moba of [null, { className: 'moba__slot' }]) {
        const dom = new JSDOM(renderToStaticMarkup(React.createElement(TableCard, { entite, cote, moba })));
        try {
          assert.match(dom.window.document.querySelector('.rpg-card').getAttribute('aria-label'),
            new RegExp(`attaque ${entite.atk}, défense ${entite.pv}`));
          assert.ok([...dom.window.document.images].some(img => img.src.includes(`/cards/${art}.jpg`)));
          assert.match(dom.window.document.body.textContent, new RegExp(`Niv\\. ${niveauEvolution}`));
          assert.ok(dom.window.document.querySelector('[data-effet="defenseur"]'));
          assert.equal(dom.window.document.querySelector('[data-effet="bouclier"]'),null,'pas de bouclier permanent imprimé');
        } finally { dom.window.close(); }
      }
      const dom = new JSDOM(renderToStaticMarkup(React.createElement(HoverCardPreview, { carte, entite, variante: 'catalogue' })));
      try {
        assert.ok([...dom.window.document.images].some(img => img.src.includes(`/cards/${art}.jpg`)));
        assert.match(dom.window.document.body.textContent, /chacune de vos créatures/);
        const activation=dom.window.document.querySelector('.rpg-hover-card-preview__activation');
        assert.equal(Boolean(activation),niveauEvolution===3);
        if(activation) {assert.match(activation.textContent,/1 DEF/);assert.match(activation.textContent,/3 dégâts.*zone d’attaque/);}
      } finally { dom.window.close(); }
    }
  } finally { await vite.close(); }
});
