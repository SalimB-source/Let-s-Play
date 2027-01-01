import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';
import { JSDOM } from 'jsdom';
import { RPG_NATURE_CREATURES, RPG_TOUR_SAUVAGE_DECKS } from '../src/games/rpgToursMondeSauvage.js';
import { CARD_FRAME_COLORS, RPG_DUEL_CARDS, RPG_ELEMENTS, cardFrameElements } from '../src/games/rpgCards.js';
import { RPG_COULEURS } from '../src/games/rpgDuel.js';
import { cadresSablier, cadreChrome, couleursSablier } from '../src/games/rpgCadreSablier.js';

const vert = CARD_FRAME_COLORS.nature.color;

test('les seize créatures de la Sylve ont un cadre vert, y compris les défenseurs et mythiques', () => {
  assert.equal(RPG_NATURE_CREATURES.length, 16);
  const utilisees = new Set(['sylve-eclaireuse', 'sylve-gardiennes', 'sylve-ancien'].flatMap(id => RPG_TOUR_SAUVAGE_DECKS[id]));
  assert.deepEqual([...utilisees].sort(), RPG_NATURE_CREATURES.map(c => c.id).sort());
  for (const carte of RPG_NATURE_CREATURES) {
    assert.deepEqual(cardFrameElements(carte), ['nature'], carte.id);
    assert.deepEqual(couleursSablier(carte), [vert, vert], carte.id);
    for (const ecu of [false, true]) {
      const cadres = cadresSablier(carte, { ecu });
      for (const format of ['carte', 'haute', 'table']) {
        assert.notEqual(cadres[format], cadresSablier({ ...carte, element: 'inconnu' }, { ecu })[format], `${carte.id} ${format} : pas de repli doré`);
      }
      if (carte.rarity === 'mythique') assert.match(decodeURIComponent(cadreChrome(carte, { ecu }).table), new RegExp(vert));
    }
  }
});

test('Nature reste une identité visuelle IA, sans nouvelle couleur jouable ni changement des autres cadres', () => {
  assert.equal(RPG_ELEMENTS.includes('nature'), false);
  assert.equal(RPG_COULEURS.includes('nature'), false);
  assert.equal(RPG_DUEL_CARDS.some(c => c.element === 'nature'), false);
  assert.deepEqual(cardFrameElements({ element: 'nature' }), []);
  assert.deepEqual(cardFrameElements(null), []);
  for (const element of RPG_ELEMENTS) {
    assert.deepEqual(couleursSablier({ element }), [CARD_FRAME_COLORS[element].color, CARD_FRAME_COLORS[element].color]);
  }
  assert.deepEqual(cardFrameElements({ colors: ['tenebres', 'braise', 'eau'] }), ['braise', 'eau', 'tenebres']);
  const css = readFileSync(new URL('../src/games/rpg-element-carte.css', import.meta.url), 'utf8');
  assert.match(css, /\.rpg-card__element-gemme--nature\s*\{[^}]*--gemme-clair:\s*#b6e69b;[^}]*--gemme-sombre:\s*#32683f;/);
});

test('la Sylve affiche sa gemme verte et son arbre sur le plateau Duel/Conquête, en aperçu, mulligan et vignette', async () => {
  const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error' });
  try {
    const { TableCard, HoverCardPreview, RPG_RENDU_MOBA } = await vite.ssrLoadModule('/src/games/RpgDuelPage.jsx');
    const { default: Face } = await vite.ssrLoadModule('/src/games/RpgFaceCarte.jsx');
    const { ElementEmblem } = await vite.ssrLoadModule('/src/games/rpgEmblemes.jsx');
    const { elementsDeCarte } = await vite.ssrLoadModule('/src/games/RpgElementCarte.jsx');
    const arbre = renderToStaticMarkup(React.createElement(ElementEmblem, { element: 'nature' }));
    assert.notEqual(arbre.replaceAll('nature', 'sable'), renderToStaticMarkup(React.createElement(ElementEmblem, { element: 'sable' })), 'un vrai dessin dédié, pas le sablier de repli');
    assert.deepEqual(elementsDeCarte({ element: 'nature' }), []);
    for (const carte of RPG_NATURE_CREATURES) {
      const entite = { id: `sylve-${carte.id}`, carteId: carte.id, name: carte.name, atk: carte.atk, def: carte.def, pv: carte.def, pvMax: carte.def, ready: true };
      for (const [Composant, props] of [
        [TableCard, { entite, cote: 'sorcier' }],
        [TableCard, { entite, cote: 'sorcier', moba: { className: 'moba__slot' } }],
        [HoverCardPreview, { entite, variante: 'catalogue' }],
        [HoverCardPreview, { entite, variante: 'appui-long' }],
        [RPG_RENDU_MOBA.CarteMulligan, { index: 0, onBasculer() {} }],
        [Face, {}],
      ]) {
        const html = renderToStaticMarkup(React.createElement(Composant, { carte, ...props }));
        const dom = new JSDOM(html);
        try {
          const doc = dom.window.document;
          const gemme = doc.querySelector('.rpg-card__element-gemme--nature');
          assert.ok(gemme, `${carte.id} ${Composant.name}`);
          assert.equal(doc.querySelectorAll('.rpg-card__element-gemme').length, 1);
          assert.equal(gemme.dataset.nom, 'Nature');
          assert.equal(gemme.querySelector('svg').outerHTML, arbre);
          const face = doc.querySelector('.rpg-face-moderne');
          assert.ok(face.getAttribute('style').includes(`--face-teinte:${vert}`), carte.id);
          if (carte.defenseur) assert.equal(face.dataset.forme, 'ecu');
        } finally { dom.window.close(); }
      }
    }
  } finally { await vite.close(); }
});
