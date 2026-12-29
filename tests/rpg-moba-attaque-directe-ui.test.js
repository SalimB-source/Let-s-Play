import test from 'node:test';
import assert from 'node:assert/strict';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { JSDOM } from 'jsdom';
import { createServer } from 'vite';

/** Sur le plateau illustré, la créature ouvre d'abord son menu d'actions. */
async function ouvrirAttaque(click) {
  const attaquer = document.querySelector('button[aria-label="Attaquer"]');
  if (attaquer) await click(attaquer);
}

for (const complet of [false, true]) for (const capacite of ['envol', 'infiltration']) {
  test(`${complet ? 'plateau illustré' : 'plateau simplifié'} : ${capacite} attaque depuis la jauge adverse`, async () => {
    const server = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error' });
    const dom = new JSDOM('<!doctype html><div id="root"></div>', { url: 'http://localhost/', pretendToBeVisual: true });
    const oldWindow = globalThis.window, oldDocument = globalThis.document;
    globalThis.window = dom.window; globalThis.document = dom.window.document; globalThis.IS_REACT_ACT_ENVIRONMENT = true;
    let root;
    try {
      const { default: Board } = await server.ssrLoadModule('/src/games/RpgMobaBoard.jsx');
      const { RPG_RENDU_MOBA } = complet ? await server.ssrLoadModule('/src/games/RpgDuelPage.jsx') : {};
      const { rpgMobaNouveauDuel, rpgMobaJouerCreature } = await server.ssrLoadModule('/src/games/rpgMobaLocal.js');
      const { rpgFinDeTour } = await server.ssrLoadModule('/src/games/rpgDuel.js');
      let duel;
      const initialiser = () => (duel = rpgMobaNouveauDuel({ joueurDeck: Array(30).fill('ashigaru-des-braises'), sorcierDeck: Array(30).fill('ashigaru-des-braises'), rng: () => .5 }));
      const props = { initialiser, onQuitter: () => {}, ...(complet ? { rendu: RPG_RENDU_MOBA } : {}) };
      root = createRoot(document.getElementById('root'));
      const render = () => act(async () => root.render(React.createElement(Board, props)));
      const click = async (element) => { assert.ok(element, 'bouton présent'); assert.equal(element.disabled, false); await act(async () => element.click()); };
      await render(); await click(document.querySelector('.moba__mulligan .moba__primary'));
      duel.joueur.main = ['ashigaru-des-braises'];
      const attaquant = rpgMobaJouerCreature(duel, 'joueur', 'ashigaru-des-braises', 'left', 0).entite;
      rpgFinDeTour(duel); duel.sorcier.main = ['ashigaru-des-braises'];
      const ennemi = rpgMobaJouerCreature(duel, 'sorcier', 'ashigaru-des-braises', 'left', 0).entite;
      rpgFinDeTour(duel); assert.ok(attaquant && ennemi);
      attaquant.ready = true; attaquant.malInvocation = false; attaquant[capacite] = true; duel.sorcier.main = []; duel.joueur.main = [];
      await render();
      assert.ok(!document.querySelector('.moba__attack-direct'), 'aucun bouton avant la sélection');
      await click(document.querySelector(`[data-moba-entity="${attaquant.id}"] button`)); await ouvrirAttaque(click);
      const health = document.querySelector('[data-moba-lane-hp="@moba:left:sorcier"]');
      const cible = health.querySelector('.moba__attack-direct');
      assert.ok(cible, 'la jauge adverse est cliquable malgré la créature en face');
      assert.match(cible.getAttribute('aria-label'), /Attaquer directement.*gauche/i);
      assert.equal(document.querySelectorAll('.moba__attack-direct').length, 1, 'seule la voie accessible est proposée');
      assert.equal(document.querySelector(`[data-moba-entity="${ennemi.id}"] button`).disabled, false, 'la cible créature reste possible');
      ennemi.defenseur = true; await render();
      assert.ok(health.querySelector('.moba__attack-direct'), 'Envol et Infiltration passent un Défenseur au sol');
      ennemi.envol = true; await render();
      assert.equal(Boolean(health.querySelector('.moba__attack-direct')), capacite === 'infiltration', 'un Défenseur avec Envol arrête Envol');
      attaquant[capacite] = false; ennemi.envol = false; await render();
      assert.ok(!health.querySelector('.moba__attack-direct'), 'un Défenseur arrête une attaque ordinaire');
      attaquant[capacite] = true; ennemi.defenseur = false; ennemi.envol = true; await render();
      assert.ok(health.querySelector('.moba__attack-direct'), 'une volante sans Défenseur ne protège pas la voie');
      ennemi.envol = false;
      await render();
      await click(document.querySelector('.moba__cancel-choice'));
      assert.ok(!document.querySelector('.moba__attack-direct'), 'annuler retire la cible');
      await click(document.querySelector(`[data-moba-entity="${attaquant.id}"] button`)); await ouvrirAttaque(click);
      await click(health.querySelector('.moba__attack-direct'));
      assert.equal(duel.combatDeclare?.cibleIndividuelle.cibleId, null);
      assert.equal(duel.combatDeclare?.cibleIndividuelle.voie, 'left');
      assert.ok(!document.querySelector('.moba__attack-direct'), 'le choix disparaît pendant la réponse');
      await act(async () => new Promise((resolve) => setTimeout(resolve, 650)));
      assert.equal(duel.moba.lanes.find((lane) => lane.id === 'left').hp.sorcier, 19);
      assert.ok(duel.sorcier.creatures.some(e => e.id === ennemi.id));
    } finally {
      if (root) await act(async () => root.unmount());
      await server.close(); dom.window.close(); globalThis.window = oldWindow; globalThis.document = oldDocument; delete globalThis.IS_REACT_ACT_ENVIRONMENT;
    }
  });
}

