import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import React, { act, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import { JSDOM } from 'jsdom';
import { createServer } from 'vite';

async function contexte(fn) {
  const dom = new JSDOM('<!doctype html><div id="root"></div>', { url: 'http://localhost/', pretendToBeVisual: true });
  const keys = ['window', 'document', 'navigator', 'HTMLElement', 'Element', 'Node', 'MutationObserver', 'IS_REACT_ACT_ENVIRONMENT'];
  const old = Object.fromEntries(keys.map(k => [k, Object.getOwnPropertyDescriptor(globalThis, k)]));
  Object.assign(globalThis, { window: dom.window, document: dom.window.document, HTMLElement: dom.window.HTMLElement, Element: dom.window.Element, Node: dom.window.Node, MutationObserver: dom.window.MutationObserver, IS_REACT_ACT_ENVIRONMENT: true });
  Object.defineProperty(globalThis, 'navigator', { value: dom.window.navigator, configurable: true });
  const server = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'silent' });
  const root = createRoot(document.getElementById('root'));
  try { await fn({ server, root, dom }); } finally {
    await act(async () => root.unmount()); await server.close(); dom.window.close();
    for (const [key, desc] of Object.entries(old)) { if (desc) Object.defineProperty(globalThis, key, desc); else delete globalThis[key]; }
  }
}

test('empreinte 2 ou 3 cases : une seule face mobile et un cadre fixe, avec ou sans arme', async () => {
  await contexte(async ({ server, root }) => {
    const { TableCard } = await server.ssrLoadModule('/src/games/RpgDuelPage.jsx');
    const entity = { id: 'grand', carteId: 'jarl-au-marteau-de-guerre', name: 'Jarl', atk: 3, def: 5, pv: 5, pvMax: 5, emplacement: 0, largeurCases: 2, ready: true };
    const render = entite => act(async () => root.render(React.createElement('div', { className: 'card-row', 'data-lignes': 'true' }, React.createElement(TableCard, { entite, cote: 'joueur', caseEssai: 1, onClick() {} }))));
    for (const entite of [entity, { ...entity, largeurCases: 3, arme: { carteId: 'sabre-maudit' } }]) {
      await render(entite);
      const face = document.querySelector('[data-entity-id="grand"]');
      const wrapper = face.closest('.rpg-carte-large-mobile');
      const marqueur = document.querySelector('.rpg-empreinte-large');
      assert.equal(document.querySelectorAll('[data-entity-id="grand"]').length, 1);
      assert.ok(wrapper); assert.equal(wrapper.dataset.largeurCases, String(entite.largeurCases));
      assert.equal(marqueur.style.getPropertyValue('--largeur-cases'), String(entite.largeurCases));
      assert.equal(marqueur.parentElement, wrapper.parentElement, 'le contour ne suit pas l’oscillation');
      if (entite.arme) assert.ok(wrapper.querySelector('[data-arme-equipee="sabre-maudit"]'));
    }
    await render({ ...entity, largeurCases: 1 });
    assert.equal(document.querySelector('.rpg-carte-large-mobile'), null);
    assert.equal(document.querySelector('.rpg-empreinte-large'), null);
  });
});

test('zone d’origine sans relief, pause au survol et clavier, mouvement réduit et spirale lisible', () => {
  const css = readFileSync(new URL('../src/games/rpg-mana-essai.css', import.meta.url), 'utf8');
  const battle = readFileSync(new URL('../src/games/rpg-battle.css', import.meta.url), 'utf8');
  const reponses = readFileSync(new URL('../src/games/rpg-reponses-sur-plateau.css', import.meta.url), 'utf8');
  const zone = css.match(/rpg-empreinte-large\s*\{([^}]*)\}/s)?.[1];
  assert.ok(zone);
  assert.match(zone, /border:\s*2px solid rgba\(232, 182, 84, \.8\); border-radius:\s*12px/);
  assert.match(zone, /background:\s*rgba\(122, 79, 26, \.18\)/);
  assert.doesNotMatch(zone, /inset 1px 1px|0 6px 12px/);
  assert.match(css, /@keyframes rpg-carte-large-va-et-vient\s*\{[^}]*translate:\s*-4px 0;[^}]*\}[^}]*translate:\s*4px 0;/s);
  assert.match(css, /rpg-carte-large-mobile:is\(:hover, :focus-within\)[\s\S]*?animation-play-state:\s*paused/);
  assert.match(css, /is-frozen[\s\S]*?animation-play-state:\s*paused/);
  assert.match(css, /prefers-reduced-motion: reduce[\s\S]*?rpg-carte-large-mobile\s*\{\s*animation:\s*none/);
  assert.match(battle, /effet-badge--reponse\s*>\s*\.rpg-spirale-reponse\s*\{\s*width:\s*30px;\s*height:\s*30px;/);
  assert.match(reponses, /rpg-reponses-plateau__bouton\s*\{[^}]*width:\s*52px;\s*height:\s*52px;[^}]*border-radius:\s*12px/s);
});

