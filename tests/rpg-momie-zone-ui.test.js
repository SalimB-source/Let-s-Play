import test from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { JSDOM } from 'jsdom';
import { createServer } from 'vite';

test('Momie de lin : la fiche annonce toute la zone, en Duel et en Conquête', async () => {
  const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error' });
  try {
    const { HoverCardPreview } = await vite.ssrLoadModule('/src/games/RpgDuelPage.jsx');
    const { cardById } = await vite.ssrLoadModule('/src/games/rpgCards.js');
    const { rpgMobaCartePourApercu } = await vite.ssrLoadModule('/src/games/rpgMobaPresentation.js');
    const carte = cardById('momie-de-lin');
    for (const moba of [false, true]) {
      const dom = new JSDOM(renderToStaticMarkup(React.createElement(HoverCardPreview, {
        carte: moba ? rpgMobaCartePourApercu(carte) : carte, variante: 'catalogue',
      })));
      try {
        const texte = dom.window.document.querySelector('.rpg-hover-card-preview__activation')?.textContent;
        assert.match(texte, /Étourdit toutes les créatures adverses/);
        assert.match(texte, /zone d’attaque en mêlée/);
        assert.match(texte, /fin de leur prochain tour/);
        assert.match(texte, /Ne cible pas/);
        assert.doesNotMatch(texte, /une créature adverse ciblée/);
        if (moba) assert.match(texte, /même colonne physique/);
        else assert.match(texte, /diagonale/);
      } finally { dom.window.close(); }
    }
  } finally { await vite.close(); }
});
