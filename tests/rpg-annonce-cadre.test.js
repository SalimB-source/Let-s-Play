import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import postcss from 'postcss';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { JSDOM } from 'jsdom';
import { createServer } from 'vite';

const css = postcss.parse(readFileSync(new URL('../src/games/rpg-battle.css', import.meta.url), 'utf8'));
function regle(selecteur, feuille = css) {
  const valeurs = {};
  feuille.walkRules(r => {
    if (r.selectors?.includes(selecteur)) r.walkDecls(d => { valeurs[d.prop] = d.value; });
  });
  return valeurs;
}
const cadre = '.rpg-hover-card-preview--annonce .rpg-hover-card-preview__layout';

test('toutes les annonces ont un cadre commun, pas seulement les magies', () => {
  const style = regle(cadre);
  assert.equal(style['box-sizing'], 'border-box');
  assert.match(style.border, /^1px solid /);
  assert.equal(style['border-radius'], '14px');
  assert.match(style.background, /linear-gradient/);
  assert.match(style['box-shadow'], /inset/);
  assert.equal(style.padding, 'var(--rpg-annonce-panel-padding)');
  assert.equal(style['pointer-events'], 'auto');
  assert.match(style.width, /2 \* var\(--rpg-annonce-panel-padding\)/);
  assert.equal(style['max-width'], 'calc(100% - 24px)');
  assert.equal(style['max-height'], 'calc(100% - 24px)');
});

test('le cadre respecte les petites largeurs et conserve le défilement des détails, hors boutons', () => {
  assert.equal(regle(cadre)['grid-template-columns'], 'var(--rpg-annonce-card-width) minmax(0, 1fr)');
  assert.equal(regle('.rpg-hover-card-preview--annonce .rpg-hover-card-preview__details-column').width, '100%');
  assert.equal(regle('.rpg-hover-card-preview--annonce .rpg-hover-card-preview__details')['overflow-y'], 'auto');
  assert.equal(regle('.rpg-annonce-sort__controls')['pointer-events'], 'auto');
  const mobile = postcss.parse(readFileSync(new URL('../src/games/rpg-mobile.css', import.meta.url), 'utf8'));
  const portrait = regle('.rpg-battle--touch .rpg-annonce-sort .rpg-hover-card-preview--annonce .rpg-hover-card-preview__layout', mobile);
  assert.equal(portrait['grid-template-columns'], 'minmax(0, 1fr)');
  assert.equal(portrait['justify-items'], 'center');
});

test('le même panneau contient illustration, informations, cible et les deux commandes', async () => {
  const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error' });
  try {
    const { HoverCardPreview } = await vite.ssrLoadModule('/src/games/RpgDuelPage.jsx');
    const { cardById } = await vite.ssrLoadModule('/src/games/rpgCards.js');
    for (const id of ['djinn-de-foudre', 'rapport-du-greffier']) {
      const dom = new JSDOM(renderToStaticMarkup(React.createElement(HoverCardPreview, {
        carte: cardById(id), variante: 'annonce',
        cible: { nom: 'Créature ciblée', illustrationId: 'chien-du-guet' },
        controls: React.createElement('div', { className: 'rpg-annonce-sort__controls' },
          React.createElement('button', { type: 'button' }, 'Répondre'),
          React.createElement('button', { type: 'button' }, 'Laisser passer')),
      })));
      try {
        const document = dom.window.document;
        const panneau = document.querySelector(cadre);
        assert.ok(panneau, id);
        assert.ok(panneau.querySelector('.rpg-hover-card-preview__face img'), 'illustration encadrée');
        assert.ok(panneau.querySelector('[aria-label="Détails de la carte annoncée"]'), 'fiche encadrée');
        assert.match(panneau.textContent, /Créature ciblée/);
        assert.deepEqual([...panneau.querySelectorAll('button')].filter(b => ['Répondre', 'Laisser passer'].includes(b.textContent)).map(b => b.textContent), ['Répondre', 'Laisser passer']);
        assert.equal(panneau.querySelector('.rpg-hover-card-preview__details .rpg-annonce-sort__controls'), null, 'les boutons ne défilent pas avec le texte');
        assert.equal(document.querySelectorAll('.rpg-hover-card-preview__layout').length, 1, 'un seul cadre commun');
      } finally { dom.window.close(); }
    }
  } finally { await vite.close(); }
});
