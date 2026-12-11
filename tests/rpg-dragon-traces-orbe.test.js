import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { JSDOM } from 'jsdom';
import React, { act, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';
import { cardById } from '../src/games/rpgCards.js';
import { elementTraceDragon, playTracesDragon, RPG_TRACES_DRAGON_DUREE } from '../src/games/rpgTracesDragon.js';
import { projectilesCombat } from '../src/games/rpgProjectilesCombat.js';
import { rpgMobaProjectiles } from '../src/games/rpgMobaCinematiques.js';

const dragons = [
  ['dragon-du-brasier', 'braise'], ['dragon-du-givre', 'neige'], ['drake-des-marees', 'eau'],
  ['dragon-des-sables', 'sable'], ['dragon-de-la-malediction', 'tenebres'],
];
function scene() {
  const dom = new JSDOM('<div id="table"><button id="carte"></button></div>');
  const table = dom.window.document.getElementById('table'), card = dom.window.document.getElementById('carte');
  table.getBoundingClientRect = () => ({ left: 20, top: 30, width: 400, height: 300 });
  card.getBoundingClientRect = () => ({ left: 80, top: 100, width: 50, height: 70 });
  Object.defineProperty(table, 'offsetWidth', { value: 800 });
  Object.defineProperty(table, 'offsetHeight', { value: 600 });
  return { dom, table, card };
}
for (const [id, element] of dragons) test(`${id} : traits élémentaires au sol, hors de la carte, annulation propre`, () => {
  const { dom, table, card } = scene();
  const stop = playTracesDragon(table, card, cardById(id), false);
  try {
    assert.equal(elementTraceDragon(cardById(id)), element);
    const root = table.querySelector(`[data-traces-dragon="${id}"]`);
    assert.ok(root.classList.contains(`rpg-traces-dragon--${element}`));
    assert.equal(root.parentNode, table, 'aucun rognage par la face de carte');
    assert.equal(root.getAttribute('aria-hidden'), 'true');
    assert.equal(root.style.left, '170px', 'conversion écran -> table zoomée');
    assert.equal(parseFloat(root.style.top).toFixed(1), '243.6');
    assert.equal(root.querySelectorAll('svg path').length, 8);
    assert.equal(root.querySelectorAll('.rpg-traces-dragon__grain').length, 8);
    stop(); stop(); assert.equal(table.querySelector('[data-traces-dragon]'), null);
  } finally { stop(); dom.window.close(); }
});

test('ni faux Dragon dans le nom, ni sort draconique, ni mode réduit', () => {
  for (const id of ['drakkar-a-tete-de-dragon', 'essor-des-dragons', 'chien-du-guet']) {
    assert.equal(elementTraceDragon(cardById(id)), null);
  }
  const { dom, table, card } = scene();
  try {
    playTracesDragon(table, card, cardById('dragon-du-brasier'), true)();
    playTracesDragon(table, card, cardById('chien-du-guet'), false)();
    assert.equal(table.children.length, 1);
  } finally { dom.window.close(); }
});

test('la trace disparaît à sa durée prévue sans toucher au plateau', t => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const { dom, table, card } = scene();
  const stop = playTracesDragon(table, card, cardById('dragon-du-givre'), false);
  try {
    assert.ok(table.querySelector('[data-traces-dragon]'));
    t.mock.timers.tick(RPG_TRACES_DRAGON_DUREE + 1);
    assert.equal(table.querySelector('[data-traces-dragon]'), null);
    assert.equal(table.querySelector('#carte'), card);
  } finally { stop(); dom.window.close(); }
});

test('l’orbe conserve départ et destination même si la cible meurt, Duel et Conquête', () => {
  const animation = { id: 8, type: 'projectile-combat', variante: 'orbe-chaos',
    source: { type: 'creature', cote: 'joueur', entiteId: 'archonte' },
    cible: { type: 'creature', cote: 'sorcier', entiteId: 'victime' } };
  const depart = { left: 20, top: 100, width: 40, height: 60 }, cible = { left: 200, top: 20, width: 40, height: 60 };
  const [tir] = projectilesCombat([animation], [{ ...depart, entityId: 'archonte' }, { ...cible, entityId: 'victime' }]);
  assert.equal(tir.variante, 'orbe-chaos'); assert.equal(tir.x, 40); assert.equal(tir.y, 130);
  assert.equal(tir.dx, 180); assert.equal(tir.dy, -80);
  const avant = { animationSeq: 7, cartes: [
    { entityId: 'archonte', laneId: 'left', side: 'joueur', slot: 0 },
    { entityId: 'victime', laneId: 'right', side: 'sorcier', slot: 0 },
  ], positions: { cases: { 'left:joueur:0': depart, 'right:sorcier:0': cible } } };
  const [moba] = rpgMobaProjectiles(avant, { combatAnimations: [animation], moba: { lanes: [] } });
  assert.equal(moba.variante, 'orbe-chaos'); assert.equal(moba.dx, tir.dx); assert.equal(moba.dy, tir.dy);
});

