import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { JSDOM } from 'jsdom';
import { createServer } from 'vite';

test('éclair grisé sur la carte et l’aperçu pendant la nouvelle présence, sauf avec Rapidité', async () => {
  const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error' });
  try {
    const { TableCard, HoverCardPreview } = await vite.ssrLoadModule('/src/games/RpgDuelPage.jsx');
    const { RpgBadgeActivation } = await vite.ssrLoadModule('/src/games/RpgCadreCarte.jsx');
    const { cardById } = await vite.ssrLoadModule('/src/games/rpgCards.js');
    const carte = cardById('scalde-des-runes');
    const source = { id: 'source', carteId: carte.id, name: carte.name, atk: carte.atk, def: carte.def, pv: carte.def, pvMax: carte.def, ready: true, malInvocation: true, rapidite: false };
    const doc = el => new JSDOM(renderToStaticMarkup(el)).window.document;
    for (const cote of ['joueur', 'ennemi']) for (const moba of [null, { ariaLabel: 'Scalde' }]) {
      const card = doc(React.createElement(TableCard, { entite: source, cote, moba })).querySelector('.rpg-card');
      const badge = card.querySelector('.rpg-card__effet-badge');
      assert.ok(badge?.classList.contains('is-indisponible'));
      assert.ok(badge.querySelector('.rpg-eclair-activation'));
      assert.match(card.getAttribute('aria-description'), /prochain tour/);
      assert.match(badge.getAttribute('title'), /prochain tour/);
      assert.equal(JSON.parse(card.getAttribute('data-apercu-entite')).malInvocation, true);
      const apres = doc(React.createElement(TableCard, { entite: { ...source, malInvocation: false }, cote, moba }));
      assert.ok(apres.querySelector('.rpg-card__effet-badge:not(.is-indisponible)'));
      for (const rapide of [{ rapidite: true }, { rapiditeAccordee: true }]) {
        const vive = doc(React.createElement(TableCard, { entite: { ...source, ...rapide }, cote, moba })).querySelector('.rpg-card');
        assert.equal(vive.classList.contains('is-summoning-sick'), false);
        assert.ok(vive.querySelector('.rpg-card__effet-badge:not(.is-indisponible)'), 'Rapidité allume l’éclair dès l’arrivée');
        assert.doesNotMatch(vive.getAttribute('aria-description') ?? '', /prochain tour/);
      }
    }
    const apercu = doc(React.createElement(HoverCardPreview, { carte, entite: source }));
    assert.equal(apercu.querySelector('.rpg-hover-card-preview__face'), null);
    assert.ok(doc(React.createElement(HoverCardPreview, { carte, entite: source, variante: 'catalogue' })).querySelector('.rpg-card__effet-badge.is-indisponible'));
    assert.match(apercu.querySelector('.rpg-activation-description__etat').textContent, /prochain tour/);
    const catalogue = doc(React.createElement(HoverCardPreview, { carte, variante: 'catalogue' }));
    assert.ok(catalogue.querySelector('.rpg-card__effet-badge:not(.is-indisponible)'));
    const reponse = doc(React.createElement(RpgBadgeActivation, { carte: cardById('garde-du-voile'), indisponible: true }));
    assert.ok(reponse.querySelector('.rpg-card__effet-badge.is-indisponible .rpg-spirale-reponse'));
    assert.match(reponse.querySelector('.rpg-card__effet-badge').getAttribute('aria-label'), /prochain tour/);
    const css = readFileSync(new URL('../src/games/rpg-cadre-carte.css', import.meta.url), 'utf8');
    assert.match(css, /\.rpg-card__effet-badge\.is-indisponible svg\s*\{[^}]*grayscale\(1\)/);
  } finally { await vite.close(); }
});
