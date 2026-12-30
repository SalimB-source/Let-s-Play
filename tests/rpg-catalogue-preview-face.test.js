import test from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';
import { JSDOM, VirtualConsole } from 'jsdom';
import { readFileSync } from 'node:fs';

const lire = (nom) => readFileSync(new URL(`../src/games/${nom}`, import.meta.url), 'utf8');

test('catalogue : même face que les previews, sauf le type de créature déplacé sous l’aperçu', async () => {
  const vite = await createServer({
    server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'silent',
    ssr: { external: ['react', 'react-dom', 'react-dom/server', 'react/jsx-runtime', 'react/jsx-dev-runtime'] },
  });
  try {
    const { HoverCardPreview } = await vite.ssrLoadModule('/src/games/RpgDuelPage.jsx');
    const { cardById, carteEstArme } = await vite.ssrLoadModule('/src/games/rpgCards.js');
    for (const id of ['chien-du-guet', 'archere-viking-du-givre', 'tempete-de-sable', 'trait-de-braise', 'jitte-d-amayas', 'echoppe-des-dinars', 'temple-des-dunes-sans-fin']) {
      const carte = cardById(id);
      assert.ok(carte, id);
      const seul = renderToStaticMarkup(React.createElement(HoverCardPreview, { carte, faceSeulement: true }));
      const complet = renderToStaticMarkup(React.createElement(HoverCardPreview, { carte, variante: 'catalogue' }));
      const dom = new JSDOM(`<div id="grille">${seul}</div><div id="fiche">${complet}</div>`);
      try {
        const grille = dom.window.document.querySelector('#grille');
        const face = grille.querySelector('.rpg-hover-card-preview__face');
        const preview = dom.window.document.querySelector('#fiche .rpg-hover-card-preview__face');
        face.querySelector('.rpg-art-ecrit').removeAttribute('loading');
        if (['creature', 'hero'].includes(carte.kind)) {
          assert.ok(face.querySelector('.rpg-face-moderne__type'), 'le type reste sur la vignette');
          assert.equal(preview.querySelector('.rpg-face-moderne__type'), null);
          assert.ok(dom.window.document.querySelector('#fiche .rpg-hover-card-preview__creature-type'));
          face.querySelector('.rpg-face-moderne__type').remove();
        }
        assert.equal(face.outerHTML, preview.outerHTML, id);
        assert.equal(grille.querySelector('[role="tooltip"], .rpg-hover-card-preview__details, .rpg-card-catalogue__zoom'), null);
        // Une arme écrit son bonus signé, comme en main ; un sort n'a pas de chiffres.
        const arme = carteEstArme(carte);
        assert.equal(Boolean(face.querySelector('.rpg-card__foot')), arme || ['creature', 'hero'].includes(carte.kind));
        if (arme) for (const valeur of face.querySelectorAll('.rpg-stat-value')) assert.match(valeur.textContent, /^[+-]\d+$/, id);
        if (carte.activation) assert.ok(face.querySelector('.rpg-card__effet-badge'), id);
      } finally { dom.window.close(); }
    }
  } finally { await vite.close(); }
});

test('catalogue : stock et prix centrés hors de la face ; icônes et statistiques utilisent les règles des previews', () => {
  const css = ['rpg-battle.css', 'effet-icons.css', 'rpg-card-copy-badge.css', 'rpg-or.css'].map(lire).join('\n');
  const face = `<div class="rpg-hover-card-preview__face"><img><span class="rpg-mana-cost rpg-mana-cost--or"></span><span class="rpg-card-icones rpg-card-icones--colonne rpg-card-icones--apercu"><svg class="rpg-effet-icone"></svg></span><footer class="rpg-card__foot"><span class="rpg-card__stat--atk"><svg class="rpg-stat-icon"></svg>2</span></footer></div>`;
  const dom = new JSDOM(`<style>${css}</style><div class="rpg-battle"><article class="rpg-card-catalogue__card is-locked"><div class="rpg-card-catalogue__stock-prix"><span class="rpg-card-copy-badge">×0</span><span class="rpg-card-catalogue__prix">150 ◈</span></div><div class="rpg-card-catalogue__visuel">${face}</div></article><aside class="rpg-hover-card-preview rpg-hover-card-preview--catalogue">${face}</aside></div>`, { virtualConsole: new VirtualConsole() });
  try {
    const get = (selecteur) => dom.window.getComputedStyle(dom.window.document.querySelector(selecteur));
    assert.equal(get('.rpg-card-catalogue__stock-prix').justifyContent, 'center');
    assert.notEqual(get('.rpg-card-catalogue__prix').position, 'absolute');
    assert.notEqual(get('.rpg-card-copy-badge').position, 'absolute');
    for (const cible of ['.rpg-card-icones', '.rpg-mana-cost', '.rpg-card__stat--atk', '.rpg-stat-icon']) {
      const catalogue = get(`.rpg-card-catalogue__visuel ${cible}`);
      const preview = get(`aside ${cible}`);
      for (const prop of ['width', 'height', 'fontSize', 'padding', '--rpg-plaque-taille', '--rpg-cout-taille']) {
        assert.equal(catalogue.getPropertyValue(prop), preview.getPropertyValue(prop), `${cible} ${prop}`);
      }
      assert.doesNotMatch(catalogue.filter, /grayscale/, 'le verrouillage ne modifie pas le rendu de la face');
    }
  } finally { dom.window.close(); }
});