test('le rendu partagé de l’orbe comporte boule, traînée violette et impact à destination', async () => {
  const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error' });
  try {
    const { default: Projectile } = await vite.ssrLoadModule('/src/games/RpgProjectileCombat.jsx');
    for (const moba of [false, true]) {
      const dom = new JSDOM(renderToStaticMarkup(React.createElement(Projectile, { moba,
        tir: { variante: 'orbe-chaos', x: 10, y: 20, dx: 80, dy: -40, angle: -26 } })));
      try {
        const fx = dom.window.document.querySelector('[data-orbe-chaos]');
        assert.equal(fx.getAttribute('aria-hidden'), 'true');
        assert.equal(fx.style.getPropertyValue('--orbe-dx'), '80px');
        assert.equal(fx.style.getPropertyValue('--orbe-dy'), '-40px');
        assert.ok(fx.querySelector('.rpg-orbe-chaos__boule'));
        assert.ok(fx.querySelector('.rpg-orbe-chaos__trainee'));
        assert.equal(fx.querySelectorAll('.rpg-orbe-chaos__impact > b').length, 6);
        assert.equal(fx.querySelector('button'), null);
      } finally { dom.window.close(); }
    }
  } finally { await vite.close(); }
  for (const fichier of ['rpg-traces-dragon.css', 'rpg-orbe-chaos.css']) {
    const css = readFileSync(new URL(`../src/games/${fichier}`, import.meta.url), 'utf8');
    assert.match(css, /pointer-events: none/);
    assert.match(css, /prefers-reduced-motion: reduce/);
    assert.match(css, /\.is-reduced/);
    assert.match(css, /--rpg-anim-scale/);
  }
});

test('les traces suivent les nouvelles présences, pas les rendus ni la reconnexion PvP', async () => {
  const dom = new JSDOM('<div id="app"></div>', { pretendToBeVisual: true, url: 'http://localhost/' });
  const keys = ['window', 'document', 'navigator', 'HTMLElement', 'Element', 'Node', 'IS_REACT_ACT_ENVIRONMENT'];
  const avant = Object.fromEntries(keys.map(k => [k, Object.getOwnPropertyDescriptor(globalThis, k)]));
  for (const k of keys) Object.defineProperty(globalThis, k, { value: k === 'IS_REACT_ACT_ENVIRONMENT' ? true : dom.window[k], configurable: true, writable: true });
  dom.window.matchMedia = () => ({ matches: false });
  const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error' });
  let root;
  try {
    const { default: useTraces } = await vite.ssrLoadModule('/src/games/useRpgTracesDragon.js');
    function Plateau({ duel, session = 'pvp:123', actif = true, moba = false }) {
      const ref = useRef(null);
      useTraces(duel, actif, ref, session);
      return React.createElement('div', { ref, id: 'plateau' }, duel.joueur.creatures.map(e =>
        React.createElement('button', { key: e.id, [moba ? 'data-moba-entity' : 'data-entity-id']: e.id })));
    }
    root = createRoot(document.getElementById('app'));
    const e = { id: 'dragon-1', carteId: 'dragon-du-brasier', pv: 5 };
    const render = async (entities, props = {}) => {
      const duel = { joueur: { creatures: entities }, sorcier: { creatures: [] } };
      await act(async () => root.render(React.createElement(Plateau, { duel, ...props })));
    };
    await render([e]); assert.equal(document.querySelectorAll('[data-traces-dragon]').length, 0, 'pas de replay au chargement');
    await render([]);
    await render([e]);
    const fx = document.querySelector('[data-traces-dragon]'); assert.ok(fx);
    await render([{ ...e, pv: 4 }]); assert.equal(document.querySelector('[data-traces-dragon]'), fx, 'nouvelle vue PvP : même présence');
    await render([]); assert.equal(document.querySelector('[data-traces-dragon]'), null, 'départ nettoyé');
    await render([{ ...e, id: 'dragon-2' }], { moba: true }); assert.ok(document.querySelector('[data-traces-dragon]'));
    await render([{ ...e, id: 'dragon-2' }], { actif: false }); assert.equal(document.querySelector('[data-traces-dragon]'), null);
    await render([e], { session: 'pvp:nouveau' }); assert.equal(document.querySelector('[data-traces-dragon]'), null);
  } finally {
    if (root) await act(async () => root.unmount());
    await vite.close(); dom.window.close();
    for (const [k, descriptor] of Object.entries(avant)) { if (descriptor) Object.defineProperty(globalThis, k, descriptor); else delete globalThis[k]; }
  }
});
