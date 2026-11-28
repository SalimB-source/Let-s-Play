import test from 'node:test';
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';
import { createServer } from 'vite';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';

test('Conquête : le bouton du Javelot sélectionne une créature et résout son lancer', async () => {
  const server = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom' });
  const dom = new JSDOM('<!doctype html><div id="root"></div>', { url: 'http://localhost/' });
  const oldWindow = globalThis.window, oldDocument = globalThis.document;
  globalThis.window = dom.window; globalThis.document = dom.window.document; globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  let root;
  try {
    const { default: Board } = await server.ssrLoadModule('/src/games/RpgMobaBoard.jsx');
    const e = await server.ssrLoadModule('/src/games/rpgMobaLocal.js');
    let duel;
    const initialiser = () => duel = e.rpgMobaNouveauDuel({ joueurDeck: Array(30).fill('chien-du-guet'), sorcierDeck: Array(30).fill('chien-du-guet'), rng: () => .99 });
    const props = { initialiser, onQuitter: () => {}, sonActif: false };
    root = createRoot(document.getElementById('root'));
    await act(async () => root.render(React.createElement(Board, props)));
    const click = async b => { assert.ok(b); assert.equal(b.disabled, false); await act(async () => b.dispatchEvent(new dom.window.MouseEvent('click', { bubbles: true }))); };
    await click(document.querySelector('.moba__mulligan .moba__primary'));
    duel.numeroTour = 10; duel.tour = 'joueur'; duel.joueur.main = ['guetteur-du-beffroi'];
    const p = e.rpgMobaJouerCreature(duel, 'joueur', 'guetteur-du-beffroi', 'left', 0).entite;
    duel.tour = 'sorcier'; duel.sorcier.main = ['chien-du-guet'];
    const c = e.rpgMobaJouerCreature(duel, 'sorcier', 'chien-du-guet', 'left', 0).entite;
    duel.tour = 'joueur'; duel.joueur.main = ['javelot-du-beffroi'];
    assert.ok(e.rpgMobaJouerArme(duel, 'joueur', 'javelot-du-beffroi', p.id).ok);
    await act(async () => root.render(React.createElement(Board, props)));
    const section = document.querySelector('[aria-label="Capacités des armes"]');
    const lancer = [...section.querySelectorAll('button')].find(b => b.textContent.includes('Javelot du beffroi'));
    assert.match(lancer.textContent, /Chien du guet/);
    const avant = c.pv; await click(lancer); assert.equal(c.pv, avant - 1);
    assert.equal([...document.querySelectorAll('[aria-label="Capacités des armes"] button')].length, 0);
  } finally {
    if (root) await act(async () => root.unmount());
    await server.close(); dom.window.close(); globalThis.window = oldWindow; globalThis.document = oldDocument; delete globalThis.IS_REACT_ACT_ENVIRONMENT;
  }
});
