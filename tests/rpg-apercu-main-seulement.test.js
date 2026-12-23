import test from 'node:test';
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';
import { apercuRapideAutorise } from '../src/games/rpgApercuRapide.js';

test('en partie, seule une carte de la main déclenche un aperçu rapide', () => {
  const dom = new JSDOM('<div class="rpg-hand"><button class="rpg-hand__card"></button></div><button class="rpg-card"></button><button class="rpg-terrain"></button><button class="rpg-card-pile__card"></button><button class="rpg-mulligan__card"></button><div class="moba__hand-item"><button class="rpg-hand__card"></button></div><div class="moba__real-slot"></div>');
  const q = (selecteur) => dom.window.document.querySelector(selecteur);
  assert.equal(apercuRapideAutorise('partie', q('.rpg-hand .rpg-hand__card')), true);
  for (const sel of ['.rpg-card', '.rpg-terrain', '.rpg-card-pile__card', '.rpg-mulligan__card']) assert.equal(apercuRapideAutorise('partie', q(sel)), false, sel);
  assert.equal(apercuRapideAutorise('moba', q('.moba__hand-item')), true);
  assert.equal(apercuRapideAutorise('moba', q('.moba__real-slot')), false);
  assert.equal(apercuRapideAutorise('catalogue', q('.rpg-card')), true, 'les écrans hors partie restent inchangés');
  dom.window.close();
});

test('Duel en jeu : main seulement et fiche détaillée conservée', async () => {
  const React = await import('react');
  const { act } = React;
  const { createRoot } = await import('react-dom/client');
  const { createServer } = await import('vite');
  const dom = new JSDOM('<!doctype html><div id="root"></div>', { url: 'http://localhost/', pretendToBeVisual: true });
  const keys = ['window', 'document', 'navigator', 'HTMLElement', 'Element', 'Node', 'requestAnimationFrame', 'cancelAnimationFrame', 'IS_REACT_ACT_ENVIRONMENT'];
  const previous = Object.fromEntries(keys.map(key => [key, Object.getOwnPropertyDescriptor(globalThis, key)]));
  Object.assign(globalThis, { window: dom.window, document: dom.window.document, HTMLElement: dom.window.HTMLElement, Element: dom.window.Element, Node: dom.window.Node, requestAnimationFrame: dom.window.requestAnimationFrame.bind(dom.window), cancelAnimationFrame: dom.window.cancelAnimationFrame.bind(dom.window), IS_REACT_ACT_ENVIRONMENT: true });
  Object.defineProperty(globalThis, 'navigator', { value: dom.window.navigator, configurable: true });
  dom.window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
  dom.window.HTMLMediaElement.prototype.play = () => Promise.resolve();
  dom.window.HTMLMediaElement.prototype.pause = () => {};
  dom.window.HTMLMediaElement.prototype.load = () => {};
  const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error' });
  let root;
  try {
    const { default: Page } = await vite.ssrLoadModule('/src/games/RpgDuelPage.jsx');
    const { rpgNouveauDuel, rpgJouerCreature } = await vite.ssrLoadModule('/src/games/rpgDuel.js');
    const { RPG_MODE_MANA_ESSAI } = await vite.ssrLoadModule('/src/games/rpgManaEssai.js');
    const duel = rpgNouveauDuel({ joueurDeck: [], sorcierDeck: [], modeMana: RPG_MODE_MANA_ESSAI, joueurCouleurs: ['sable'], sorcierCouleurs: ['sable'], lignes: true, pvp: true });
    Object.assign(duel, { mulliganFait: { joueur: true, sorcier: true }, manaEssaiDemarre: true, tour: 'joueur', numeroTour: 10, premierTour: false });
    duel.joueur.mana = { sable: 40, eau: 40, braise: 40, neige: 40, ombre: 40 };
    duel.joueur.or = 10; duel.joueur.main = ['salem'];
    const pose = rpgJouerCreature(duel, 'joueur', 'salem', null, { emplacement: 3 });
    assert.ok(pose.ok, JSON.stringify(pose));
    duel.joueur.main = ['chien-du-guet']; duel.joueur.deck = ['chien-du-guet'];
    root = createRoot(document.getElementById('root'));
    await act(async () => root.render(React.createElement(Page, { pvp: { vue: duel, seq: 1, onIntention: async () => ({ ok: true }), onQuitter() {}, onAbandon() {} } })));
    const table = document.querySelector(`[data-entity-id="${pose.entite.id}"]`);
    const main = document.querySelector('.rpg-hand .rpg-hand__card');
    assert.ok(table); assert.ok(main);
    const preview = () => document.querySelector('.rpg-hover-card-preview:not(.is-spell-preview)');
    await act(async () => main.dispatchEvent(new dom.window.MouseEvent('mouseover', { bubbles: true })));
    assert.ok(preview(), 'survol en main');
    await act(async () => main.dispatchEvent(new dom.window.MouseEvent('mouseout', { bubbles: true })));
    assert.equal(preview(), null);
    await act(async () => table.dispatchEvent(new dom.window.MouseEvent('mouseover', { bubbles: true })));
    assert.equal(preview(), null, 'pas de preview sur la table');
    await act(async () => table.dispatchEvent(new dom.window.MouseEvent('contextmenu', { bubbles: true, cancelable: true })));
    assert.ok(document.querySelector('.rpg-hover-card-preview--catalogue'), 'la fiche détaillée reste accessible');
  } finally {
    if (root) await act(async () => root.unmount());
    await vite.close(); dom.window.close();
    for (const [key, descriptor] of Object.entries(previous)) { if (descriptor) Object.defineProperty(globalThis, key, descriptor); else delete globalThis[key]; }
  }
});
