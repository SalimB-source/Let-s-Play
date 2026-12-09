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


for (const weapon of ['marteau-du-tonnerre', 'cape-de-soin']) test(`Duel/PvP : ${weapon} dans le menu du porteur, annulation puis cible`, async () => avecTable(async ({ vite, root, click }) => {
  const { default: Page } = await vite.ssrLoadModule('/src/games/RpgDuelPage.jsx');
  const moteur = await vite.ssrLoadModule('/src/games/rpgDuel.js');
  const d = moteur.rpgNouveauDuel({ joueurDeck: [], sorcierDeck: [], modeMana: 'essai', joueurCouleurs: ['neige', 'eau'], sorcierCouleurs: ['sable'], lignes: true, pvp: true, rng: () => .99 });
  Object.assign(d, { tour: 'joueur', numeroTour: 10, phase: 'principale', premierTour: false, manaEssaiDemarre: true, mulliganFait: { joueur: true, sorcier: true } });
  for (const side of ['joueur', 'sorcier']) Object.assign(d[side], { or: 100, main: [], manaChoixEnAttente: false });
  const poser = (side, slot) => {
    d.tour = side; d[side].main = ['chien-du-guet']; d[side].invocationNormaleJouee = false;
    const result = moteur.rpgJouerCreature(d, side, 'chien-du-guet', null, { emplacement: slot }); assert.ok(result.ok, JSON.stringify(result));
    Object.assign(result.entite, { ready: true, malInvocation: false, tourPose: 0 }); return result.entite;
  };
  const source = poser('joueur', 0), allie = poser('joueur', 1), ennemi = poser('sorcier', 0);
  d.tour = 'joueur'; d.joueur.main = [weapon];
  assert.ok(moteur.rpgJouerArme(d, 'joueur', weapon, source.id).ok);
  Object.assign(d.joueur.creatures.find(e => e.id === allie.id), { pv: 1, pvMax: 2 }); d.flashCartes = []; d.flashCarteSeq = 0;
  const intentions = [];
  const render = async () => act(async () => root.render(React.createElement(Page, { pvp: { vue: d, seq: 1, onIntention: async i => { intentions.push(i); return { ok: true }; }, onQuitter() {}, onAbandon() {} } })));
  await render();
  const carte = id => document.querySelector(`[data-entity-id="${id}"]`);
  const bouton = () => document.querySelector('.rpg-card__effet-menu:not([data-sortie]) .rpg-card__effet-btn--arme');
  const ouvrir = async () => {
    await click(carte(source.id));
    assert.ok(bouton(), 'effet accessible depuis le porteur');
    const etoile = bouton().querySelector('svg[data-effet-arme-etoile="10"] polygon');
    assert.equal(etoile.getAttribute('points').split(' ').length, 20, 'étoile à dix branches');
    assert.ok(document.querySelector('.rpg-card__effet-btn--defense'));
    await click(bouton());
  };
  assert.equal(document.querySelector('.rpg-btn--activation'), null, 'pas de commande globale d’arme');
  const avant = JSON.stringify(d);
  await ouvrir(); await click(document.querySelector('.card-table'));
  assert.equal(JSON.stringify(d), avant); assert.equal(intentions.length, 0);
  await ouvrir(); await click(carte(weapon === 'cape-de-soin' ? allie.id : ennemi.id));
  assert.equal(intentions.filter(i => i.type === 'activer' && i.arme).length, 1);
  assert.equal(intentions.find(i => i.arme).options.cibleId, weapon === 'cape-de-soin' ? allie.id : ennemi.id);
}));

