import test from 'node:test';
import assert from 'node:assert/strict';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { JSDOM } from 'jsdom';
import { useSonGainOr } from '../src/games/useSonGainOr.js';
import { rpgNouveauDuel, rpgFinDeTour, rpgJouerCreature, rpgEnvoyerCreatureCimetiere, rpgBlesserCreature } from '../src/games/rpgDuel.js';
import { rpgPvpVue } from '../src/games/rpgPvp.js';

test('revenus et sacrifices jouent une fois, les mises à mort restent silencieuses, sans rejeu des snapshots PvP', async () => {
  const dom = new JSDOM('<div id="root"></div>');
  const keys = ['window', 'document', 'navigator', 'IS_REACT_ACT_ENVIRONMENT'];
  const saved = Object.fromEntries(keys.map(key => [key, Object.getOwnPropertyDescriptor(globalThis, key)]));
  Object.assign(globalThis, { window: dom.window, document: dom.window.document, IS_REACT_ACT_ENVIRONMENT: true });
  Object.defineProperty(globalThis, 'navigator', { value: dom.window.navigator, configurable: true });
  const sons = []; const jouer = (...args) => sons.push(args);
  function Essai({ duel, actif, session }) { useSonGainOr(duel, session, actif, jouer); return null; }
  const root = createRoot(dom.window.document.getElementById('root'));
  const rendre = (duel, actif = true, session = 'pvp:session') => act(async () => root.render(React.createElement(Essai, { duel, actif, session })));
  try {
    const d = rpgNouveauDuel({ joueurDeck: [], sorcierDeck: [], pvp: true });
    d.joueur.or=20; d.joueur.main=['forge-des-rois-cendres'];
    await rendre(d); assert.deepEqual(sons, [['piece_or', 0]]);
    d.numeroTour = 10;
    const c = rpgJouerCreature(d, 'joueur', 'forge-des-rois-cendres').entite; assert.ok(c);
    assert.ok(rpgEnvoyerCreatureCimetiere(d, 'joueur', c.id).ok);
    await rendre(d); assert.equal(sons.length, 2, 'tintement du sacrifice');
    d.tour = 'sorcier'; d.sorcier.or = 20; d.sorcier.main = ['chien-du-guet'];
    const ennemi = rpgJouerCreature(d, 'sorcier', 'chien-du-guet').entite; assert.ok(ennemi);
    d.tour = 'joueur'; const gainsAvant = d.gainsOr;
    rpgBlesserCreature(d, 'sorcier', ennemi.id, 99, null, null, 'attaque', null, null, 'joueur');
    assert.equal(d.gainsOr, gainsAvant, 'aucune prime pour une mise à mort');
    await rendre(d); assert.equal(sons.length, 2, 'pas de tintement pour une mise à mort sans gain');
    d.gainsOr += 3; await rendre(d); assert.equal(sons.length, 2, 'un compteur sans événement ne fabrique pas de gain');
    rpgFinDeTour(d); await rendre(rpgPvpVue(d, 'sorcier')); assert.equal(sons.length, 3);
    await rendre(rpgPvpVue(d, 'joueur')); assert.equal(sons.length, 3, 'snapshot répété silencieux');
    d.gainsOr += 4; await rendre(d); assert.equal(sons.length, 3);
    rpgFinDeTour(d); await rendre(d); assert.equal(sons.length, 4);
    await rendre(d, false); rpgFinDeTour(d); await rendre(d, false); await rendre(d);
    assert.equal(sons.length, 4, 'aucun rattrapage après une période inactive');
    await rendre(d, true, 'autre-session'); assert.equal(sons.length, 4, 'reprise sans historique');
    const nouvelle = rpgNouveauDuel({ joueurDeck: [], sorcierDeck: [], pvp: true });
    await rendre(nouvelle, true, 'nouvelle-session'); assert.equal(sons.length, 5, 'nouvelle partie');
  } finally {
    await act(async () => root.unmount()); dom.window.close();
    for (const key of keys) saved[key] ? Object.defineProperty(globalThis, key, saved[key]) : delete globalThis[key];
  }
});

test('une ancienne sauvegarde retrouve son numéro de tour grâce au journal', async () => {
  const { rpgNumeroTour } = await import('../src/games/rpgInvocation.js');
  assert.equal(rpgNumeroTour({ log: ['— Au tour du sorcier.', '— Au tour du joueur.'] }), 3);
});
