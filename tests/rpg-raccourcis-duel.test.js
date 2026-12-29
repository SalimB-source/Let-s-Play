import { test } from 'node:test';
import assert from 'node:assert/strict';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { JSDOM } from 'jsdom';
import { createServer } from 'vite';

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function installerDom() {
  const dom = new JSDOM('<!doctype html><html lang="fr"><body></body></html>', {
    url: 'http://localhost:5173/jeu/sablier-de-bab-el',
    pretendToBeVisual: true,
  });
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  globalThis.window = dom.window;
  globalThis.document = dom.window.document;
  Object.defineProperty(globalThis, 'navigator', { value: dom.window.navigator, configurable: true });
  globalThis.HTMLElement = dom.window.HTMLElement;
  globalThis.SVGElement = dom.window.SVGElement;
  globalThis.Element = dom.window.Element;
  globalThis.Node = dom.window.Node;
  globalThis.CustomEvent = dom.window.CustomEvent;
  globalThis.Event = dom.window.Event;
  globalThis.MouseEvent = dom.window.MouseEvent;
  globalThis.PointerEvent = dom.window.MouseEvent;
  globalThis.localStorage = dom.window.localStorage;
  globalThis.sessionStorage = dom.window.sessionStorage;
  globalThis.requestAnimationFrame = (cb) => setTimeout(() => cb(Date.now()), 16);
  globalThis.cancelAnimationFrame = (id) => clearTimeout(id);
  globalThis.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
  dom.window.matchMedia = () => ({
    matches: false,
    media: '',
    addListener() {},
    removeListener() {},
    addEventListener() {},
    removeEventListener() {},
  });
  dom.window.scrollTo = () => {};
  dom.window.HTMLMediaElement.prototype.play = () => Promise.resolve();
  dom.window.HTMLMediaElement.prototype.pause = () => {};
  dom.window.HTMLMediaElement.prototype.load = () => {};
  return dom;
}

/* Deux boutons à droite du plateau : recommencer le duel, revenir à la tour. */
test('en Conquête, on recommence le duel après confirmation et on revient à sa tour', async () => {
  const dom = installerDom();
  const vite = await createServer({
    server: { middlewareMode: true },
    ssr: { external: ['react', 'react-dom', 'react-dom/client', 'react/jsx-runtime', 'react/jsx-dev-runtime'] },
    appType: 'custom',
    logLevel: 'silent',
  });
  try {
    const { RPG_STORY_TOURS } = await vite.ssrLoadModule('/src/games/rpgStoryTours.js');
    const { RPG_STORY_STORAGE_KEY } = await vite.ssrLoadModule('/src/games/rpgStory.js');
    const { default: RpgDuelPage } = await vite.ssrLoadModule('/src/games/RpgDuelPage.jsx');
    const { passerMulligan } = await vite.ssrLoadModule('/scripts/rpg-duel-start.js');
    const tour = RPG_STORY_TOURS[0];
    window.localStorage.setItem('letsplay_sablier_sound_v1', 'off');
    window.localStorage.setItem(RPG_STORY_STORAGE_KEY, JSON.stringify({ version: 3, etagesVaincus: [], recit: null }));

    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);
    const trouver = (selecteur) => container.querySelector(selecteur);
    const cliquer = async (el) => {
      assert.ok(el, 'élément cliquable présent');
      await act(async () => { el.click(); });
    };
    const attendre = async (lecteur, label, delai = 8000) => {
      const debut = Date.now();
      while (Date.now() - debut < delai) {
        const valeur = lecteur();
        if (valeur) return valeur;
        await act(async () => { await wait(50); });
      }
      throw new Error(`Délai dépassé : ${label}`);
    };
    const tourAffiche = () => trouver('.rpg-turn-indicator strong')?.textContent ?? '';
    try {
      await act(async () => { root.render(React.createElement(RpgDuelPage, { rng: () => 0 })); });
      await act(async () => { await wait(20); });
      await cliquer(trouver('.rpg-accueil .rpg-menu-button--conquete'));
      await cliquer(trouver(`.rpg-atlas-fiche__jouer[data-tour="${tour.id}"]`));
      await cliquer(trouver(`.rpg-etage[data-etage="${tour.etages[0].id}"]`));
      const passer = document.querySelector('[data-gardien-passer]');
      if (passer) await cliquer(passer);
      await attendre(() => trouver('.rpg-raccourcis-duel'), 'boutons à droite du plateau');
      await passerMulligan(container, cliquer);
      await attendre(() => /Tour 1 · À VOTRE TOUR/.test(tourAffiche()), 'premier tour');
      await cliquer(await attendre(() => trouver('.rpg-btn--endturn:not(:disabled)'), 'fin du tour'));
      assert.doesNotMatch(tourAffiche(), /Tour 1 · À VOTRE TOUR/);

      const recommencer = trouver('.rpg-raccourcis-duel__recommencer');
      await cliquer(recommencer);
      assert.match(recommencer.textContent, /Confirmer/, 'le premier appui demande confirmation');
      assert.doesNotMatch(tourAffiche(), /Tour 1 · À VOTRE TOUR/, 'et ne touche pas au duel');
      await cliquer(recommencer);
      await passerMulligan(container, cliquer);
      await attendre(() => /Tour 1 · À VOTRE TOUR/.test(tourAffiche()), 'le duel repart au premier tour');
      assert.match(trouver('.rpg-duel-nav__story').textContent, new RegExp(tour.etages[0].nom), 'sur le même étage');

      await cliquer(trouver('.rpg-raccourcis-duel__tour'));
      assert.ok(trouver(`.rpg-etage[data-etage="${tour.etages[0].id}"]`), 'les étages de la tour sont affichés');
      assert.ok(trouver('.rpg-menu-button--resume'), 'le duel quitté se reprend');
    } finally {
      await act(async () => root.unmount());
      container.remove();
    }
  } finally {
    await vite.close();
    dom.window.close();
  }
});
