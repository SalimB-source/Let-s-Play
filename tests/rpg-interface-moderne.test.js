import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { renderToStaticMarkup } from 'react-dom/server';
import { JSDOM } from 'jsdom';
import { createServer } from 'vite';

const css = readFileSync(new URL('../src/games/rpg-interface-moderne.css', import.meta.url), 'utf8');

test('le thème reste limité au menu et prévoit les deux navigations et les animations réduites', () => {
  assert.match(css, /@media \(min-width: 1200px\)/);
  assert.match(css, /flex-direction: column/);
  assert.match(css, /flex: 0 0 78px/);
  assert.match(css, /overflow-x: auto/);
  assert.match(css, /:focus-visible/);
  assert.match(css, /prefers-reduced-motion: reduce/);
  assert.match(css, /data-motion-reduced="true"/);
  assert.doesNotMatch(css, /\.rpg-(?:hand|board|battle)\s*\{/);
});

test('accueil moderne : valeurs réelles, raccourcis et pause, sans changer les modes ni les neuf onglets', async () => {
  const dom = new JSDOM('<!doctype html><html><body><div id="root"></div></body></html>', {
    url: 'https://example.test/jeu/sablier-de-bab-el', pretendToBeVisual: true,
  });
  const sauvegarde = Object.fromEntries(['window', 'document', 'ResizeObserver', 'IS_REACT_ACT_ENVIRONMENT'].map(k => [k, Object.getOwnPropertyDescriptor(globalThis, k)]));
  globalThis.window = dom.window;
  globalThis.document = dom.window.document;
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  globalThis.ResizeObserver = class { observe() {} disconnect() {} };
  dom.window.matchMedia = () => ({ matches: false, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
  dom.window.HTMLMediaElement.prototype.play = () => Promise.resolve();
  dom.window.HTMLMediaElement.prototype.pause = () => {};
  dom.window.HTMLMediaElement.prototype.load = () => {};
  dom.window.scrollTo = () => {};
  const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'silent' });
  let root;
  try {
    const { RpgAccueilOverview } = await vite.ssrLoadModule('/src/games/RpgAccueilOverview.jsx');
    const html = renderToStaticMarkup(React.createElement(RpgAccueilOverview, { nomCompte: 'Amina', niveau: 7, credits: 230 }));
    assert.match(html, /Bienvenue, Amina/);
    assert.match(html, /Niveau 7/);
    assert.match(html, /230/);
    const sansCompte = renderToStaticMarkup(React.createElement(RpgAccueilOverview, { nomCompte: 'Vous' }));
    assert.match(sansCompte, /Bienvenue à Bab El/);
    assert.doesNotMatch(sansCompte, /Bienvenue, Vous/);

    const { default: Page } = await vite.ssrLoadModule('/src/games/RpgDuelPage.jsx');
    root = createRoot(document.getElementById('root'));
    await act(async () => root.render(React.createElement(Page)));
    assert.ok(document.querySelector('.rpg-interface--modern'));
    assert.equal(document.querySelectorAll('nav[aria-label="Navigation du jeu"] button').length, 9);
    const jouer = document.querySelector('nav[aria-label="Navigation du jeu"] > button:last-child');
    assert.equal(jouer.getAttribute('aria-label'), 'Jouer');
    assert.match(css, /min-height: 96px; margin-top: auto; margin-bottom: 0; font-size: 16px/);
    assert.equal(document.querySelectorAll('.rpg-mode-carte').length, 3);
    assert.ok(document.querySelector('.rpg-quests-jour'));
    const toggle = document.querySelector('.rpg-dashboard-slideshow-toggle');
    assert.equal(toggle.getAttribute('aria-pressed'), 'false');
    await act(async () => toggle.click());
    assert.equal(toggle.getAttribute('aria-pressed'), 'true');
    assert.equal(toggle.getAttribute('aria-label'), 'Relancer le diaporama');
    await act(async () => toggle.click());
    assert.equal(toggle.getAttribute('aria-pressed'), 'false');
    const cliquer = async (selector) => {
      const bouton = document.querySelector(selector);
      assert.ok(bouton, selector);
      await act(async () => bouton.click());
    };
    await cliquer('.rpg-dashboard-shortcuts button:first-child');
    assert.ok(document.querySelector('.rpg-mode-menu--decks'));
    await cliquer('[aria-label="Accueil — Jouer"]');
    await cliquer('.rpg-dashboard-shortcuts button:nth-child(2)');
    assert.ok(document.querySelector('.rpg-mode-menu--tutoriels'));
    await cliquer('[aria-label="Accueil — Jouer"]');
    await cliquer('.rpg-dashboard-wallet button:first-child');
    assert.ok(document.querySelector('.rpg-mode-menu--profil'));
    await cliquer('[aria-label="Accueil — Jouer"]');
    await cliquer('.rpg-dashboard-wallet button:nth-child(2)');
    assert.ok(document.querySelector('.rpg-mode-menu--souk'));
    await cliquer('.rpg-mode-menu__jouer');
    assert.ok(document.querySelector('.rpg-mode-menu--jouer'));
  } finally {
    if (root) await act(async () => root.unmount());
    await vite.close();
    dom.window.close();
    for (const [k, descriptor] of Object.entries(sauvegarde)) {
      if (descriptor) Object.defineProperty(globalThis, k, descriptor);
      else delete globalThis[k];
    }
  }
});
