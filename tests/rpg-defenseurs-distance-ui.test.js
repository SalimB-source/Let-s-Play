import test from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';
import { JSDOM } from 'jsdom';

const ids = ['archere-des-remparts-d-ocre', 'vigie-des-glaces', 'harponneur-des-digues'];

test('les nouvelles cartes affichent leur peinture, Défenseur et l’arc de portée, sans Blocage fantôme', async () => {
  const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error' });
  try {
    const { TableCard, HoverCardPreview } = await vite.ssrLoadModule('/src/games/RpgDuelPage.jsx');
    const { cardById } = await vite.ssrLoadModule('/src/games/rpgCards.js');
    for (const id of ids) {
      const carte = cardById(id);
      const entite = { ...carte, id: 'presence', carteId: id, pv: carte.def, pvMax: carte.def, ready: true, malInvocation: false };
      for (const [composant, peinture] of [[React.createElement(TableCard, { entite, cote: 'joueur' }), true], [React.createElement(HoverCardPreview, { carte, entite, variante: 'catalogue' }), true]]) {
        const dom = new JSDOM(renderToStaticMarkup(composant));
        try {
          assert.ok(dom.window.document.querySelector(`[data-stat-arc="distance"]`), `${id} : l’icône de portée est présente`);
          assert.ok(dom.window.document.querySelector('[data-effet="defenseur"], [data-pastille="defenseur"]'));
          assert.equal(dom.window.document.querySelector('[data-effet="blocage"], [data-pastille="blocage"]'), null);
          if (peinture) assert.ok([...dom.window.document.querySelectorAll('img')].some(img => img.getAttribute('src')?.endsWith(`/cards/${id}.jpg`)));
        } finally { dom.window.close(); }
      }
      const dom = new JSDOM(renderToStaticMarkup(React.createElement(TableCard, { entite: { ...entite, defensePreparee: true }, cote: 'joueur' })));
      try { assert.ok(dom.window.document.querySelector('[data-effet="blocage"]'), 'Défendre ajoute toujours l’icône temporaire'); }
      finally { dom.window.close(); }
    }
  } finally { await vite.close(); }
});
