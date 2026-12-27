import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { JSDOM } from 'jsdom';
import { createServer } from 'vite';

test('annonce et clic droit : le flou suit la fiche, sans flouter son contenu', async () => {
  const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error' });
  const dom = new JSDOM('<!doctype html><div id="root"></div>', { url: 'http://localhost/', pretendToBeVisual: true });
  dom.window.HTMLMediaElement.prototype.play = () => Promise.resolve();
  dom.window.HTMLMediaElement.prototype.pause = () => {};
  dom.window.HTMLMediaElement.prototype.load = () => {};
  const saved = { window: globalThis.window, document: globalThis.document, IS_REACT_ACT_ENVIRONMENT: globalThis.IS_REACT_ACT_ENVIRONMENT };
  globalThis.window = dom.window; globalThis.document = dom.window.document; globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  let root;
  try {
    const { default: Page, RPG_RENDU_MOBA } = await vite.ssrLoadModule('/src/games/RpgDuelPage.jsx');
    const { rpgNouveauDuel } = await vite.ssrLoadModule('/src/games/rpgDuel.js');
    const { default: Board } = await vite.ssrLoadModule('/src/games/RpgMobaBoard.jsx');
    const { rpgMobaNouveauDuel } = await vite.ssrLoadModule('/src/games/rpgMobaLocal.js');
    const deck = Array(30).fill('chien-du-guet');
    const duel = rpgNouveauDuel({ joueurDeck: deck, sorcierDeck: deck, pvp: true, rng: () => .99 });
    Object.assign(duel, { numeroTour: 8, premierTour: false, mulliganFait: { joueur: true, sorcier: true }, annonce: { cote: 'sorcier', carteId: 'clairiere-des-neuf-givres', cibleId: null } });
    root = createRoot(document.getElementById('root'));
    const click = async el => { assert.ok(el); await act(async () => el.click()); };
    await act(async () => root.render(React.createElement(Page, { pvp: { vue: duel, seq: 1, statut: 'en_cours' } })));
    let table = document.querySelector('.card-table');
    assert.equal(table.hasAttribute('data-apercu-carte'), false, 'une carte annoncée ne s’ouvre pas en grand');
    assert.equal(table.querySelector('.rpg-annonce-sort'), null);
    await click(table.querySelector('.rpg-annonce-sort__compact-preview'));
    assert.equal(table.dataset.apercuCarte, 'annonce');
    assert.ok(table.querySelector('.rpg-annonce-sort .rpg-hover-card-preview--annonce'));
    assert.ok(table.querySelector('.rpg-annonce-sort__respond'));
    await click(table.querySelector('.rpg-annonce-sort__respond'));
    assert.equal(table.hasAttribute('data-apercu-carte'), false, 'fermer la fiche pour répondre rend le plateau net');
    const main = table.querySelector('.rpg-hand .rpg-hand__card');
    assert.ok(main, 'une carte en main peut ouvrir la preview rapide');
    await act(async () => main.dispatchEvent(new dom.window.MouseEvent('mouseover', { bubbles: true })));
    assert.ok(document.querySelector('.rpg-hover-card-preview--texte-seul'), 'preview rapide affichée');
    assert.equal(table.hasAttribute('data-apercu-carte'), false, 'la preview rapide de la main ne floute pas le plateau');
    await click(table.querySelector('.rpg-annonce-sort__compact-preview'));
    assert.equal(table.dataset.apercuCarte, 'annonce', 'rouvrir la fiche rétablit le flou');
    await click(table.querySelector('.rpg-annonce-sort__respond'));
    await act(async () => main.dispatchEvent(new dom.window.MouseEvent('contextmenu', { bubbles: true, cancelable: true, button: 2 })));
    assert.equal(table.dataset.apercuCarte, 'fiche', 'la fiche détaillée de la main garde son flou');
    assert.ok(document.querySelector('.rpg-card-peek--catalogue'));
    await act(async () => root.unmount()); root = createRoot(document.getElementById('root'));
    const initialiser = () => rpgMobaNouveauDuel({ joueurDeck: deck, sorcierDeck: deck, rng: () => .5 });
    const props = { onQuitter: () => {}, initialiser, rendu: RPG_RENDU_MOBA };
    await act(async () => root.render(React.createElement(Board, props)));
    const surface = document.querySelector('.moba__surface');
    const carte = document.querySelector('.moba__mulligan-item'); assert.ok(carte);
    await act(async () => carte.dispatchEvent(new dom.window.MouseEvent('contextmenu', { bubbles: true, cancelable: true, button: 2 })));
    assert.equal(surface.dataset.apercuCarte, 'ouvert');
    assert.ok(document.querySelector('.moba__preview-layer .rpg-card-peek'));
    assert.equal(surface.contains(document.querySelector('.moba__preview-layer')), false, 'la fiche reste en dehors de la surface floutée');
    await act(async () => document.activeElement.dispatchEvent(new dom.window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true })));
    assert.equal(surface.hasAttribute('data-apercu-carte'), false);
    // Le parent de Conquête affiche la preview hors de la surface à partir du
    // vrai événement de survol de la main.
    let survols = 0;
    function ConqueteAvecApercu() {
      const [carteSurvolee, setCarteSurvolee] = React.useState(null);
      return React.createElement(React.Fragment, null,
        React.createElement(Board, { ...props, onHoverHand: carteSurvolee => { survols++; setCarteSurvolee(carteSurvolee); } }),
        carteSurvolee && React.createElement('aside', { 'data-test-preview': carteSurvolee.id }, carteSurvolee.name));
    }
    await act(async () => root.render(React.createElement(ConqueteAvecApercu)));
    await click(document.querySelector('.moba__mulligan .moba__primary'));
    const mainMoba = document.querySelector('.moba__hand-item'); assert.ok(mainMoba);
    await act(async () => mainMoba.dispatchEvent(new dom.window.MouseEvent('mouseover', { bubbles: true })));
    assert.ok(survols > 0);
    assert.ok(document.querySelector('[data-test-preview]'));
    const surfaceMoba = document.querySelector('.moba__surface');
    assert.equal(surfaceMoba.hasAttribute('data-apercu-carte'), false, 'la preview rapide de la main Conquête ne floute pas le plateau');
    await act(async () => mainMoba.dispatchEvent(new dom.window.MouseEvent('contextmenu', { bubbles: true, cancelable: true, button: 2 })));
    assert.equal(surfaceMoba.dataset.apercuCarte, 'ouvert', 'la fiche détaillée garde le flou même pendant un aperçu rapide');
  } finally {
    if (root) await act(async () => root.unmount());
    await vite.close(); dom.window.close();
    for (const [key, value] of Object.entries(saved)) { if (value === undefined) delete globalThis[key]; else globalThis[key] = value; }
  }
});