test('le carré de réponse suit la carte large animée sans modifier son clic', async () => {
  await contexte(async ({ server, root, dom }) => {
    const { default: Reponses } = await server.ssrLoadModule('/src/games/RpgReponsesSurPlateau.jsx');
    dom.window.HTMLElement.prototype.getBoundingClientRect = function () {
      if (this.id === 'surface') return { left: 0, top: 0, right: 400, bottom: 800, width: 400, height: 800 };
      const left = Number(this.dataset.testLeft ?? 100);
      return { left, top: 300, right: left + 80, bottom: 400, width: 80, height: 100 };
    };
    const entites = [{ id: 'a', carteId: 'garde-du-voile', name: 'Garde' }]; let active = 0;
    function Vue() {
      const ref = useRef(null);
      return React.createElement('div', { id: 'surface', ref },
        React.createElement('span', { className: 'rpg-carte-large-mobile' }, React.createElement('button', { 'data-entity-id': 'a', 'data-test-left': '100' })),
        React.createElement(Reponses, { surfaceRef: ref, entites, onActiver: () => active++ }));
    }
    await act(async () => root.render(React.createElement(Vue)));
    const bouton = document.querySelector('[data-reponse-entite="a"]');
    assert.equal(bouton.style.left, '140px'); assert.ok(bouton.classList.contains('rpg-card__effet-btn'));
    document.querySelector('[data-entity-id="a"]').dataset.testLeft = '104';
    await act(async () => { await new Promise(resolve => setTimeout(resolve, 50)); });
    assert.equal(bouton.style.left, '144px');
    await act(async () => bouton.click()); assert.equal(active, 1);
  });
});

test('Conquête autonome affiche la spirale de réponse même avec un cadre de carte', async () => {
  await contexte(async ({ server, root, dom }) => {
    dom.window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
    dom.window.HTMLMediaElement.prototype.play = () => Promise.resolve();
    dom.window.HTMLMediaElement.prototype.pause = () => {};
    const { default: Board } = await server.ssrLoadModule('/src/games/RpgMobaBoard.jsx');
    const { rpgMobaNouveauDuel, rpgMobaJouerCreature } = await server.ssrLoadModule('/src/games/rpgMobaLocal.js');
    const { rpgMulligan, rpgDemarrerManaEssai } = await server.ssrLoadModule('/src/games/rpgDuel.js');
    let entite;
    const initialiser = () => {
      const deck = Array(30).fill('chien-du-guet');
      const d = rpgMobaNouveauDuel({ joueurDeck: deck, sorcierDeck: deck, rng: () => .5 });
      rpgMulligan(d, 'joueur', []); rpgMulligan(d, 'sorcier', []); rpgDemarrerManaEssai(d);
      d.numeroTour = 10; d.premierTour = false; d.joueur.or = 50; d.joueur.main = ['garde-du-voile'];
      const result = rpgMobaJouerCreature(d, 'joueur', 'garde-du-voile', 'left', 0);
      assert.ok(result.ok, JSON.stringify(result)); entite = result.entite;
      return d;
    };
    await act(async () => root.render(React.createElement(Board, { initialiser, onQuitter() {} })));
    const slot = document.querySelector(`[data-moba-entity="${entite.id}"] .moba__slot`);
    assert.ok(slot); assert.equal(slot.querySelectorAll('.rpg-card__effet-badge--reponse').length, 1);
    assert.ok(slot.querySelector('.rpg-spirale-reponse'));
  });
});
