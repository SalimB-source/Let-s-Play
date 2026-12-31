import test from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { JSDOM } from 'jsdom';
import { createServer } from 'vite';

test('les sept sources affichent Malédiction sans rang et annoncent toujours -1/-0', async () => {
  const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error' });
  try {
    const { TableCard, HoverCardPreview } = await vite.ssrLoadModule('/src/games/RpgDuelPage.jsx');
    const { RPG_DUEL_CARDS } = await vite.ssrLoadModule('/src/games/rpgCards.js');
    const { RPG_BOSS_CARTES } = await vite.ssrLoadModule('/src/games/rpgBossTours.js');
    const cartes = [...RPG_DUEL_CARDS, ...RPG_BOSS_CARTES].filter(c => c.malediction);
    assert.equal(cartes.length, 7);
    for (const carte of cartes) {
      const entite = { id: `source-${carte.id}`, carteId: carte.id, name: carte.name, atk: carte.atk, def: carte.def, pv: carte.def, pvMax: carte.def, ready: true };
      const html = renderToStaticMarkup(React.createElement('main', null,
        React.createElement(TableCard, { entite, cote: 'joueur' }),
        React.createElement(HoverCardPreview, { carte, entite, variante: 'catalogue' })));
      const dom = new JSDOM(html);
      try {
        const doc = dom.window.document;
        const face = doc.querySelector('button.rpg-card');
        assert.match(face.getAttribute('aria-label'), /malédiction : toutes les créatures adverses gagnent -1\/-0/);
        assert.ok(face.querySelector('.rpg-card__resonance--malediction'), 'la source garde ses ondes violettes');
        assert.match(doc.querySelector('.rpg-hover-card-preview').textContent, /Malédiction/);
        assert.doesNotMatch(html, /Malédiction [12]\b|-2\/-0/);
      } finally { dom.window.close(); }
    }
  } finally { await vite.close(); }
});