test('les flous ciblent le fond ou la surface, pas la fiche et les commandes', () => {
  const battle = readFileSync(new URL('../src/games/rpg-battle.css', import.meta.url), 'utf8');
  const moba = readFileSync(new URL('../src/games/rpg-moba.css', import.meta.url), 'utf8');
  assert.match(battle, /\.card-table\[data-apercu-carte\] \.rpg-plateau-fond\s*\{\s*opacity:\s*1/);
  assert.match(battle, /\.card-table\[data-apercu-carte\][^{]*\.rpg-plateau-moitie[^{]*\{[^}]*filter:\s*blur/s);
  assert.match(battle, /\.rpg-card-peek\s*\{[^}]*-webkit-backdrop-filter:\s*blur\(5px\);[^}]*backdrop-filter:\s*blur\(5px\)/s);
  assert.match(moba, /\.moba__surface\[data-apercu-carte\]\s*\{\s*filter:\s*blur\(5px\)/);
});

test('derrière un aperçu, l’étal se floute d’un bloc : ni bouton ni carte ne reste net à côté des autres', () => {
  const etal = readFileSync(new URL('../src/games/rpg-etal.css', import.meta.url), 'utf8');
  const meuble = '.card-table[data-apercu-carte] > :is(.rpg-etal, .rpg-etal-adverse):not(:has(.rpg-card-flight))';
  assert.ok(etal.includes(`${meuble} { filter: blur(var(--rpg-plateau-flou, 3px)); }`));
  assert.ok(etal.includes(`${meuble} :is([data-card-id]:not([data-apercu-source]), .rpg-hidden-hand__card) { filter: none; }`));
});
