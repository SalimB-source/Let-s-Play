import test from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { JSDOM } from 'jsdom';
import { createServer } from 'vite';

test('structures : règle courte et peinture visibles, sans prix, PV, attaque ni cercles d’éveil', async () => {
  const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error' });
  try {
    const { TableCard, HoverCardPreview } = await vite.ssrLoadModule('/src/games/RpgDuelPage.jsx');
    const { default: Board } = await vite.ssrLoadModule('/src/games/RpgMobaBoard.jsx');
    const { RPG_STRUCTURES } = await vite.ssrLoadModule('/src/games/rpgStructures.js');
    const { cardById } = await vite.ssrLoadModule('/src/games/rpgCards.js');
    const { rpgMobaNouveauDuel, rpgMobaJouerCreature } = await vite.ssrLoadModule('/src/games/rpgMobaLocal.js');
    for (const fiche of RPG_STRUCTURES) {
      const carte = cardById(fiche.id);
      const deck = Array(30).fill('gardienne-des-portes-de-sable');
      const duel = rpgMobaNouveauDuel({ joueurDeck: deck, sorcierDeck: deck, joueurCouleurs: ['sable'], sorcierCouleurs: ['sable'], rng: () => .99 });
      Object.assign(duel, { tour: 'joueur', numeroTour: 10, premierTour: false, phase: 'principale', manaEssaiDemarre: true, mulliganFait: { joueur: true, sorcier: true } });
      duel.joueur.or = 10; duel.joueur.main = [carte.id];
      const pose = rpgMobaJouerCreature(duel, 'joueur', carte.id, 'right', 0);
      assert.ok(pose.ok, JSON.stringify(pose));
      const table = renderToStaticMarkup(React.createElement(TableCard, { entite: pose.entite, cote: 'joueur' }));
      const preview = renderToStaticMarkup(React.createElement(HoverCardPreview, { carte, entite: pose.entite, variante: 'catalogue' }));
      const board = renderToStaticMarkup(React.createElement(Board, { initialiser: () => duel, rendu: null, onQuitter() {} }));
      const dom = new JSDOM(`<main id="table">${table}</main><main id="preview">${preview}</main><main id="board">${board}</main>`);
      try {
        const doc = dom.window.document;
        const face = doc.querySelector('#table .rpg-card');
        assert.match(face.getAttribute('aria-label'), /Structure.*ne peut être ni attaquée ni détruite/);
        assert.doesNotMatch(face.getAttribute('aria-label'), /coût|PV/);
        assert.doesNotMatch(face.getAttribute('aria-label'), /site protégé|site éveillé/);
        assert.equal(face.querySelector('.rpg-card__foot .rpg-stat-value'), null);
        assert.equal(face.querySelector('.rpg-site-cube__energie'), null);
        assert.equal(face.querySelector('.rpg-card__stat--atk'), null);
        assert.equal(face.querySelector('.rpg-card__compteurs-creature'), null);
        assert.match(face.querySelector('img').src, new RegExp(`${carte.id}\\.jpg`));
        const ficheVisible = doc.querySelector('#preview');
        assert.equal(ficheVisible.querySelector('.rpg-hover-card-preview__type')?.textContent, 'Structure');
        assert.match(ficheVisible.textContent, /Au début de votre tour : gagnez 1 or/);
        assert.doesNotMatch(ficheVisible.textContent, /5 PV/);
        assert.doesNotMatch(ficheVisible.textContent, /prochain tour|réserve commune|sans compteurs/);
        assert.ok(ficheVisible.querySelector('.rpg-regle-details button[aria-expanded="false"]'));
        const repli = doc.querySelector(`#board [data-moba-entity="${pose.entite.id}"] .moba__slot`);
        assert.ok(repli);
        assert.match(repli.getAttribute('aria-label'), /structure, 5 PV/);
        assert.doesNotMatch(repli.getAttribute('aria-label'), /protégé|éveillé/);
        assert.equal(repli.querySelector('.rpg-card__compteurs-creature'), null);
      } finally { dom.window.close(); }
    }
  } finally { await vite.close(); }
});
