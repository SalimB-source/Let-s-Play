import test from 'node:test';
import assert from 'node:assert/strict';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { JSDOM } from 'jsdom';
import { createServer } from 'vite';

test('les previews gardent une ligne courte et ouvrent les règles complètes au ? (clic, clavier, mobile)', async () => {
  const dom = new JSDOM('<!doctype html><div id="root"></div>', { pretendToBeVisual: true });
  const keys = ['window', 'document', 'HTMLElement', 'IS_REACT_ACT_ENVIRONMENT'];
  const anciens = Object.fromEntries(keys.map(key => [key, Object.getOwnPropertyDescriptor(globalThis, key)]));
  Object.assign(globalThis, { window: dom.window, document: dom.window.document, HTMLElement: dom.window.HTMLElement, IS_REACT_ACT_ENVIRONMENT: true });
  const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error' });
  let root;
  try {
    const { rendreEffetsRetires } = await vite.ssrLoadModule('/tests/fixtures/effetsRetires.js');
    // L'étourdissement de zone, le plus long texte d'effet activé.
    rendreEffetsRetires('momie-de-lin');
    const { HoverCardPreview } = await vite.ssrLoadModule('/src/games/RpgDuelPage.jsx');
    const { RpgActivationDescription } = await vite.ssrLoadModule('/src/games/RpgActivationDescription.jsx');
    const { texteActivation } = await vite.ssrLoadModule('/src/games/rpgActivationTexte.js');
    const { EXPLICATION_RECHARGE_ACTIVATION } = await vite.ssrLoadModule('/src/games/RpgActivationDescription.jsx');
    const texteSansRecharge = carte => texteActivation(carte).replace(/\s+Recharge pendant trois tours de son camp(?:, indépendamment de Solde)?\./u, '');
    const { cardById } = await vite.ssrLoadModule('/src/games/rpgCards.js');
    const container = document.getElementById('root');
    root = createRoot(container);
    let clics = 0;
    for (const variante of ['', 'appui-long', 'annonce', 'catalogue']) {
      const carte = cardById('momie-de-lin');
      await act(async () => root.render(React.createElement('div', { onClick: () => clics++ },
        React.createElement(HoverCardPreview, { key: variante, carte, variante, interactif: true }))));
      const bloc = container.querySelector('.rpg-hover-card-preview__activation');
      assert.match(bloc.textContent, /Étreinte de lin.*Étourdit toutes les créatures adverses de mêlée/);
      assert.doesNotMatch(bloc.textContent, /ni attaquer|à la place de|colonne/);
      if (carte.activation.effet?.zoneAttaqueSource) assert.match(bloc.textContent, /aucune action/);
      else assert.doesNotMatch(bloc.textContent, /aucune action/);
      assert.equal(bloc.querySelector('.rpg-activation-description__explication'), null);
      const aide = bloc.querySelector('button');
      assert.equal(aide.textContent, '?');
      assert.equal(aide.getAttribute('aria-expanded'), 'false');
      await act(async () => aide.click());
      assert.equal(clics, 0, 'ne ferme pas le volet et ne joue pas la carte');
      assert.equal(aide.getAttribute('aria-expanded'), 'true');
      const details = bloc.querySelector('.rpg-activation-description__explication');
      assert.equal(details.textContent, `${texteSansRecharge(carte)} ${EXPLICATION_RECHARGE_ACTIVATION}`);
      assert.equal(details.id, aide.getAttribute('aria-controls'));
      assert.match(details.textContent, /aucune action/);
      await act(async () => aide.dispatchEvent(new dom.window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true })));
      assert.equal(aide.getAttribute('aria-expanded'), 'false');
      assert.equal(bloc.querySelector('.rpg-activation-description__explication'), null);
      const gardien = cardById('gardien-viking-du-fjord');
      await act(async () => root.render(React.createElement(HoverCardPreview, { carte: gardien, variante, interactif: true })));
      const frappe = container.querySelector('.rpg-hover-card-preview__activation');
      assert.match(frappe.textContent, /Inflige 2 dégâts à une créature ciblée et la gèle/);
      assert.doesNotMatch(frappe.textContent, /colonne|diagonale/);
      await act(async () => frappe.querySelector('button').click());
      assert.equal(frappe.querySelector('.rpg-activation-description__explication').textContent,
        `${texteSansRecharge(gardien)} ${EXPLICATION_RECHARGE_ACTIVATION}`);
      assert.doesNotMatch(frappe.querySelector('.rpg-activation-description__explication').textContent, /colonne|diagonale|zone d’attaque/);
    }
    const carte = cardById('garde-du-voile');
    await act(async () => root.render(React.createElement(RpgActivationDescription, { carte, compact: true, rechargeToursRestants: 3 })));
    assert.match(container.textContent, /En recharge — Disponible dans 3 tours de son camp/);
    await act(async () => container.querySelector('button').click());
    assert.match(container.textContent, /Contrez une créature adverse annoncée/);
    assert.match(container.textContent, /sans préparation/);
    assert.doesNotMatch(container.textContent, /préparez le contre/);
    // Une nouvelle carte dans le même aperçu ne doit pas hériter d’une aide ouverte.
    await act(async () => root.render(React.createElement(RpgActivationDescription, { carte: cardById('momie-de-lin'), compact: true })));
    assert.equal(container.querySelector('[aria-expanded]').getAttribute('aria-expanded'), 'false');
    await act(async () => root.render(React.createElement(RpgActivationDescription, { carte: cardById('chien-du-guet'), compact: true })));
    assert.equal(container.textContent, '');
  } finally {
    if (root) await act(async () => root.unmount());
    await vite.close(); dom.window.close();
    for (const [key, descriptor] of Object.entries(anciens)) {
      if (descriptor) Object.defineProperty(globalThis, key, descriptor); else delete globalThis[key];
    }
  }
});