for (const realCards of [false, true]) test(`Conquête : arme depuis le porteur (${realCards ? 'réel' : 'simple'})`, async () => avecTable(async ({ vite, root, click }) => {
  const { default: Board } = await vite.ssrLoadModule('/src/games/RpgMobaBoard.jsx');
  const { RPG_RENDU_MOBA } = await vite.ssrLoadModule('/src/games/RpgDuelPage.jsx');
  const local = await vite.ssrLoadModule('/src/games/rpgMobaLocal.js');
  let d;
  const initialiser = () => (d = local.rpgMobaNouveauDuel({ joueurDeck: Array(30).fill('chien-du-guet'), sorcierDeck: Array(30).fill('chien-du-guet'), rng: () => .99 }));
  const props = { initialiser, onQuitter() {}, rendu: realCards ? RPG_RENDU_MOBA : null };
  const render = async () => act(async () => root.render(React.createElement(Board, props)));
  await render(); await click(document.querySelector('.moba__mulligan .moba__primary'));
  Object.assign(d, { tour: 'joueur', numeroTour: 10, phase: 'principale', premierTour: false, manaEssaiDemarre: true });
  for (const side of ['joueur', 'sorcier']) Object.assign(d[side], { or: 100, manaChoixEnAttente: false });
  d.joueur.main = ['chien-du-guet'];
  const source = local.rpgMobaJouerCreature(d, 'joueur', 'chien-du-guet', 'left', 0).entite;
  assert.ok(source); source.malInvocation = false;
  d.joueur.main = ['marteau-du-tonnerre']; assert.ok(local.rpgMobaJouerArme(d, 'joueur', 'marteau-du-tonnerre', source.id).ok);
  d.tour = 'sorcier'; d.sorcier.main = ['chien-du-guet'];
  const ennemi = local.rpgMobaJouerCreature(d, 'sorcier', 'chien-du-guet', 'left', 0).entite; assert.ok(ennemi);
  d.tour = 'joueur'; d.joueur.main = []; d.flashCartes = []; d.flashCarteSeq = 0;
  await render();
  assert.equal(document.querySelector('[aria-label="Capacités des armes"]'), null);
  const porteur = () => realCards ? document.querySelector(`[data-moba-entity="${source.id}"] .rpg-card`) : [...document.querySelectorAll('.moba__side--joueur button.moba__slot')].find(b => b.textContent.includes(source.name));
  const ouvrir = async () => {
    await click(porteur());
    const bouton = document.querySelector('button[aria-label^="Activer l’effet de l’arme"]');
    assert.ok(bouton?.querySelector('[data-effet-arme-etoile="10"]'));
    await click(bouton);
    assert.ok(document.querySelector('[aria-label="Capacités des armes"]'));
  };
  const avant = JSON.stringify(d);
  await ouvrir(); await click(document.querySelector('.moba__battlefield'));
  assert.equal(JSON.stringify(d), avant); assert.equal(document.querySelector('[aria-label="Capacités des armes"]'), null);
  await ouvrir();
  await click(document.querySelector(`[data-arme-cible="${ennemi.id}"]`));
  assert.ok(d.joueur.creatures.find(e => e.id === source.id)?.activationArmeUtilisee);
}));

test('la fiche du marteau imprime les dégâts une seule fois', async () => avecTable(async ({ vite, root }) => {
  const { default: Rules } = await vite.ssrLoadModule('/src/games/RpgCardRules.jsx');
  const { RpgActivationDescription: Activation } = await vite.ssrLoadModule('/src/games/RpgActivationDescription.jsx');
  const { cardById } = await vite.ssrLoadModule('/src/games/rpgCards.js');
  const carte = cardById('marteau-du-tonnerre');
  await act(async () => root.render(React.createElement('div', null, React.createElement(Rules, { carte }), React.createElement(Activation, { carte }))));
  assert.equal((document.getElementById('root').textContent.match(/3 dégâts/g) ?? []).length, 1);
  assert.equal(document.querySelector('.rpg-activation-description'), null);
  const aide = document.querySelector('button');
  if (aide) await act(async () => aide.click());
  assert.equal((document.getElementById('root').textContent.match(/3 dégâts/g) ?? []).length, 1, 'l’aide ne répète pas les dégâts');
}));
