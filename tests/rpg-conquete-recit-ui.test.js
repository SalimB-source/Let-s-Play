import test from 'node:test';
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
  globalThis.Event = dom.window.Event;
  globalThis.MouseEvent = dom.window.MouseEvent;
  globalThis.PointerEvent = dom.window.MouseEvent;
  globalThis.requestAnimationFrame = (cb) => setTimeout(() => cb(Date.now()), 16);
  globalThis.cancelAnimationFrame = (id) => clearTimeout(id);
  globalThis.ResizeObserver = class { observe() {} unobserve() {} disconnect() {} };
  dom.window.matchMedia = () => ({
    matches: false, media: '',
    addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {},
  });
  dom.window.scrollTo = () => {};
  return dom;
}

test('la lecture depuis l’Atlas passe par useRpgStory et persiste à part des duels', async () => {
  const dom = installerDom();
  const vite = await createServer({
    server: { middlewareMode: true },
    ssr: { external: ['react', 'react-dom', 'react-dom/client', 'react/jsx-runtime', 'react/jsx-dev-runtime'] },
    appType: 'custom', logLevel: 'silent',
  });
  let racine = null;
  let conteneur = null;
  try {
    const [{ useRpgStory }, { default: RpgConqueteRecit }, { RPG_STORY_STORAGE_KEY }, { RPG_STORY_TOURS }] = await Promise.all([
      vite.ssrLoadModule('/src/games/useRpgStory.js'),
      vite.ssrLoadModule('/src/games/RpgConqueteRecit.jsx'),
      vite.ssrLoadModule('/src/games/rpgStory.js'),
      vite.ssrLoadModule('/src/games/rpgStoryTours.js'),
    ]);
    window.localStorage.clear();
    window.localStorage.setItem('letsplay_sablier_sound_v1', 'off');

    let progressionCourante = null;
    function Harness() {
      progressionCourante = useRpgStory();
      return React.createElement(RpgConqueteRecit, {
        progression: progressionCourante.progression,
        onLireScene: progressionCourante.enregistrerFragmentConquete,
        sauvegardeOk: progressionCourante.sauvegardeOk,
      });
    }

    conteneur = document.createElement('div');
    document.body.appendChild(conteneur);
    racine = createRoot(conteneur);
    await act(async () => { racine.render(React.createElement(Harness)); await wait(20); });

    assert.ok(conteneur.querySelector('[data-conquete-chronique]'), 'le récit est monté dans l’Atlas');
    assert.equal(conteneur.querySelector('[aria-label="Fragments de la chronique lus"]')?.getAttribute('aria-valuenow'), '0');
    await act(async () => { conteneur.querySelector('.rpg-conquete-chronique__prochain button')?.click(); });
    assert.equal(conteneur.querySelector('.rpg-conquete-chronique__lecture h3')?.textContent, 'Le trait sans nord');

    await act(async () => {
      conteneur.querySelector('.rpg-conquete-chronique__actions .rpg-conquete-chronique__bouton')?.click();
      await wait(20);
    });
    let sauvegarde = JSON.parse(window.localStorage.getItem(RPG_STORY_STORAGE_KEY));
    assert.equal(sauvegarde.version, 3);
    assert.deepEqual(sauvegarde.recitConquete.scenesVues, ['atlas-01-entree']);
    assert.deepEqual(sauvegarde.etagesVaincus, [], 'lire un fragment ne déblaye aucun étage');
    assert.equal(sauvegarde.recit, null, 'la nouvelle chronique n’écrit pas dans l’archive de l’ancienne campagne');

    // Les sommets ne deviennent disponibles qu’une fois la tour gagnée.
    await act(async () => {
      for (const etage of RPG_STORY_TOURS[0].etages) progressionCourante.enregistrerVictoire(etage.id);
      await wait(20);
    });
    const prochain = conteneur.querySelector('.rpg-conquete-chronique__prochain button');
    assert.ok(prochain, 'le sommet se révèle après les victoires de la tour');
    await act(async () => { prochain.click(); });
    assert.equal(conteneur.querySelector('.rpg-conquete-chronique__lecture h3')?.textContent, 'Le premier azimut');
    await act(async () => {
      conteneur.querySelector('.rpg-conquete-chronique__actions .rpg-conquete-chronique__bouton')?.click();
      await wait(20);
    });
    sauvegarde = JSON.parse(window.localStorage.getItem(RPG_STORY_STORAGE_KEY));
    assert.deepEqual(sauvegarde.recitConquete.scenesVues, ['atlas-01-entree', 'atlas-01-sommet']);
    assert.equal(sauvegarde.etagesVaincus.length, RPG_STORY_TOURS[0].etages.length,
      'la victoire d’étage et la lecture du fragment gardent leurs responsabilités séparées');
  } finally {
    if (racine) await act(async () => racine.unmount());
    conteneur?.remove();
    await vite.close();
    dom.window.close();
    delete globalThis.window;
    delete globalThis.document;
    delete globalThis.HTMLElement;
    delete globalThis.SVGElement;
    delete globalThis.Element;
    delete globalThis.Node;
    delete globalThis.Event;
    delete globalThis.MouseEvent;
    delete globalThis.PointerEvent;
    delete globalThis.requestAnimationFrame;
    delete globalThis.cancelAnimationFrame;
    delete globalThis.ResizeObserver;
    delete globalThis.navigator;
    delete globalThis.IS_REACT_ACT_ENVIRONMENT;
  }
});
