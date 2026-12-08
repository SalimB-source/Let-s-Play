import test from 'node:test';
import assert from 'node:assert/strict';
import React, { act } from 'react';
import { JSDOM } from 'jsdom';
import { createServer } from 'vite';

async function avecTable(callback) {
  const dom = new JSDOM('<!doctype html><div id="root"></div>', { url: 'http://localhost/', pretendToBeVisual: true });
  const keys = ['window', 'document', 'navigator', 'HTMLElement', 'Element', 'Node', 'requestAnimationFrame', 'cancelAnimationFrame', 'IS_REACT_ACT_ENVIRONMENT'];
  const previous = Object.fromEntries(keys.map(k => [k, Object.getOwnPropertyDescriptor(globalThis, k)]));
  Object.assign(globalThis, { window: dom.window, document: dom.window.document, HTMLElement: dom.window.HTMLElement, Element: dom.window.Element, Node: dom.window.Node, requestAnimationFrame: dom.window.requestAnimationFrame.bind(dom.window), cancelAnimationFrame: dom.window.cancelAnimationFrame.bind(dom.window), IS_REACT_ACT_ENVIRONMENT: true });
  Object.defineProperty(globalThis, 'navigator', { configurable: true, value: dom.window.navigator });
  dom.window.matchMedia = () => ({ matches: true, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
  dom.window.HTMLMediaElement.prototype.play = () => Promise.resolve();
  dom.window.HTMLMediaElement.prototype.pause = () => {};
  dom.window.HTMLMediaElement.prototype.load = () => {};
  const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error' });
  const { createRoot } = await import('react-dom/client');
  const root = createRoot(document.getElementById('root'));
  const click = async element => { assert.ok(element, 'bouton présent'); assert.notEqual(element.disabled, true); await act(async () => element.dispatchEvent(new window.MouseEvent('click', { bubbles: true }))); };
  try { await callback({ vite, root, click }); }
  finally {
    await act(async () => root.unmount()); await vite.close(); dom.window.close();
    for (const key of keys) { if (previous[key]) Object.defineProperty(globalThis, key, previous[key]); else delete globalThis[key]; }
  }
}

test('atelier : familles réelles, filtres retirables, classement complet et motifs du brouillon', async () => avecTable(async ({ vite, root, click }) => {
  const { default: Atelier } = await vite.ssrLoadModule('/src/games/RpgDeckAtelier.jsx');
  const { RPG_DUEL_CARDS, carteJouableSansTerrain } = await vite.ssrLoadModule('/src/games/rpgCards.js');
  const { familleCarteAtelier } = await vite.ssrLoadModule('/src/games/rpgAtelierLecture.js');
  const cartes = RPG_DUEL_CARDS.filter(carteJouableSansTerrain);
  const magie = cartes.find(c => familleCarteAtelier(c) === 'magie');
  const arme = cartes.find(c => familleCarteAtelier(c) === 'arme');
  const structure = cartes.find(c => familleCarteAtelier(c) === 'structure');
  const initial = [magie.id, arme.id, structure.id];
  const snapshot = [...initial];
  let sauvegardes = 0;
  await act(async () => root.render(React.createElement(Atelier, {
    cardIdsInitiaux: initial, collection: [magie.id, arme.id], onAnnuler() {}, onEnregistrer() { sauvegardes++; },
  })));
  const find = (selector, text) => [...document.querySelectorAll(selector)].find(e => e.textContent.trim() === text);
  await click(document.querySelector('.rpg-atelier__toggle--filtres'));
  // Le filtre Possédées est activé par défaut sur mobile ; on le retire séparément.
  await click(document.querySelector('[aria-label="Retirer le filtre possédées"]'));
  for (const [label, famille] of [['Magies','magie'], ['Armes','arme'], ['Structures','structure']]) {
    await click(find('#rpg-atelier-filtres-avances button', label));
    const visibles = [...document.querySelectorAll('.rpg-atelier__cartes [data-card-id]')];
    assert.ok(visibles.length > 0, label);
    assert.ok(visibles.every(e => familleCarteAtelier(cartes.find(c => c.id === e.dataset.cardId)) === famille));
    assert.equal(document.querySelector('.rpg-atelier__toggle--filtres').textContent.trim(), 'Filtres (1)');
  }
  await click(document.querySelector('.rpg-atelier__toggle--filtres'));
  assert.equal(document.querySelector('#rpg-atelier-filtres-avances'), null);
  await click(document.querySelector('[aria-label="Retirer le filtre de type"]'));
  assert.equal(document.querySelectorAll('.rpg-atelier__cartes [data-card-id]').length, cartes.length);
  await click(document.querySelector('.rpg-atelier__toggle--filtres'));
  await click(document.querySelector('[aria-label="Coût 7+"]'));
  assert.ok(document.querySelector('[aria-label="Retirer le coût 7+"]'));
  await click(find('.rpg-atelier__filtres-actifs button', 'Réinitialiser les filtres'));
  assert.equal(document.querySelector('.rpg-atelier__filtres-actifs'), null);
  const recherche = document.querySelector('.rpg-atelier__search input');
  const setValue = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
  const requete = cartes.find(c => /[éèêàâîôû]/i.test(c.name));
  await act(async () => {
    setValue.call(recherche, requete.name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase());
    recherche.dispatchEvent(new window.Event('input', { bubbles: true }));
  });
  assert.ok(document.querySelector(`.rpg-atelier__cartes [data-card-id="${requete.id}"]`), 'recherche sans accent');
  await click(document.querySelector('[aria-label="Retirer la recherche"]'));
  await click(find('.rpg-atelier__vue-btn', 'Par type'));
  const lignes = [...document.querySelectorAll('.rpg-atelier__groupe [data-card-id]')].map(e => e.dataset.cardId);
  assert.deepEqual(lignes.sort(), snapshot.toSorted(), 'aucune carte ne disparaît de la vue par type');
  assert.ok(document.querySelector('[data-groupe="structure"]'));
  assert.match(document.querySelector('.rpg-atelier__mini-stats').textContent, /1 armes/);
  assert.ok(document.querySelector('.rpg-atelier__validation-aide details'));
  const aide = document.querySelector('.rpg-atelier__validation-aide');
  assert.match(aide.textContent, /hors collection/);
  assert.match(aide.textContent, /brouillon/);
  assert.ok(aide.querySelectorAll('li').length >= 2);
  assert.match(document.querySelector('.rpg-atelier__cout').getAttribute('aria-label'), /or/);
  assert.equal(sauvegardes, 0, 'les filtres ne déclenchent pas de sauvegarde');
  assert.deepEqual(initial, snapshot, 'les cartes initiales sont intactes');
}));
