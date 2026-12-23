import test from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { JSDOM } from 'jsdom';
import { createServer } from 'vite';

test('carte agrandie en partie : la carte, ses mots-clés définis, et aucune autre explication', async () => {
  const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error' });
  try {
    const { HoverCardPreview } = await vite.ssrLoadModule('/src/games/RpgDuelPage.jsx');
    const { RPG_DUEL_CARDS, cardById } = await vite.ssrLoadModule('/src/games/rpgCards.js');
    const { texteSurCarte } = await vite.ssrLoadModule('/src/games/rpgTexteCarte.js');
    const rendre = (props) => new JSDOM(renderToStaticMarkup(React.createElement(HoverCardPreview, { variante: 'appui-long', motsClesSeuls: true, ...props }))).window.document;

    for (const carte of RPG_DUEL_CARDS) {
      const doc = rendre({ carte });
      assert.ok(doc.querySelector('.rpg-hover-card-preview__face'), carte.id);
      assert.equal(doc.querySelector('.rpg-hover-card-preview__rules, .rpg-hover-card-preview__name, .rpg-regle-details'), null, carte.id);
      const titres = [...doc.querySelectorAll('.rpg-mots-cles__encadre dt')].map((dt) => dt.textContent.toLowerCase());
      for (const mot of (texteSurCarte(carte).motsCles || '').split(', ').filter(Boolean)) {
        assert.ok(titres.some((titre) => titre.startsWith(mot.toLowerCase().split(' ')[0])), `${carte.id} : « ${mot} » écrit sur la carte sans définition`);
      }
      for (const dd of doc.querySelectorAll('.rpg-mots-cles__encadre dd')) {
        assert.ok(dd.textContent.length > 10 && dd.textContent.length <= 200, `${carte.id} : ${dd.textContent}`);
      }
    }
    // Une carte sans mot-clé reste seule, sans colonne vide.
    assert.equal(rendre({ carte: cardById('tribut-des-cryptes') }).querySelector('.rpg-mots-cles'), null);
  } finally { await vite.close(); }
});
