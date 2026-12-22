import test from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { JSDOM } from 'jsdom';
import { createServer } from 'vite';

test('Sentinelle : illustrations et niveaux corrects sur les fiches et plateaux Duel/Conquête', async () => {
  const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error' });
  try {
    const { TableCard, HoverCardPreview } = await vite.ssrLoadModule('/src/games/RpgDuelPage.jsx');
    const { cardById } = await vite.ssrLoadModule('/src/games/rpgCards.js');
    const { cardArt } = await vite.ssrLoadModule('/src/games/rpgCardArt.js');
    const carte = cardById('sentinelle-des-sables');
    for (const niveauEvolution of [1, 2, 3]) {
      const entite = { id: 'sentinelle-des-sables-test', carteId: 'sentinelle-des-sables', name: 'Sentinelle des sables', niveauEvolution,
        atk: niveauEvolution + 2, pv: carte.evolution.niveaux[niveauEvolution - 1].def, pvMax: carte.evolution.niveaux[niveauEvolution - 1].def, ready: true, contreAttaque: niveauEvolution>=2 };
      const art = niveauEvolution === 1 ? 'sentinelle-des-sables' : `sentinelle-des-sables-niveau-${niveauEvolution}`;
      for (const cote of ['joueur', 'ennemi']) for (const moba of [null, { className: 'moba__slot' }]) {
        const dom = new JSDOM(renderToStaticMarkup(React.createElement(TableCard, { entite, cote, moba })));
        try {
          assert.match(dom.window.document.querySelector('.rpg-card').getAttribute('aria-label'),
            new RegExp(`attaque ${entite.atk}, défense ${entite.pv}`));
          assert.ok([...dom.window.document.images].some(img => img.src === cardArt(art)));
          assert.match(dom.window.document.body.textContent, new RegExp(`Niv\\. ${niveauEvolution}`));
        } finally { dom.window.close(); }
      }
      const dom = new JSDOM(renderToStaticMarkup(React.createElement(HoverCardPreview, { carte, entite, variante: 'catalogue' })));
      try {
        assert.ok([...dom.window.document.images].some(img => img.src === cardArt(art)));
        assert.match(dom.window.document.body.textContent, /Défi des sables/);
        const activation=dom.window.document.querySelector('.rpg-hover-card-preview__activation');
        assert.equal(Boolean(activation),niveauEvolution===3);
        if(activation) assert.match(activation.textContent,/gagne \+2\/\+2/);
        const badges=[...dom.window.document.querySelectorAll('[data-effet]')].map(e=>e.dataset.effet);
        assert.equal(badges.includes('contreAttaque'),niveauEvolution>=2);
      } finally { dom.window.close(); }
    }
  } finally { await vite.close(); }
});
