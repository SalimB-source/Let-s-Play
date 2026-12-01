import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import React, { act, createRef } from 'react';
import { createRoot } from 'react-dom/client';
import { JSDOM } from 'jsdom';
import { createServer } from 'vite';

for (const moba of [false, true]) test(`liens pointillés ${moba ? 'Conquête' : 'Duel'} : positions, clics et disparition`, async () => {
  const dom = new JSDOM('<!doctype html><div id="root"></div>', { url: 'http://localhost/', pretendToBeVisual: true });
  const keys = ['window', 'document', 'IS_REACT_ACT_ENVIRONMENT'];
  const previous = Object.fromEntries(keys.map(key => [key, Object.getOwnPropertyDescriptor(globalThis, key)]));
  Object.assign(globalThis, { window: dom.window, document: dom.window.document, IS_REACT_ACT_ENVIRONMENT: true });
  let animations = 0, clics = 0, cibleX = 180;
  dom.window.HTMLElement.prototype.animate = () => { animations++; };
  const rect = (left, top, width, height) => ({ left, top, width, height, right: left + width, bottom: top + height });
  dom.window.Element.prototype.getBoundingClientRect = function () {
    if (this.classList.contains('rpg-liens-defenseur')) return rect(10, 20, 500, 400);
    const id = this.dataset.entityId ?? this.closest('[data-moba-entity]')?.dataset.mobaEntity;
    if (id === 'a') return rect(50, 260, 100, 80);
    if (id === 'garde') return rect(cibleX, 80, 100, 80);
    if (id === 'garde2') return rect(320, 80, 100, 80);
    return rect(10, 20, 500, 400);
  };
  const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error' });
  let root;
  try {
    const { RpgAttractionDefenseur, RpgLiensDefenseur } = await vite.ssrLoadModule('/src/games/RpgAttractionDefenseur.jsx');
    const ref = createRef();
    const attraction = { defenseurId: 'garde', nom: 'Garde', defenseurs: [{ id: 'garde', nom: 'Garde' }, { id: 'garde2', nom: 'Garde 2' }] };
    const card = (id, contenu) => moba
      ? React.createElement('div', { key: id, 'data-moba-entity': id }, React.createElement('button', { className: 'moba__slot', onClick: () => clics++ }, contenu))
      : React.createElement('button', { key: id, 'data-entity-id': id, onClick: () => clics++ }, contenu);
    root = createRoot(document.getElementById('root'));
    const rendre = (actif) => act(async () => root.render(React.createElement('div', { className: moba ? 'moba__battlefield' : 'card-table', ref },
      React.createElement(RpgLiensDefenseur, { surfaceRef: ref, attractions: actif ? new Map([['joueur:a', attraction]]) : new Map() }),
      card('a', React.createElement(RpgAttractionDefenseur, { attraction: actif ? attraction : null })), card('garde'), card('garde2'))));
    await rendre(true);
    const lignes = () => [...document.querySelectorAll('.rpg-liens-defenseur line')];
    assert.equal(lignes().length, 2, 'un lien vers chaque Défenseur prioritaire');
    assert.deepEqual(lignes().map(el => el.dataset.defenseur), ['garde', 'garde2']);
    assert.equal(lignes()[0].getAttribute('x1'), '118.9');
    assert.equal(lignes()[0].getAttribute('y1'), '240');
    assert.equal(lignes()[0].getAttribute('x2'), '191.1');
    assert.equal(lignes()[0].getAttribute('y2'), '140');
    assert.equal(animations, 0, 'la carte ne reçoit aucune animation de déplacement');
    await act(async () => document.querySelector('button').click());
    assert.equal(clics, 1, 'le repère ne bloque pas la carte');
    cibleX = 220;
    await act(async () => { window.dispatchEvent(new dom.window.Event('resize')); await new Promise(r => setTimeout(r, 40)); });
    assert.notEqual(lignes()[0].getAttribute('x2'), '191.1', 'la position suit le redimensionnement');
    await rendre(false);
    assert.equal(document.querySelector('.rpg-liens-defenseur'), null);
    assert.equal(document.querySelector('[data-attraction-defenseur]'), null);
  } finally {
    if (root) await act(async () => root.unmount());
    await vite.close(); dom.window.close();
    for (const [key, descriptor] of Object.entries(previous)) { if (descriptor) Object.defineProperty(globalThis, key, descriptor); else delete globalThis[key]; }
  }
});

test('les pointillés restent visibles mais immobiles en mouvement réduit', () => {
  const css = readFileSync(new URL('../src/games/rpg-attraction-defenseur.css', import.meta.url), 'utf8');
  assert.match(css, /stroke-dasharray:\s*1 9/);
  assert.match(css, /pointer-events:\s*none/);
  assert.match(css, /prefers-reduced-motion:\s*reduce/);
  assert.match(css, /\[data-anim-reduite="true"\].*animation:\s*none/s);
});
