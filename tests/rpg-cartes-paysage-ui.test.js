import test from 'node:test';
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';
import { createServer } from 'vite';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';

test('une ancienne carte large revient à une seule case et à sa face normale', async () => {
  const server = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom' });
  const dom = new JSDOM('<!doctype html><div id="root"></div>', { url: 'http://localhost/' });
  const oldWindow = globalThis.window, oldDocument = globalThis.document;
  globalThis.window = dom.window; globalThis.document = dom.window.document; globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  let root;
  try {
    const { TableCard, CreatureSlots } = await server.ssrLoadModule('/src/games/RpgDuelPage.jsx');
    const { cardArtEntite } = await server.ssrLoadModule('/src/games/rpgCardArt.js');
    const e = { id: 'jarl', carteId: 'jarl-au-marteau-de-guerre', name: 'Jarl', atk: 3, def: 5, pv: 5, pvMax: 5, emplacement: 1, largeurCases: 2, ready: true };
    root = createRoot(document.getElementById('root'));
    await act(async () => root.render(React.createElement('div', null,
      React.createElement(CreatureSlots, { camp: { creatures: [e] }, cote: 'joueur', maximum: 8, deuxLignes: true, choixEmplacement: true, ligneChoisissable: 'front', casesPoseLegales: [0], onChoisirEmplacement: () => {} }),
      React.createElement(TableCard, { entite: e, cote: 'joueur', caseEssai: 2, onClick: () => {} }))));
    assert.equal(document.querySelectorAll('[data-entity-id="jarl"]').length, 1);
    const carte = document.querySelector('[data-entity-id="jarl"]');
    assert.equal(carte.dataset.largeurCases, undefined); assert.equal(carte.style.getPropertyValue('--largeur-cases'), '1');
    assert.equal(document.querySelector('.rpg-empreinte-large'), null);
    assert.equal(carte.querySelector('.rpg-card__img').getAttribute('src'), cardArtEntite(e));
    assert.equal(carte.querySelector('.rpg-card__img--paysage'), null);
    assert.equal(carte.querySelector('.rpg-card__img--paysage-prolonge'), null);
    assert.equal(carte.querySelector('.rpg-card__img--paysage-fond'), null);
    assert.equal(document.querySelectorAll('[data-creature-slot-occupe="true"]').length, 1);
    assert.equal(document.querySelectorAll('[data-creature-slot-choix="true"]').length, 1);
  } finally {
    if (root) await act(async () => root.unmount());
    await server.close(); dom.window.close(); globalThis.window = oldWindow; globalThis.document = oldDocument; delete globalThis.IS_REACT_ACT_ENVIRONMENT;
  }
});