test('depuis le centre conquis, chaque jauge légale permet de choisir son flanc', async () => {
  const server = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error' });
  const dom = new JSDOM('<!doctype html><div id="root"></div>', { url: 'http://localhost/', pretendToBeVisual: true });
  const oldWindow = globalThis.window, oldDocument = globalThis.document;
  globalThis.window = dom.window; globalThis.document = dom.window.document; globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  let root;
  try {
    const { default: Board } = await server.ssrLoadModule('/src/games/RpgMobaBoard.jsx');
    const { rpgMobaNouveauDuel, rpgMobaJouerCreature } = await server.ssrLoadModule('/src/games/rpgMobaLocal.js');
    const { mobaInfliger } = await server.ssrLoadModule('/src/games/rpgMoba.js');
    let duel;
    const initialiser = () => (duel = rpgMobaNouveauDuel({ joueurDeck: Array(30).fill('ashigaru-des-braises'), sorcierDeck: Array(30).fill('ashigaru-des-braises'), rng: () => .5 }));
    const props = { initialiser, onQuitter: () => {} }; root = createRoot(document.getElementById('root'));
    const render = () => act(async () => root.render(React.createElement(Board, props)));
    const click = async element => { assert.ok(element); await act(async () => element.click()); };
    await render(); await click(document.querySelector('.moba__mulligan .moba__primary'));
    duel.joueur.main = ['ashigaru-des-braises'];
    const attaquant = rpgMobaJouerCreature(duel, 'joueur', 'ashigaru-des-braises', 'center', 0).entite;
    attaquant.ready = true; attaquant.malInvocation = false; attaquant.infiltration = true;
    assert.ok(mobaInfliger(duel.moba, 'joueur', 'center', 15).conquered); duel.sorcier.main = [];
    await render(); await click(document.querySelector(`[data-moba-entity="${attaquant.id}"] button`)); await ouvrirAttaque(click);
    assert.ok(document.querySelector('[data-moba-lane-hp="@moba:left:sorcier"] .moba__attack-direct'));
    await click(document.querySelector('[data-moba-lane-hp="@moba:right:sorcier"] .moba__attack-direct'));
    assert.equal(duel.combatDeclare?.cibleIndividuelle.voie, 'right');
  } finally {
    if (root) await act(async () => root.unmount()); await server.close(); dom.window.close();
    globalThis.window = oldWindow; globalThis.document = oldDocument; delete globalThis.IS_REACT_ACT_ENVIRONMENT;
  }
});

