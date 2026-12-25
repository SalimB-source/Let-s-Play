import test from 'node:test';
import assert from 'node:assert/strict';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { renderToStaticMarkup } from 'react-dom/server';
import { JSDOM } from 'jsdom';
import { createServer } from 'vite';
import { readFileSync } from 'node:fs';

test('Faille et slash : rendu partagé, case vide après décès, non-répétition et nettoyage', async () => {
 const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error' });
 const dom = new JSDOM('<!doctype html><body><div id="root"></div><main id="table"></main></body>', { url: 'http://example.test' });
 const originaux = new Map(['window','document','IS_REACT_ACT_ENVIRONMENT'].map(k => [k, Object.getOwnPropertyDescriptor(globalThis,k)]));
 let root;
 try {
  globalThis.window = dom.window; globalThis.document = dom.window.document; globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  const { default: Animation, SlashCreature, rectangleCaseFaille, DUREE_FAILLE_SPATIALE } = await vite.ssrLoadModule('/src/games/RpgFailleSpatiale.jsx');
  const surface = document.querySelector('#table');
  const ref = { current: surface };
  const duel = { combatAnimationSeq: 0, combatAnimations: [] };
  root = createRoot(document.querySelector('#root'));
  const render = () => act(() => root.render(React.createElement(Animation, { duel, surfaceRef: ref })));
  for (const moba of [false, true]) {
   duel.moba = moba ? {} : null;
   surface.innerHTML = moba
    ? '<div data-moba-position data-moba-side="joueur" data-moba-lane="left" data-moba-slot="0"></div><div data-moba-position data-moba-side="joueur" data-moba-lane="left" data-moba-slot="1"></div><div data-moba-position data-moba-side="sorcier" data-moba-lane="left" data-moba-slot="1"></div>'
    : '<div class="rpg-creature-slots--joueur"><span data-case-index="0"></span><span data-case-index="1"></span></div><div class="rpg-creature-slots--sorcier"><span data-case-index="1"></span></div>';
   [...surface.querySelectorAll(moba ? '[data-moba-position]' : '[data-case-index]')].forEach((el, i) => {
    el.getBoundingClientRect = () => ({ left: i * 130, top: i > 1 ? 10 : 200, width: 100, height: 140 });
   });
   assert.deepEqual(rectangleCaseFaille(surface, 'joueur', 1, moba), { x: 180, y: 270, width: 100, height: 140 });
   assert.equal(rectangleCaseFaille(surface, 'sorcier', 999, moba), null);
   await render();
   duel.combatAnimations.push({ id: ++duel.combatAnimationSeq, type: 'faille-spatiale', cote: 'joueur', carteId: 'mousse-des-galiotes', origine: 0, destination: 1, cibleEmplacement: 1 });
   duel.combatAnimations.push({ id: ++duel.combatAnimationSeq, type: 'slash-creature', cote: 'sorcier', emplacement: 1 });
   duel.combatAnimations.push({ id: ++duel.combatAnimationSeq, type: 'bouclier-detruit', cote: 'sorcier', emplacement: 1 });
   await render();
   assert.equal(document.querySelectorAll('[data-slash-creature]').length, 1);
   assert.equal(document.querySelectorAll('[data-bouclier-detruit]').length, 1);
   assert.equal(document.querySelectorAll('.rpg-bouclier-detruit__pan').length, 6);
   assert.ok(document.querySelector('.rpg-bouclier-detruit__fissure'));
   assert.equal(document.querySelector('[data-bouclier-detruit]').style.left, '310px');
   assert.equal(document.querySelectorAll('.rpg-faille__portail').length, 2);
   assert.equal(document.querySelectorAll('.rpg-faille__portail ellipse, .rpg-faille__portail rect').length, 0, 'une faille effilée, pas ronde ni carrée');
   assert.equal(document.querySelectorAll('.rpg-faille__impact').length, 1);
   assert.match(document.querySelector('.rpg-faille__echo').src, /mousse-des-galiotes-niveau-3/);
   await render();
   assert.equal(document.querySelectorAll('[data-slash-creature]').length, 1, 'pas de rejeu sur rerendu');
   assert.equal(document.querySelectorAll('[data-bouclier-detruit]').length, 1, 'pas de double rupture au rerendu');
   await act(async () => { await new Promise(resolve => setTimeout(resolve, DUREE_FAILLE_SPATIALE + 40)); });
   assert.equal(document.querySelector('[data-faille-spatiale]'), null);
  }
  // Table classique sans cases dessinées : le X trouve la carte, même morte.
  duel.moba = null;
  surface.innerHTML = '<div data-entity-id="proie"><div class="rpg-card"></div></div><div data-entity-id="auteur"><div class="rpg-card"></div></div>';
  [...surface.querySelectorAll('.rpg-card')].forEach((el, i) => { el.getBoundingClientRect = () => ({ left: 100 + i * 200, top: 40, width: 100, height: 140 }); });
  await render();
  surface.querySelector('[data-entity-id="proie"]').remove();
  duel.combatAnimations.push({ id: ++duel.combatAnimationSeq, type: 'slash-creature', cote: 'sorcier', emplacement: 1, entiteId: 'proie', sourceId: 'auteur', critique: true });
  await render();
  const croix = document.querySelectorAll('[data-critique-x]');
  assert.equal(croix.length, 1);
  assert.equal(croix[0].style.left, '150px', 'sur la victime, pas sur l’auteur');
  assert.equal(croix[0].querySelectorAll('.rpg-critique-x__entaille').length, 2);
  assert.equal(document.querySelector('[data-slash-creature]'), null, 'le X remplace le slash simple');
  await act(async () => { await new Promise(resolve => setTimeout(resolve, DUREE_FAILLE_SPATIALE + 40)); });
  assert.equal(document.querySelector('[data-critique-x]'), null);
  const slash = new JSDOM(renderToStaticMarkup(React.createElement(SlashCreature, { position: { x: 40, y: 50, width: 100, height: 140 } })));
  assert.equal(slash.window.document.querySelector('.rpg-slash-creature__lame').getAttribute('d'), 'M112 7 8 153');
  slash.window.close();
  await act(() => root.unmount()); root = null;
  const dejaJoue = { combatAnimationSeq: 2, combatAnimations: [{ id: 2, type: 'bouclier-detruit', cote: 'sorcier', emplacement: 1 }] };
  root = createRoot(document.querySelector('#root'));
  await act(() => root.render(React.createElement(Animation, { duel: dejaJoue, surfaceRef: ref })));
  assert.equal(document.querySelector('[data-faille-spatiale]'), null, 'une sauvegarde ne rejoue pas les anciens coups');
  const css = readFileSync('src/games/rpg-faille-spatiale.css', 'utf8');
  assert.match(css, /pointer-events: none/);
  assert.match(css, /prefers-reduced-motion: reduce/);
 } finally {
  if (root) await act(() => root.unmount());
  for (const [k, value] of originaux) { if (value) Object.defineProperty(globalThis,k,value); else delete globalThis[k]; }
  dom.window.close(); await vite.close();
 }
});
