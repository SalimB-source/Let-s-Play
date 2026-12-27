import test from 'node:test';
import assert from 'node:assert/strict';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { JSDOM } from 'jsdom';
import { createServer } from 'vite';

async function avecTable(callback) {
  const dom = new JSDOM('<!doctype html><div id="root"></div>', { url: 'http://localhost/', pretendToBeVisual: true });
  const keys = ['window', 'document', 'navigator', 'HTMLElement', 'Element', 'Node', 'requestAnimationFrame', 'cancelAnimationFrame', 'IS_REACT_ACT_ENVIRONMENT'];
  const previous = Object.fromEntries(keys.map(k => [k, Object.getOwnPropertyDescriptor(globalThis, k)]));
  Object.assign(globalThis, { window: dom.window, document: dom.window.document, HTMLElement: dom.window.HTMLElement, Element: dom.window.Element, Node: dom.window.Node, requestAnimationFrame: dom.window.requestAnimationFrame.bind(dom.window), cancelAnimationFrame: dom.window.cancelAnimationFrame.bind(dom.window), IS_REACT_ACT_ENVIRONMENT: true });
  Object.defineProperty(globalThis, 'navigator', { configurable: true, value: dom.window.navigator });
  dom.window.matchMedia = () => ({ matches: true, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
  dom.window.HTMLMediaElement.prototype.play = () => Promise.resolve();
  dom.window.HTMLMediaElement.prototype.pause = () => {};
  dom.window.HTMLMediaElement.prototype.load = () => {};
  const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error' });
  const root = createRoot(document.getElementById('root'));
  const click = async element => { assert.ok(element, 'bouton présent'); assert.notEqual(element.disabled, true); await act(async () => element.dispatchEvent(new window.MouseEvent('click', { bubbles: true }))); };
  try { await callback({ vite, root, click }); }
  finally {
    await act(async () => root.unmount()); await vite.close(); dom.window.close();
    for (const key of keys) { if (previous[key]) Object.defineProperty(globalThis, key, previous[key]); else delete globalThis[key]; }
  }
}

test('fiche de deck : composition détaillée, courbe et aperçu sans modifier le choix', async () => avecTable(async ({ vite, root, click }) => {
  const { default: Page } = await vite.ssrLoadModule('/src/games/RpgDuelPage.jsx');
  await act(async () => root.render(React.createElement(Page)));
  await click(document.querySelector('.rpg-mode-menu__switch [aria-label="Deck"]'));
  await click(document.querySelector('.rpg-deck-choice__button'));
  assert.ok(document.querySelector('.rpg-deck-lecture'));
  assert.equal(document.querySelectorAll('.rpg-deck-lecture__repartition > div').length, 5);
  assert.equal(document.querySelectorAll('.rpg-deck-courbe li').length, 6);
  assert.match(document.querySelector('.rpg-deck-lecture').querySelector('.rpg-structure-ligne').textContent, /Structure.*Améliorez-la pour gagner plus d’or/s);
  assert.match(document.querySelector('.rpg-deck-lecture').textContent, /aucun bonus automatique/);
  assert.equal(document.querySelectorAll('.rpg-deck-associations button').length >= 2, true);
}));

test('suite d’étage : une seule action principale, première au clavier et callbacks intacts', async () => avecTable(async ({ vite, root, click }) => {
  const { default: Actions } = await vite.ssrLoadModule('/src/games/RpgActionsFinEtage.jsx');
  for (const [victoire, suivant, campagne, attendu] of [[false,null,false,'rejouer'],[true,{nom:'Gardien'},false,'suivant'],[true,null,false,'retour'],[true,{nom:'Gardien'},true,'retour']]) {
    const calls=[];
    await act(async () => root.render(React.createElement(Actions,{victoire,suivant,campagne,onSuivant:()=>calls.push('suivant'),onRejouer:()=>calls.push('rejouer'),onRetour:()=>calls.push('retour')})));
    const buttons=[...document.querySelectorAll('button')];
    assert.equal(document.querySelectorAll('.rpg-btn--primary').length,1);
    assert.ok(buttons[0].classList.contains('rpg-btn--primary'));
    await click(buttons[0]);
    assert.deepEqual(calls,[attendu]);
  }
}));

test('fin PvP : bilan consultable, sortie fonctionnelle et aucune récompense inventée', async () => avecTable(async ({ vite, root, click }) => {
  const { default: Page } = await vite.ssrLoadModule('/src/games/RpgDuelPage.jsx');
  const { rpgNouveauDuel } = await vite.ssrLoadModule('/src/games/rpgDuel.js');
  const d = rpgNouveauDuel({joueurDeck:[],sorcierDeck:[],pvp:true,modeMana:'essai',joueurCouleurs:['sable'],sorcierCouleurs:['sable']});
  let sorties=0;
  await act(async () => root.render(React.createElement(Page,{pvp:{vue:d,seq:1,statut:'terminee',resultat:'gagne',onQuitter:()=>sorties++,onIntention:async()=>({ok:true}),onAbandon(){}}})));
  const panel=document.querySelector('.rpg-fin-moderne');
  assert.ok(panel); assert.equal(panel.getAttribute('aria-labelledby'),'rpg-fin-duel-titre');
  assert.equal(panel.querySelector('.rpg-overlay__gains'),null);
  assert.ok(panel.querySelector('[data-bilan-fin]'));
  await click(panel.querySelector('.rpg-btn--primary'));
  assert.equal(sorties,1);
}));
