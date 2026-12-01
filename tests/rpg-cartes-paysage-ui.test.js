import test from 'node:test';
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';
import { createServer } from 'vite';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { readFile } from 'node:fs/promises';

test('une carte large a une seule face et le bon nombre de cases occupées', async () => {
  const server = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom' });
  const dom = new JSDOM('<!doctype html><div id="root"></div>', { url: 'http://localhost/' });
  const oldWindow = globalThis.window, oldDocument = globalThis.document;
  globalThis.window = dom.window; globalThis.document = dom.window.document; globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  let root;
  try {
    const { TableCard, CreatureSlots } = await server.ssrLoadModule('/src/games/RpgDuelPage.jsx');
    const e = { id: 'jarl', carteId: 'jarl-au-marteau-de-guerre', name: 'Jarl', atk: 3, def: 5, pv: 5, pvMax: 5, emplacement: 1, largeurCases: 2, ready: true };
    root = createRoot(document.getElementById('root'));
    await act(async () => root.render(React.createElement('div', null,
      React.createElement(CreatureSlots, { camp: { creatures: [e] }, cote: 'joueur', maximum: 8, deuxLignes: true, choixEmplacement: true, ligneChoisissable: 'front', casesPoseLegales: [0], onChoisirEmplacement: () => {} }),
      React.createElement(TableCard, { entite: e, cote: 'joueur', caseEssai: 2, onClick: () => {} }))));
    assert.equal(document.querySelectorAll('[data-entity-id="jarl"]').length, 1);
    const carte = document.querySelector('[data-entity-id="jarl"]');
    assert.equal(carte.dataset.largeurCases, '2'); assert.equal(carte.style.getPropertyValue('--largeur-cases'), '2');
    assert.match(carte.querySelector('.rpg-card__img--paysage').getAttribute('src'), /cards\/landscape\/plein\/jarl-au-marteau-de-guerre\.jpg/);
    assert.ok(carte.querySelector('.rpg-card__img--paysage-prolonge'));
    assert.ok(carte.querySelector('.rpg-card__img--paysage-fond'));
    assert.equal(document.querySelectorAll('[data-creature-slot-occupe="true"]').length, 2);
    assert.equal(document.querySelectorAll('[data-creature-slot-choix="true"]').length, 1);
    const css = await readFile(new URL('../src/games/rpg-mana-essai.css', import.meta.url), 'utf8');
    assert.match(css, /grid-column:\s*var\(--case-col\)\s*\/\s*span var\(--largeur-cases\)/);
    assert.match(css, /rpg-card__img--paysage\s*\{\s*object-fit:\s*contain/);
  } finally {
    if (root) await act(async () => root.unmount());
    await server.close(); dom.window.close(); globalThis.window = oldWindow; globalThis.document = oldDocument; delete globalThis.IS_REACT_ACT_ENVIRONMENT;
  }
});