for (const complet of [false, true]) {
  test(`${complet ? 'plateau illustré' : 'plateau simplifié'} : cible directe proposée contre une unique infiltration`, async () => {
    const server = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error' });
    const dom = new JSDOM('<!doctype html><div id="root"></div>', { url: 'http://localhost/', pretendToBeVisual: true });
    const oldWindow = globalThis.window, oldDocument = globalThis.document;
    globalThis.window = dom.window; globalThis.document = dom.window.document; globalThis.IS_REACT_ACT_ENVIRONMENT = true;
    let root;
    try {
      const { default: Board } = await server.ssrLoadModule('/src/games/RpgMobaBoard.jsx');
      const { RPG_RENDU_MOBA } = complet ? await server.ssrLoadModule('/src/games/RpgDuelPage.jsx') : {};
      const { rpgMobaNouveauDuel, rpgMobaJouerCreature } = await server.ssrLoadModule('/src/games/rpgMobaLocal.js');
      const { rpgFinDeTour } = await server.ssrLoadModule('/src/games/rpgDuel.js');
      let duel;
      const initialiser = () => (duel = rpgMobaNouveauDuel({ joueurDeck: Array(30).fill('ashigaru-des-braises'), sorcierDeck: Array(30).fill('ashigaru-des-braises'), rng: () => .5 }));
      const props = { initialiser, onQuitter: () => {}, ...(complet ? { rendu: RPG_RENDU_MOBA } : {}) };
      root = createRoot(document.getElementById('root'));
      const render = () => act(async () => root.render(React.createElement(Board, props)));
      const click = async (el) => { assert.ok(el); assert.equal(el.disabled, false); await act(async () => el.click()); };
      await render(); await click(document.querySelector('.moba__mulligan .moba__primary'));
      duel.joueur.main = ['ashigaru-des-braises'];
      const a = rpgMobaJouerCreature(duel, 'joueur', 'ashigaru-des-braises', 'left', 0).entite;
      rpgFinDeTour(duel); duel.sorcier.main = ['ashigaru-des-braises'];
      const c = rpgMobaJouerCreature(duel, 'sorcier', 'ashigaru-des-braises', 'left', 0).entite;
      rpgFinDeTour(duel); a.ready = true; a.malInvocation = false; a.coupRapide = true;
      duel.sorcier.main = []; duel.joueur.main = [];
      await render(); await click(document.querySelector(`[data-moba-entity="${a.id}"] button`)); await ouvrirAttaque(click);
      const health = document.querySelector('[data-moba-lane-hp="@moba:left:sorcier"]');
      assert.ok(health.querySelector('.moba__attack-direct'));
      c.infiltration = true; await render();
      assert.ok(health.querySelector('.moba__attack-direct'));
      c.defenseurAccorde = true; await render();
      assert.ok(health.querySelector('.moba__attack-direct'), 'un Défenseur impossible à viser ne protège pas la voie');
      await click(health.querySelector('.moba__attack-direct'));
      assert.equal(duel.combatDeclare?.cibleIndividuelle.cibleId, null);
      assert.equal(duel.combatDeclare?.cibleIndividuelle.voie, 'left');
      await act(async () => new Promise(resolve => setTimeout(resolve, 650)));
      assert.equal(duel.moba.lanes.find(lane => lane.id === 'left').hp.sorcier, 19);
      assert.ok(duel.sorcier.creatures.some(e => e.id === c.id));
    } finally {
      if (root) await act(async () => root.unmount());
      await server.close(); dom.window.close(); globalThis.window = oldWindow; globalThis.document = oldDocument; delete globalThis.IS_REACT_ACT_ENVIRONMENT;
    }
  });
}
