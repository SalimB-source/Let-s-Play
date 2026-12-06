import test from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { JSDOM } from 'jsdom';
import { createServer } from 'vite';

test('la Voileuse montre 0/3, Infiltration et son contre mixte sans attente au prochain tour', async () => {
  const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error' });
  try {
    const { TableCard, HoverCardPreview } = await vite.ssrLoadModule('/src/games/RpgDuelPage.jsx');
    const { cardById } = await vite.ssrLoadModule('/src/games/rpgCards.js');
    const c = cardById('voileuse-des-abysses');
    const entite = { id: 'voileuse-test', carteId: c.id, name: c.name, atk: 0, pv: 3, pvMax: 3, infiltration: true, ready: true, malInvocation: true };
    const table = renderToStaticMarkup(React.createElement(TableCard, { entite, cote: 'joueur' }));
    const dom = new JSDOM(table);
    try {
      const face = dom.window.document.querySelector('.rpg-card');
      assert.match(face.getAttribute('aria-label'), /attaque 0, défense 3/);
      assert.match(face.getAttribute('aria-label'), /infiltration/i);
      assert.match(face.getAttribute('aria-label'), /perd Infiltration.*effet activé ou de réponse/);
      assert.match(face.getAttribute('aria-label'), /un sort ou un effet activé adverse annoncé/);
      const spirale = face.querySelector('.rpg-card__effet-badge--reponse');
      assert.ok(spirale); assert.equal(spirale.classList.contains('is-indisponible'), false);
      assert.doesNotMatch(face.getAttribute('aria-description') ?? '', /Effet activé indisponible/);
    } finally { dom.window.close(); }
    for (const variante of ['', 'catalogue', 'annonce', 'appui-long']) {
      const html = renderToStaticMarkup(React.createElement(HoverCardPreview, { carte: c, entite, variante }));
      assert.match(html, /un sort ou un effet activé adverse annoncé/);
      assert.match(html, /Infiltration/);
      assert.doesNotMatch(html, /Effet activé disponible au prochain tour|effet d’arrivée, de mort/);
      if (variante) assert.match(html, /voileuse-des-abysses\.jpg/);
    }
  } finally { await vite.close(); }
});
