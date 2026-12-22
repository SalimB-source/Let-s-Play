import test from 'node:test';
import assert from 'node:assert/strict';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { JSDOM } from 'jsdom';
import { createServer } from 'vite';
import { readFileSync } from 'node:fs';
import { etatDeblocagesCarte, nouveauxDeblocagesCarte } from '../src/games/rpgConqueteDeblocage.js';

test('déblocages : uniquement une transition fermée → ouverte, sans modifier la progression', () => {
  const tours = [{ tour: { id: 'a' }, ouverte: true }, { tour: { id: 'b' }, ouverte: false }];
  const copie = structuredClone(tours), avant = etatDeblocagesCarte(tours);
  assert.deepEqual(nouveauxDeblocagesCarte(null, avant), []);
  assert.deepEqual(nouveauxDeblocagesCarte([], avant), []);
  assert.deepEqual(nouveauxDeblocagesCarte(avant, { a: true, b: true, nouvelle: true }), ['b']);
  assert.deepEqual(nouveauxDeblocagesCarte({ a: true, b: true }, avant), []);
  assert.deepEqual(tours, copie);
});

async function contexte(callback) {
  const dom = new JSDOM('<!doctype html><div id="root"></div>', { url: 'https://example.test/', pretendToBeVisual: true });
  const cles = ['window', 'document', 'IS_REACT_ACT_ENVIRONMENT'];
  const anciens = new Map(cles.map(k => [k, Object.getOwnPropertyDescriptor(globalThis, k)]));
  Object.assign(globalThis, { window: dom.window, document: dom.window.document, IS_REACT_ACT_ENVIRONMENT: true });
  dom.window.matchMedia = () => ({ matches: false });
  Object.defineProperty(dom.window.HTMLElement.prototype, 'clientWidth', { configurable: true, get() { return this.classList.contains('rpg-atlas__viewport') ? 800 : 0; } });
  Object.defineProperty(dom.window.HTMLElement.prototype, 'clientHeight', { configurable: true, get() { return this.classList.contains('rpg-atlas__viewport') ? 500 : 0; } });
  const timers = new Map(); let seq = 0;
  const timeout = window.setTimeout.bind(window), clear = window.clearTimeout.bind(window);
  window.setTimeout = (fn, ms) => { if (ms !== 2800) return timeout(fn, ms); const id = 100000 + ++seq; timers.set(id, fn); return id; };
  window.clearTimeout = id => { timers.delete(id); clear(id); };
  const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error' });
  let root = createRoot(document.getElementById('root'));
  try {
    const { default: Carte } = await vite.ssrLoadModule('/src/games/RpgConqueteCarte.jsx');
    const { resumeConquete } = await vite.ssrLoadModule('/src/games/rpgConqueteAccueil.js');
    const { RPG_STORY_TOURS } = await vite.ssrLoadModule('/src/games/rpgStoryTours.js');
    const scope = await vite.ssrLoadModule('/src/lib/progressionScope.js');
    const visuel = await vite.ssrLoadModule('/src/games/rpgConqueteDeblocage.js');
    const selection = [];
    const render = bilan => act(() => root.render(React.createElement(Carte, { bilan, selection: 'tour-des-listes', onSelect: id => selection.push(id), pleinEcran: true })));
    const remonter = async () => { await act(() => root.unmount()); root = createRoot(document.getElementById('root')); };
    const terminer = () => act(() => { const [id, fn] = timers.entries().next().value; timers.delete(id); fn(); });
    await callback({ render, remonter, terminer, timers, scope, visuel, resumeConquete, RPG_STORY_TOURS, selection, dom });
  } finally {
    await act(() => root.unmount()); await vite.close(); dom.window.close();
    for (const [k, valeur] of anciens) { if (valeur) Object.defineProperty(globalThis, k, valeur); else delete globalThis[k]; }
  }
}

