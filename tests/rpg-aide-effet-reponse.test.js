import test from 'node:test';
import assert from 'node:assert/strict';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { renderToStaticMarkup } from 'react-dom/server';
import { JSDOM } from 'jsdom';
import { createServer } from 'vite';

test('le texte reste propre au contre, les règles générales sont derrière le ?', async () => {
  const dom = new JSDOM('<!doctype html><div id="root"></div>', { url: 'http://localhost/', pretendToBeVisual: true });
  const keys = ['window', 'document', 'navigator', 'HTMLElement', 'Element', 'Node', 'IS_REACT_ACT_ENVIRONMENT'];
  const anciens = Object.fromEntries(keys.map(key => [key, Object.getOwnPropertyDescriptor(globalThis, key)]));
  Object.assign(globalThis, { window: dom.window, document: dom.window.document, HTMLElement: dom.window.HTMLElement, Element: dom.window.Element, Node: dom.window.Node, IS_REACT_ACT_ENVIRONMENT: true });
  Object.defineProperty(globalThis, 'navigator', { value: dom.window.navigator, configurable: true });
  const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error' });
  let root;
  try {
    const { RpgActivationDescription, EXPLICATION_EFFET_REPONSE } = await vite.ssrLoadModule('/src/games/RpgActivationDescription.jsx');
    const { cardById } = await vite.ssrLoadModule('/src/games/rpgCards.js');
    const { texteActivation } = await vite.ssrLoadModule('/src/games/rpgActivationTexte.js');
    for (const [id, cible] of [['garde-du-voile', /créature adverse/], ['ombre-des-hauts-fonds', /effet activé adverse/], ['sentinelle-du-brasier', /effet d’arrivée/], ['kraken', /carte adverse/]]) {
      const texte = texteActivation(cardById(id));
      assert.match(texte, cible, id);
      assert.doesNotMatch(texte, /préparez|Activez|prochain tour/, id);
    }
    const pioche = { activation: { nom: 'Contre et pioche', effet: { type: 'contresort', cible: 'sort', pioche: 2 } } };
    assert.match(texteActivation(pioche), /sort adverse annoncé, puis piochez 2 cartes/);
    const compact = renderToStaticMarkup(React.createElement(RpgActivationDescription, { carte: cardById('garde-du-voile'), aideInteractive: false }));
    assert.doesNotMatch(compact, /<button/, 'pas de bouton imbriqué dans les cartes cliquables');
    assert.match(compact, /title="[^"]*Répondez directement/);
    const container = document.getElementById('root');
    let clicParent = 0;
    root = createRoot(container);
    const carte = cardById('garde-du-voile');
    await act(async () => root.render(React.createElement('div', { onClick: () => { clicParent++; } }, React.createElement(RpgActivationDescription, { carte }))));
    const aide = container.querySelector('button.rpg-activation-description__aide');
    assert.ok(aide);
    assert.equal(aide.textContent, '?');
    assert.equal(aide.getAttribute('aria-expanded'), 'false');
    assert.match(container.textContent, /Contrez une créature adverse annoncée/);
    assert.doesNotMatch(container.textContent, /préparez le contre/);
    await act(async () => aide.click());
    assert.equal(clicParent, 0, 'le toucher de l’aide ne déclenche pas la carte ou ne ferme pas la fiche');
    assert.equal(aide.getAttribute('aria-expanded'), 'true');
    const explication = container.querySelector('.rpg-activation-description__explication');
    assert.ok(explication.textContent.endsWith(EXPLICATION_EFFET_REPONSE));
    assert.equal(aide.getAttribute('aria-controls'), explication.id);
    assert.match(explication.textContent, /sans préparation/);
    assert.match(explication.textContent, /recharge pendant trois tours de son camp/);
    assert.match(explication.textContent, /disponible au début du troisième prochain tour/);
    assert.doesNotMatch(explication.textContent, /œil|expire|préparez/);
    await act(async () => aide.dispatchEvent(new dom.window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true })));
    assert.equal(aide.getAttribute('aria-expanded'), 'false');
    assert.equal(container.querySelector('.rpg-activation-description__explication'), null);
    await act(async () => root.render(React.createElement(RpgActivationDescription, { carte: cardById('scalde-des-runes') })));
    assert.ok(container.querySelector('.rpg-activation-description__aide'), 'les effets ordinaires ont aussi leur aide facultative');
    assert.equal(container.querySelector('.rpg-activation-description__explication'), null);
  } finally {
    if (root) await act(async () => root.unmount());
    await vite.close(); dom.window.close();
    for (const [key, descriptor] of Object.entries(anciens)) { if (descriptor) Object.defineProperty(globalThis, key, descriptor); else delete globalThis[key]; }
  }
});
