import test from 'node:test';
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';
import { createServer } from 'vite';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';

// Le même composant de table et les mêmes pierres sont utilisés en Duel,
// en Conquête, sur les cartes étroites et dans les aperçus.
test('Dégradation garde l’icône Poison rouge, son aide et sa fiole dans la carte et l’aperçu', async () => {
  const server = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom' });
  const dom = new JSDOM('<!doctype html><div id="root"></div>', { url: 'http://localhost/' });
  const oldWindow = globalThis.window, oldDocument = globalThis.document;
  globalThis.window = dom.window; globalThis.document = dom.window.document;
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  let root;
  try {
    const { TableCard } = await server.ssrLoadModule('/src/games/RpgDuelPage.jsx');
    const { PastillesCarte } = await server.ssrLoadModule('/src/games/effetIcons.jsx');
    const { cardById } = await server.ssrLoadModule('/src/games/rpgCards.js');
    const { actualiserStatsApercu } = await server.ssrLoadModule('/src/games/rpgApercuStatistiques.js');
    const entite = { id: 'cible', carteId: 'chien-du-guet', name: 'Chien du guet', atk: 1, def: 2, pv: 2, pvMax: 3,
      degradation: { toursRestants: 2 }, poison: { degats: 1, toursRestants: 2 } };
    let clics = 0;
    root = createRoot(document.getElementById('root'));
    const render = () => act(async () => root.render(React.createElement('div', { className: 'rpg-battle is-reduced' },
      React.createElement(TableCard, { entite, cote: 'joueur', onClick: () => clics++ }),
      React.createElement('section', { id: 'apercu' }, React.createElement(PastillesCarte, { carte: cardById('cueilletteuse-de-lichens') })))));
    await render();
    const carte = document.querySelector('button.rpg-card');
    assert.match(carte.getAttribute('aria-label'), /dégradée.*-1\/-1.*2 prochains tours/);
    assert.match(carte.getAttribute('aria-label'), /sans descendre sous 1 PV ni 1 de défense/);
    assert.equal(JSON.parse(carte.dataset.apercuEntite).degradation.toursRestants, 2);
    assert.ok(carte.querySelector('[data-symbole="i-poison"][data-pierre="braise"]'), 'l’affliction a sa pierre rouge');
    assert.ok(carte.querySelector('[data-symbole="i-poison"][data-pierre="venin"]'), 'Poison reste vert');
    assert.ok(document.querySelector('#apercu [data-symbole="i-poison"][data-pierre="braise"]'), 'le mot-clé de la porteuse est rouge aussi');
    assert.match(document.querySelector('#apercu').textContent, /Dégradation/);
    assert.ok(carte.querySelector('[data-fiole="degradation"] [fill="#e43345"]'));
    assert.ok(carte.querySelector('[data-fiole="poison"] [fill="#6fd31f"]'));
    await act(async () => carte.click());
    assert.equal(clics, 1, 'aucun décor ne bloque les actions');

    entite.degradation = { toursRestants: 1 };
    const visuel = actualiserStatsApercu({ id: entite.id, carteId: entite.carteId, degradation: { toursRestants: 2 } }, { joueur: { creatures: [entite] } });
    assert.equal(visuel.degradation.toursRestants, 1, 'l’aperçu ouvert suit le compte à rebours');
    await render();
    assert.match(carte.getAttribute('aria-label'), /son prochain tour/);
    entite.degradation = null;
    await render();
    assert.equal(carte.querySelector('[data-fiole="degradation"]'), null);
    assert.equal(carte.querySelector('[data-symbole="i-poison"][data-pierre="braise"]'), null);
    assert.ok(carte.querySelector('[data-fiole="poison"]'), 'la fin de Dégradation ne nettoie pas Poison');
  } finally {
    if (root) await act(async () => root.unmount());
    await server.close(); dom.window.close();
    globalThis.window = oldWindow; globalThis.document = oldDocument;
    delete globalThis.IS_REACT_ACT_ENVIRONMENT;
  }
});
