import test from 'node:test';
import assert from 'node:assert/strict';
import React, { act } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createRoot } from 'react-dom/client';
import { createServer } from 'vite';
import { JSDOM } from 'jsdom';

// Créatures ordinaires des cinq couleurs, un Défenseur, un héros et une hybride.
const rgb = hex => `rgb(${hex.slice(1).match(/../g).map(v => parseInt(v, 16)).join(', ')})`;
const exemples = ['ashigaru-des-braises', 'porteuse-de-cruches', 'chien-du-guet',
  'viking-des-neiges', 'chacal-du-seuil', 'garde-du-voile', 'yamina',
  'chevaliere-du-baton-sacre'];

test('toutes les créatures ont le contour fixe des Défenseurs dans leur couleur, sans gagner Défenseur', async () => {
  const server = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error' });
  try {
    const { TableCard } = await server.ssrLoadModule('/src/games/RpgDuelPage.jsx');
    const { cardById, cardFrameColor } = await server.ssrLoadModule('/src/games/rpgCards.js');
    const { estDefenseur } = await server.ssrLoadModule('/src/games/rpgDefenseur.js');
    for (const id of exemples) for (const cote of ['joueur', 'ennemi']) {
      const carte = cardById(id);
      assert.ok(carte, id);
      const entite = { id: `test-${id}`, carteId: id, name: carte.name, atk: carte.atk, def: carte.def, pv: carte.def, pvMax: carte.def, ready: true };
      const avant = JSON.stringify(entite);
      for (const moba of [null, { className: 'moba__slot' }]) {
        const dom = new JSDOM(renderToStaticMarkup(React.createElement(TableCard, { entite, cote, moba })));
        try {
          const contours = dom.window.document.querySelectorAll('[data-contour-creature]');
          assert.equal(contours.length, 1, `${id} : un seul contour`);
          const trait = contours[0].querySelector('rect');
          assert.equal(trait.style.stroke, rgb(cardFrameColor(carte)), `${id} : couleur exacte du catalogue`);
          assert.equal(trait.getAttribute('width'), '98');
          assert.equal(trait.getAttribute('vector-effect'), 'non-scaling-stroke');
          assert.equal(contours[0].getAttribute('aria-hidden'), 'true');
          assert.equal(Boolean(dom.window.document.querySelector('.rpg-card__resonance--garde')), estDefenseur(entite), 'le signal Défenseur reste réservé aux Défenseurs');
          assert.equal(JSON.stringify(entite), avant, 'aucune mutation de jeu');
        } finally { dom.window.close(); }
      }
    }
    const dom = new JSDOM(renderToStaticMarkup(React.createElement(TableCard, {
      entite: { id: 'site', carteId: 'source-de-bimini', name: 'Site', heures: { restants: 1 } }, cote: 'joueur',
    })));
    assert.equal(dom.window.document.querySelector('[data-contour-creature]'), null, 'les Sites ne deviennent pas des créatures');
    dom.window.close();
  } finally { await server.close(); }
});

test('Conquête simplifiée et illustrée : chaque créature des deux camps porte sa couleur, les cases vides et Sites restent inchangés', async () => {
  const server = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error' });
  const dom = new JSDOM('<!doctype html><div id="root"></div>', { url: 'http://localhost/', pretendToBeVisual: true });
  const keys = ['window', 'document', 'IS_REACT_ACT_ENVIRONMENT'];
  const previous = Object.fromEntries(keys.map(k => [k, Object.getOwnPropertyDescriptor(globalThis, k)]));
  Object.assign(globalThis, { window: dom.window, document: dom.window.document, IS_REACT_ACT_ENVIRONMENT: true });
  let root;
  try {
    const { default: Board } = await server.ssrLoadModule('/src/games/RpgMobaBoard.jsx');
    const { RPG_RENDU_MOBA } = await server.ssrLoadModule('/src/games/RpgDuelPage.jsx');
    const { rpgMobaNouveauDuel } = await server.ssrLoadModule('/src/games/rpgMobaLocal.js');
    const { cardById, cardFrameColor } = await server.ssrLoadModule('/src/games/rpgCards.js');
    for (const complet of [false, true]) {
      const cartes = ['ashigaru-des-braises', 'garde-du-voile', 'chevaliere-du-baton-sacre', 'source-de-bimini'];
      const initialiser = () => {
        const deck = Array(30).fill('ashigaru-des-braises');
        const duel = rpgMobaNouveauDuel({ joueurDeck: deck, sorcierDeck: deck, rng: () => .5 });
        for (const [i, carteId] of cartes.entries()) {
          const side = i < 2 ? 'joueur' : 'sorcier';
          const carte = cardById(carteId);
          const entite = { id: `test-${i}`, carteId, name: carte.name, atk: carte.atk ?? 0, def: carte.def ?? 1,
            pv: carte.def ?? 1, pvMax: carte.def ?? 1, ready: true, malInvocation: false, mobaLane: 'left', armes: [] };
          duel[side].creatures.push(entite);
          duel.moba.lanes[0].slots[side][i % 2] = entite.id;
        }
        return duel;
      };
      root = createRoot(document.getElementById('root'));
      await act(async () => root.render(React.createElement(Board, { initialiser, onQuitter: () => {}, ...(complet ? { rendu: RPG_RENDU_MOBA } : {}) })));
      assert.equal(document.querySelectorAll('[data-contour-creature]').length, 3);
      for (let i = 0; i < cartes.length; i++) {
        const cellule = document.querySelector(`[data-moba-entity="test-${i}"]`);
        assert.ok(cellule, `${cartes[i]} visible`);
        const contour = cellule.querySelector('[data-contour-creature]');
        if (i === 3) assert.equal(contour, null, 'pas de cadre de créature sur le Site');
        else assert.equal(contour.querySelector('rect').style.stroke, rgb(cardFrameColor(cardById(cartes[i]))));
      }
      await act(async () => root.unmount()); root = null;
    }
  } finally {
    if (root) await act(async () => root.unmount());
    await server.close(); dom.window.close();
    for (const [key, descriptor] of Object.entries(previous)) {
      if (descriptor) Object.defineProperty(globalThis, key, descriptor);
      else delete globalThis[key];
    }
  }
});
