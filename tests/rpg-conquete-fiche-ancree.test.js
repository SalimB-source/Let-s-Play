import test from 'node:test';
import assert from 'node:assert/strict';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { JSDOM } from 'jsdom';
import { createServer } from 'vite';
import { RPG_STORY_TOURS } from '../src/games/rpgStoryTours.js';
import { RPG_CONQUETE_LIEUX } from '../src/games/rpgConqueteCarte.js';

test('Conquête : la fiche s’ouvre sous la tour sélectionnée et peut se fermer', async () => {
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
    await act(async () => root.render(React.createElement(Carte, {
      bilan,
      selection: tour.id,
      pleinEcran: true,
      onSelect() {},
      onOpen() {},
    })));

    const ficheInitiale = document.querySelector('.rpg-atlas-fiche');
    const marqueur = document.querySelector(`[data-conquete-selection="${tour.id}"]`);
    assert.ok(ficheInitiale.hidden, 'la fenêtre reste fermée tant qu’aucune tour n’est choisie');
    assert.equal(ficheInitiale.parentElement.classList.contains('rpg-atlas__terrain'), true,
      'la fiche est placée dans le terrain de la carte');
    assert.equal(marqueur.getAttribute('aria-expanded'), 'false');

    await act(async () => marqueur.click());
    const fiche = document.querySelector('.rpg-atlas-fiche');
    const lieu = RPG_CONQUETE_LIEUX[tour.id];
    assert.equal(fiche.hidden, false);
    assert.equal(marqueur.getAttribute('aria-expanded'), 'true');
    assert.equal(fiche.dataset.tourFiche, tour.id);
    assert.equal(fiche.style.left, `${lieu.x}%`);
    assert.equal(fiche.style.top, `calc(${lieu.y}% + 52px)`);
    assert.equal(fiche.querySelector('h3').textContent, tour.nom);

    await act(async () => fiche.querySelector('.rpg-atlas-fiche__retour').click());
    assert.equal(fiche.hidden, true, 'le bouton de fermeture replie la fiche');
    assert.equal(marqueur.getAttribute('aria-expanded'), 'false');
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
