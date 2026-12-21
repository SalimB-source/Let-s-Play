import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { JSDOM } from 'jsdom';
import { createServer } from 'vite';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { plateauParId, vignettePlateau } from '../src/games/rpgPlateaux.js';

test('la nouvelle peinture égyptienne et sa vignette sont renouvelées, en 4K 16:9', () => {
  const p = plateauParId('necropole-des-dalles');
  assert.equal(p.fichier, 'plateau-necropole-des-dalles-v3.jpg');
  assert.match(vignettePlateau(p), /nil-cote-v3/);
  const b = readFileSync(new URL(`../public/${p.fichier}`, import.meta.url));
  let dimensions;
  for (let i = 2; i < b.length; i += 2 + b.readUInt16BE(i + 2)) {
    if (b[i + 1] >= 0xc0 && b[i + 1] <= 0xc3) { dimensions = [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)]; break; }
  }
  assert.deepEqual(dimensions, [3840, 2160]);
  assert.ok(b.length < 3_000_000);
});

test('les visuels restent décoratifs ; rivière limitée au Nil et spirale liée à l’état courant', async () => {
  const server = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom' });
  const dom = new JSDOM('<!doctype html><div id="root"></div>', { url: 'http://localhost/' });
  const oldWindow = globalThis.window, oldDocument = globalThis.document;
  globalThis.window = dom.window; globalThis.document = dom.window.document; globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  let root;
  try {
    const { default: River } = await server.ssrLoadModule('/src/games/RpgRiviereNil.jsx');
    const { TableCard } = await server.ssrLoadModule('/src/games/RpgDuelPage.jsx');
    root = createRoot(document.getElementById('root'));
    let clicks = 0;
    const entite = { id: 'stun', carteId: 'chien-du-guet', name: 'Chien', atk: 2, def: 2, pv: 2, pvMax: 2, etourdissementToursRestants: 1 };
    const render = (plateau = 'necropole-des-dalles') => act(async () => root.render(React.createElement('div', null,
      React.createElement(River, { plateau, cote: 'joueur' }),
      React.createElement(River, { plateau, cote: 'adverse' }),
      React.createElement(TableCard, { entite, cote: 'joueur', onClick: () => clicks++ }))));
    await render();
    assert.equal(document.querySelectorAll('[data-riviere-nil]').length, 2);
    const ids = [...document.querySelectorAll('filter[id]')].map(e => e.id);
    assert.equal(new Set(ids).size, 4, 'courant et vent : filtres indépendants pour les deux moitiés');
    assert.equal(document.querySelectorAll('[data-nil-animation="courant"]').length, 2, 'le courant anime le Nil');
    assert.equal(document.querySelectorAll('[data-nil-animation="vent"]').length, 2, 'le vent agite les palmiers de la rive');
    assert.ok(document.querySelector('clipPath rect[x="3400"][y="0"][height="2160"]'), 'le courant suit le Nil, sur le bord droit');
    assert.equal(document.querySelector('[data-riviere-nil]').getAttribute('aria-hidden'), 'true');
    assert.equal(document.querySelector('button.rpg-card').dataset.etourdie, 'true');
    assert.ok(document.querySelector('[data-affliction="etourdissement"] svg path'));
    await act(async () => document.querySelector('button.rpg-card').click()); assert.equal(clicks, 1);
    entite.etourdissementToursRestants = 0;
    await render('cour-de-l-empereur');
    assert.equal(document.querySelector('[data-affliction="etourdissement"]'), null);
    assert.equal(document.querySelector('button.rpg-card').dataset.etourdie, undefined);
    assert.equal(document.querySelector('[data-riviere-nil]'), null);
  } finally {
    if (root) await act(async () => root.unmount());
    await server.close(); dom.window.close(); globalThis.window = oldWindow; globalThis.document = oldDocument;
    delete globalThis.IS_REACT_ACT_ENVIRONMENT;
  }
});
