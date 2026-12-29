import test from 'node:test';
import assert from 'node:assert/strict';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { JSDOM } from 'jsdom';
import { createServer } from 'vite';
import { RPG_STORY_TOURS } from '../src/games/rpgStoryTours.js';

test('Conquête : la fiche reste fixée à côté de la carte et suit la tour choisie', async () => {
  const dom = new JSDOM('<!doctype html><html><body><div id="root"></div></body></html>', {
    url: 'https://example.test/',
    pretendToBeVisual: true,
  });
  const cles = ['window', 'document', 'ResizeObserver', 'IS_REACT_ACT_ENVIRONMENT'];
  const anciens = new Map(cles.map(cle => [cle, Object.getOwnPropertyDescriptor(globalThis, cle)]));
  globalThis.window = dom.window;
  globalThis.document = dom.window.document;
  globalThis.ResizeObserver = class { observe() {} disconnect() {} };
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  dom.window.ResizeObserver = globalThis.ResizeObserver;
  dom.window.matchMedia = () => ({ matches: false, addListener() {}, removeListener() {} });

  const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'silent' });
  let root;
  try {
    const [{ default: Carte }, { resumeConquete }] = await Promise.all([
      vite.ssrLoadModule('/src/games/RpgConqueteCarte.jsx'),
      vite.ssrLoadModule('/src/games/rpgConqueteAccueil.js'),
    ]);
    const tour = RPG_STORY_TOURS[0];
    const bilan = resumeConquete({ etagesVaincus: [] }, {});
    root = createRoot(document.getElementById('root'));
    const rendre = selection => act(async () => root.render(React.createElement(Carte, {
      bilan, selection, pleinEcran: true, onSelect: rendre, onOpen() {},
    })));
    await rendre(tour.id);

    const fiche = document.querySelector('.rpg-atlas-fiche');
    assert.equal(fiche.hidden, false, 'la fiche est là dès l’ouverture');
    assert.equal(fiche.closest('.rpg-atlas__viewport'), null, 'la fiche ne défile pas avec la carte et ne la recouvre pas');
    assert.equal(fiche.dataset.tourFiche, tour.id);
    assert.equal(fiche.querySelectorAll('.rpg-atlas-barre i').length, tour.etages.length, 'un cran par étage');
    assert.equal(document.querySelector('.rpg-atlas__defilement, .rpg-atlas__region'), null, 'ni flèches ni cadres sur le dessin');

    const autre = RPG_STORY_TOURS[1];
    await act(async () => document.querySelector(`[data-conquete-selection="${autre.id}"]`).click());
    assert.equal(document.querySelector('.rpg-atlas-fiche'), fiche, 'la fiche garde sa place');
    assert.equal(fiche.dataset.tourFiche, autre.id);
    assert.equal(fiche.querySelector('h3').textContent, autre.nom);
    assert.equal(fiche.querySelector('[data-objet-requis]').dataset.objetRequis, 'lampe', 'la tour fermée montre l’objet qui manque');
  } finally {
    if (root) await act(async () => root.unmount());
    await vite.close();
    dom.window.close();
    for (const [cle, ancien] of anciens) {
      if (ancien) Object.defineProperty(globalThis, cle, ancien);
      else delete globalThis[cle];
    }
  }
});
