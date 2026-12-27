import test from 'node:test';
import assert from 'node:assert/strict';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { JSDOM } from 'jsdom';
import { createServer } from 'vite';

test('Conquête : menus du Défenseur, de la créature et du site, seul à partir au cimetière', async () => {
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
    const { default: Board } = await vite.ssrLoadModule('/src/games/RpgMobaBoard.jsx');
    const { RPG_RENDU_MOBA } = await vite.ssrLoadModule('/src/games/RpgDuelPage.jsx');
    const local = await vite.ssrLoadModule('/src/games/rpgMobaLocal.js');
    let d;
    const initialiser = () => (d = local.rpgMobaNouveauDuel({ joueurDeck: Array(30).fill('gardienne-des-portes-de-sable'), sorcierDeck: Array(30).fill('gardienne-des-portes-de-sable'), joueurCouleurs: ['sable'], sorcierCouleurs: ['sable'], rng: () => .5 }));
    const props = { initialiser, onQuitter() {}, rendu: { TableCard: RPG_RENDU_MOBA.TableCard, HoverCardPreview: RPG_RENDU_MOBA.HoverCardPreview, ManaCost: RPG_RENDU_MOBA.ManaCost, CardStatIcon: RPG_RENDU_MOBA.CardStatIcon }, sonActif: false };
    root = createRoot(document.getElementById('root'));
    const render = () => act(async () => root.render(React.createElement(Board, props)));
    const click = async el => { assert.ok(el, 'commande présente'); assert.equal(el.disabled, false); await act(async () => el.click()); };
    await render();
    await click(document.querySelector('.moba__mulligan .moba__primary'));
    d.joueur.or = 100;
    d.numeroTour = 10; d.premierTour = false; d.joueur.main = ['garde-du-voile'];
    const pose = local.rpgMobaJouerCreature(d, 'joueur', 'garde-du-voile', 'right', 0);
    assert.ok(pose.ok, JSON.stringify(pose)); pose.entite.malInvocation = false;
    d.joueur.main = ['chien-du-guet', 'garde-du-voile'];
    await render();
    assert.ok(document.querySelector('.moba__real-hand[data-card-id="garde-du-voile"] .rpg-hand__stat--atk svg'), 'la statistique du Défenseur reste lisible en main');
    assert.equal(document.querySelector('.moba__gold-reserves .rpg-gold-counter__montant')?.textContent, String(d.joueur.or));
    assert.equal(document.querySelectorAll('.moba__gold-reserves .rpg-gold-counter').length, 2);
    assert.ok(document.querySelector('.moba__gold-reserves .rpg-gold-counter img')?.getAttribute('src').includes('coffres/coffre-pieces-plein.webp'));
    assert.equal(document.querySelector('.moba__real-hand .rpg-mana-cost b')?.textContent, '2');
    assert.ok(document.querySelector('.moba__real-hand .rpg-mana-cost img'));
    const carte = () => document.querySelector(`[data-moba-entity="${pose.entite.id}"] .rpg-card`);
    assert.ok(carte().querySelector('.rpg-card__stat--atk svg'), 'la statistique de riposte conserve son icône');
    assert.ok(carte().querySelector('.rpg-card__stat--atk .rpg-stat-value'));
    await click(carte());
    assert.equal(document.querySelector('.rpg-card__effet-btn--atk'), null, 'Défenseur ne propose pas Attaquer');
    assert.ok(document.querySelector('.rpg-card__effet-btn--defense'), 'Défendre reste disponible');
    pose.entite.defenseurSuspendu = true;
    await render();
    assert.ok(document.querySelector('.rpg-card__effet-btn--atk'), 'la suspension de Défenseur rétablit le bouton');
    delete pose.entite.defenseurSuspendu;
    await render();
    assert.equal(document.querySelector('.rpg-card__effet-btn--atk'), null, 'le bouton disparaît au retour de Défenseur');
    assert.equal(document.querySelector('.rpg-card__effet-btn--oeil'), null);
    assert.equal(Boolean(pose.entite.contrePrepare), false);
    assert.equal(document.querySelector('.rpg-card__effet-btn--cimetiere'), null, 'un Défenseur ne se vend pas');
    assert.equal(local.rpgMobaPlacementCoherent(d), true);
    d.moba.creaturesJouees.joueur = false; d.joueur.main = ['chien-du-guet'];
    const chien = local.rpgMobaJouerCreature(d, 'joueur', 'chien-du-guet', 'left', 1);
    assert.ok(chien.ok, JSON.stringify(chien));
    // Les actions volontaires ne sont accessibles qu’après le tour d’arrivée.
    chien.entite.malInvocation = false;
    await render();
    assert.ok(document.querySelector(`[data-moba-entity="${chien.entite.id}"] .rpg-card__stat--atk svg`));
    chien.entite.attaquee = true; await render();
    assert.equal(document.querySelector(`[data-moba-entity="${chien.entite.id}"] .rpg-card`).disabled, true);
    assert.equal(document.querySelector('.rpg-card__effet-btn--cimetiere'), null);
    chien.entite.attaquee = false; await render();
    await click(document.querySelector(`[data-moba-entity="${chien.entite.id}"] .rpg-card`));
    assert.ok(document.querySelector('.rpg-card__effet-btn--atk'));
    assert.equal(document.querySelector('.rpg-card__effet-btn--effet'), null);
    await click(document.querySelector('.rpg-card__effet-btn--defense'));
    assert.equal(chien.entite.defensePreparee, true); assert.equal(chien.entite.bouclier, 0);
    await act(async () => { await new Promise(resolve => setTimeout(resolve, 220)); }); // le menu se replie en s'animant
    assert.equal(document.querySelector('.rpg-card__effet-menu'), null, 'la défense préparée verrouille les actions');
    chien.entite.defensePreparee = false;
    await render();
    await click(document.querySelector(`[data-moba-entity="${chien.entite.id}"] .rpg-card`));
    assert.equal(Boolean(document.querySelector('.rpg-card__effet-btn--cimetiere')), false, 'une créature ne se sacrifie pas contre de l’or');
    d.moba.creaturesJouees.joueur = false; d.joueur.main = ['le-tresor-de-lima'];
    d.joueur.mana.eau = d.joueur.mana.sable = 20;
    const site = local.rpgMobaJouerCreature(d, 'joueur', 'le-tresor-de-lima', 'left', 0);
    assert.ok(site.ok, JSON.stringify(site));
    await render();
    // Le flash de pose verrouille volontairement les entrées pendant son animation.
    await act(async () => new Promise(resolve => setTimeout(resolve, 1100)));
    const carteSite = document.querySelector(`[data-moba-entity="${site.entite.id}"] .rpg-card`);
    assert.ok(carteSite.querySelector('.rpg-site-cube'));
    assert.equal(carteSite.querySelector('.rpg-mana-cost b')?.textContent, '2');
    assert.ok(carteSite.querySelector('.rpg-mana-cost img'));
    await click(carteSite);
    await act(async () => { await new Promise(resolve => setTimeout(resolve, 220)); }); // le menu de la créature se replie
    assert.equal(Boolean(document.querySelector('.rpg-card__effet-btn--atk')), false);
    await click(document.querySelector('[aria-label="Envoyer le site au cimetière"]'));
    assert.ok(d.joueur.cimetiere.includes('le-tresor-de-lima'));
    assert.equal(local.rpgMobaPlacementCoherent(d), true);
    // Rapidité : le bouton de l’effet activé s’ouvre le tour même de l’arrivée.
    d.tour = 'sorcier'; d.sorcier.or = 100; d.sorcier.main = ['chien-du-guet'];
    const cible = local.rpgMobaJouerCreature(d, 'sorcier', 'chien-du-guet', 'left', 0);
    assert.ok(cible.ok, JSON.stringify(cible));
    d.tour = 'joueur'; d.moba.creaturesJouees.joueur = false; d.joueur.main = ['lionne-du-midi-ardent'];
    d.joueur.or = 100; d.joueur.mana.sable = d.joueur.mana.braise = 20;
    const lionne = local.rpgMobaJouerCreature(d, 'joueur', 'lionne-du-midi-ardent', 'left', 0);
    assert.ok(lionne.ok, JSON.stringify(lionne));
    assert.equal(lionne.entite.malInvocation, true);
    await render();
    await act(async () => new Promise(resolve => setTimeout(resolve, 1100)));
    await click(document.querySelector(`[data-moba-entity="${lionne.entite.id}"] .rpg-card`));
    await click(document.querySelector('.rpg-card__effet-btn--effet'));
    await click([...document.querySelectorAll('.moba__buttons button')].find(b => b.textContent.startsWith(cible.entite.name)));
    assert.ok(lionne.entite.activationUtiliseeMatch, 'l’effet est parti dès l’arrivée');
  } finally {
    if (root) await act(async () => root.unmount());
    await vite.close(); dom.window.close();
    for (const [key, descriptor] of Object.entries(previous)) { if (descriptor) Object.defineProperty(globalThis, key, descriptor); else delete globalThis[key]; }
  }
});
