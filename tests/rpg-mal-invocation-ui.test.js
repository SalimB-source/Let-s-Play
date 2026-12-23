import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';
import { JSDOM } from 'jsdom';

test('la carte grise, porte la spirale grise et explique le mal pour les deux camps et modes', async () => {
  const vite = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' });
  try {
    const { TableCard } = await vite.ssrLoadModule('/src/games/RpgDuelPage.jsx');
    const base = { id: 'a', carteId: 'chien-du-guet', name: 'Chien du guet', atk: 2, def: 2, pv: 2, pvMax: 2, ready: true, malInvocation: true };
    for (const cote of ['joueur', 'ennemi']) for (const moba of [null, { ariaLabel: 'Chien, mal d’invocation' }]) {
      const html = renderToStaticMarkup(React.createElement(TableCard, { entite: base, cote, moba }));
      const dom = new JSDOM(html); const card = dom.window.document.querySelector('.rpg-card');
      assert.ok(card.classList.contains('is-summoning-sick'));
      assert.equal(card.querySelector('.rpg-card__summoning-sick'), null, 'aucune icône de mal d’invocation');
      const spirale = card.querySelector('.rpg-card__sommeil');
      assert.equal(spirale?.getAttribute('aria-hidden'), 'true', 'le libellé de la carte dit déjà le mal');
      assert.doesNotMatch(card.textContent, /zZ/, 'plus de « zzz »');
      assert.match(card.getAttribute('aria-label'), /mal d’invocation/i);
      if (!moba) assert.match(card.getAttribute('aria-label'), /peut défendre/);
      dom.window.close();
    }
    for (const extra of [{ rapidite: true }, { rapiditeAccordee: true }, { malInvocation: false }]) {
      const html = renderToStaticMarkup(React.createElement(TableCard, { entite: { ...base, ...extra }, cote: 'joueur' }));
      assert.doesNotMatch(html, /is-summoning-sick|rpg-card__summoning-sick|rpg-card__sommeil/);
    }
  } finally { await vite.close(); }
});

test('la spirale grise reste au centre de la créature et s’arrête en mouvement réduit', () => {
  const css = readFileSync(new URL('../src/games/rpg-spirale-sommeil.css', import.meta.url), 'utf8');
  assert.match(css, /left: 50%;[^}]*transform: translate\(-50%, -50%\);/);
  assert.match(css, /prefers-reduced-motion: reduce\) \{\s*\.rpg-card__sommeil > svg \{ animation: none; \}/);
});
