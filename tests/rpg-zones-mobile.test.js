import test from 'node:test';
import assert from 'node:assert/strict';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { renderToStaticMarkup } from 'react-dom/server';
import { JSDOM } from 'jsdom';
import { createServer } from 'vite';
import { readFileSync } from 'node:fs';

const lire = nom => readFileSync(new URL(`../src/games/${nom}`, import.meta.url), 'utf8');

test('les deux zones mobiles affichent seulement les comptes publics et un vrai bouton de cimetière', async () => {
  const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error' });
  try {
    const { default: Zones } = await vite.ssrLoadModule('/src/games/RpgZonesMobile.jsx');
    for (const adverse of [false, true]) for (const cimetiere of [[], ['chien-du-guet', 'viking-des-neiges']]) {
      const dom = new JSDOM(renderToStaticMarkup(React.createElement(Zones, { cimetiere, deckCount: 23, adverse })));
      try {
        const doc = dom.window.document;
        assert.equal(doc.querySelectorAll('button').length, 1);
        assert.equal(doc.querySelector('button').type, 'button');
        assert.equal(doc.querySelector('button').disabled, false, 'un cimetière vide est consultable');
        assert.match(doc.querySelector('button').getAttribute('aria-label'), new RegExp(`cimetière ${adverse ? 'adverse' : 'personnel'} : ${cimetiere.length} cartes`));
        assert.equal(doc.querySelector('.rpg-zones-mobile__deck b').textContent, '23');
        assert.match(doc.querySelector('.rpg-zones-mobile__deck').getAttribute('aria-label'), /23 cartes/);
        const deck = doc.querySelector('.rpg-zones-mobile__deck');
        assert.equal(deck.querySelectorAll('img, [data-card-id]').length, 0, 'le deck n’expose aucune carte');
        assert.equal(deck.querySelectorAll('.rpg-card-pile__card--back').length, 3, 'dos et empilement du PC');
        const grave = doc.querySelector('.rpg-zones-mobile__cimetiere');
        assert.equal(grave.querySelectorAll('img').length, cimetiere.length ? 1 : 0);
        if (cimetiere.length) {
          assert.equal(grave.querySelector('[data-card-id]').dataset.cardId, cimetiere.at(-1), 'dernière carte publique');
          assert.match(grave.querySelector('img').src, /viking-des-neiges\.jpg/);
        }
        assert.equal(doc.querySelectorAll('.rpg-card-pile__stack').length, 2);
      } finally { dom.window.close(); }
    }
  } finally { await vite.close(); }
});

test('ouvrir le cimetière ne remonte pas vers le ciblage du sorcier et les comptes se mettent à jour', async () => {
  const dom = new JSDOM('<!doctype html><div id="root"></div>', { url: 'http://localhost/' });
  const cles = ['window', 'document', 'IS_REACT_ACT_ENVIRONMENT'];
  const avant = Object.fromEntries(cles.map(c => [c, Object.getOwnPropertyDescriptor(globalThis, c)]));
  Object.assign(globalThis, { window: dom.window, document: dom.window.document, IS_REACT_ACT_ENVIRONMENT: true });
  const vite = await createServer({ server: { middlewareMode: true, hmr: false }, ssr: { external: ['react', 'react-dom', 'react-dom/client', 'react/jsx-runtime', 'react/jsx-dev-runtime'] }, appType: 'custom', logLevel: 'error' });
  let root;
  try {
    const { default: Zones } = await vite.ssrLoadModule('/src/games/RpgZonesMobile.jsx');
    root = createRoot(document.getElementById('root'));
    let ouvertures = 0, ciblages = 0;
    const render = async (cimetiere, deckCount) => act(async () => root.render(React.createElement('div', { onClick: () => ciblages++ }, React.createElement(Zones, { cimetiere, deckCount, onOpenGraveyard: () => ouvertures++ }))));
    await render([], 23);
    await act(async () => document.querySelector('button').click());
    assert.equal(ouvertures, 1); assert.equal(ciblages, 0);
    await render(['chien-du-guet'], 22);
    assert.match(document.querySelector('button').getAttribute('aria-label'), /1 carte$/);
    assert.equal(document.querySelector('.rpg-zones-mobile__cimetiere b').textContent, '1');
    assert.equal(document.querySelector('.rpg-zones-mobile__deck b').textContent, '22');
    assert.equal(document.querySelector('.rpg-zones-mobile__cimetiere [data-card-id]').dataset.cardId, 'chien-du-guet');
    await act(async () => document.querySelector('button').click());
    assert.equal(ouvertures, 2); assert.equal(ciblages, 0);
  } finally {
    if (root) await act(async () => root.unmount());
    await vite.close(); dom.window.close();
    for (const cle of cles) { if (avant[cle]) Object.defineProperty(globalThis, cle, avant[cle]); else delete globalThis[cle]; }
  }
});

test('le duel branche chaque cimetière sur son camp et conserve un ciblage adverse distinct', () => {
  const page = lire('RpgDuelPage.jsx');
  for (const side of ['joueur', 'sorcier']) assert.match(page, new RegExp(`<RpgZonesMobile cimetiere=\\{duel\\.${side}\\.cimetiere\\}[^\\n]+ouvrirCimetiere\\('${side}'\\)`));
  assert.match(page, /<div role="group" className=\{`rpg-wizard-plate rpg-wizard-plate--ennemi/);
  assert.match(page, /<button type="button" className="rpg-wizard-plate__cible-adverse"/);
  const css = lire('rpg-zones-mobile.css');
  assert.match(css, /\.rpg-zones-mobile \{ display: none; \}/);
  assert.match(css, /\.rpg-battle\[data-scene="duel"\]\.rpg-battle--touch \.rpg-zones-mobile/);
  assert.match(css, /min-height: 44px/);
});

test('le rendu des piles est partagé avec le PC sans déplacer les commandes mobiles', () => {
  assert.match(lire('RpgDuelPage.jsx'), /<RpgCardPileStack topCard=\{topCard\} drawToken=\{drawToken\}/);
  assert.match(lire('RpgZonesMobile.jsx'), /<RpgCardPileStack topCard=\{cimetiere\.at\(-1\)\} \/>/);
  assert.match(lire('RpgZonesMobile.jsx'), /<RpgCardPileStack \/>/);
});