test('carte : retour de victoire, animation unique, chemin, nettoyage et aucune réouverture au montage', async () => contexte(async ({ render, remonter, terminer, timers, resumeConquete, RPG_STORY_TOURS, selection }) => {
  const vide = resumeConquete({ etagesVaincus: [] }, {});
  await render(vide);
  assert.equal(document.querySelector('[data-deblocage-tour]'), null, 'pas de séquence sur une première visite');
  assert.equal(document.querySelector('path[pathLength]'), null, 'les anciens pointillés sont inchangés');
  await remonter();
  const progression = { etagesVaincus: RPG_STORY_TOURS[0].etages.map(e => e.id) };
  const apres = resumeConquete(progression, {}), copie = structuredClone(apres);
  await render(apres);
  const effet = document.querySelector('[data-deblocage-tour]');
  assert.equal(effet.dataset.deblocageTour, 'tour-du-souk');
  assert.ok(document.querySelector('.rpg-atlas__chemins .is-deblocage'));
  assert.equal(document.querySelectorAll('.rpg-atlas-deblocage__demi').length, 2, 'le cadenas se sépare en deux');
  assert.equal(document.querySelector('.rpg-atlas__terrain').dataset.vueEnsemble, 'oui', 'le trajet entier reste visible pendant le déblocage');
  assert.match(document.querySelector('[role="status"]').textContent, /TOUR DÉBLOQUÉE/);
  assert.equal(timers.size, 1);
  await render(structuredClone(apres));
  assert.equal(timers.size, 1); assert.equal(document.querySelectorAll('[data-deblocage-tour]').length, 1);
  assert.deepEqual(apres, copie); assert.deepEqual(selection, [], 'aucune sélection ni ouverture forcée');
  await terminer();
  assert.equal(document.querySelector('[data-deblocage-tour]'), null);
  assert.equal(document.querySelector('[role="status"]').textContent, '');
  await remonter(); await render(apres);
  assert.equal(document.querySelector('[data-deblocage-tour]'), null, 'pas de rejeu au retour sur la map');
}));

test('carte : file de plusieurs tours, reset, préférences réduites et timers annulés', async () => contexte(async ({ render, terminer, remonter, timers, resumeConquete }) => {
  const vide = resumeConquete({ etagesVaincus: [] }, {});
  await render(vide);
  const ouvert = structuredClone(vide); ouvert.tours[1].ouverte = true; ouvert.tours[2].ouverte = true;
  window.matchMedia = () => ({ matches: true });
  await render(ouvert);
  assert.equal(document.querySelector('[data-deblocage-tour]').dataset.deblocageTour, ouvert.tours[1].tour.id);
  assert.ok(document.querySelector('.is-debloquee.is-mouvement-reduit'));
  assert.equal(document.querySelector('.rpg-atlas__chemins .is-deblocage'), null);
  await terminer();
  assert.equal(document.querySelector('[data-deblocage-tour]').dataset.deblocageTour, ouvert.tours[2].tour.id);
  await render(vide);
  assert.equal(document.querySelector('[data-deblocage-tour]'), null, 'reset : pas de fausse ouverture');
  assert.equal(timers.size, 0);
  await render(ouvert); assert.equal(timers.size, 1);
  await remonter(); assert.equal(timers.size, 0, 'nettoyage au départ de la carte');
}));

test('carte : relevé isolé par joueur et fonctionnement sans stockage', async () => contexte(async ({ render, remonter, scope, visuel, resumeConquete }) => {
  const vide = resumeConquete({ etagesVaincus: [] }, {});
  const ouvert = structuredClone(vide); ouvert.tours[1].ouverte = true;
  scope.definirProprietaireProgression('alice'); await render(vide);
  scope.definirProprietaireProgression('bob'); await render(ouvert);
  assert.equal(document.querySelector('[data-deblocage-tour]'), null, 'Bob n’hérite pas des animations d’Alice');
  scope.definirProprietaireProgression('alice'); await render(ouvert);
  assert.equal(document.querySelector('[data-deblocage-tour]').dataset.deblocageTour, 'tour-du-souk');
  await remonter();
  Object.defineProperty(window, 'localStorage', { configurable: true, get() { throw new Error('stockage refusé'); } });
  assert.equal(visuel.lireDeblocagesCarte(), null);
  await render(vide); await render(ouvert);
  assert.ok(document.querySelector('[data-deblocage-tour]'), 'repli en mémoire sans stockage');
}));

test('les effets sont non bloquants, sans rotation des tours, avec repli mouvement réduit', () => {
  const css = readFileSync('src/games/rpg-conquete-carte.css', 'utf8');
  assert.match(css, /\.rpg-atlas-deblocage\s*\{[^}]*pointer-events: none/);
  assert.match(css, /prefers-reduced-motion: reduce/);
  assert.doesNotMatch(css, /\.rpg-atlas-monument\s*\{[^}]*animation:/);
});
