import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import React, { act, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import { JSDOM } from 'jsdom';
import { createServer } from 'vite';

async function contexte(fn) {
  const dom = new JSDOM('<!doctype html><div id="root"></div>', { url: 'http://localhost/', pretendToBeVisual: true });
  const keys = ['window', 'document', 'navigator', 'HTMLElement', 'Element', 'Node', 'requestAnimationFrame', 'cancelAnimationFrame', 'IS_REACT_ACT_ENVIRONMENT'];
  const old = Object.fromEntries(keys.map(k => [k, Object.getOwnPropertyDescriptor(globalThis, k)]));
  Object.assign(globalThis, { window: dom.window, document: dom.window.document, HTMLElement: dom.window.HTMLElement, Element: dom.window.Element, Node: dom.window.Node, requestAnimationFrame: dom.window.requestAnimationFrame.bind(dom.window), cancelAnimationFrame: dom.window.cancelAnimationFrame.bind(dom.window), IS_REACT_ACT_ENVIRONMENT: true });
  Object.defineProperty(globalThis, 'navigator', { value: dom.window.navigator, configurable: true });
  dom.window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
  dom.window.HTMLMediaElement.prototype.play = () => Promise.resolve(); dom.window.HTMLMediaElement.prototype.pause = () => {}; dom.window.HTMLMediaElement.prototype.load = () => {};
  dom.window.HTMLElement.prototype.getBoundingClientRect = function () {
    if (this.classList.contains('card-table') || this.classList.contains('moba') || this.id === 'surface') return { left: 0, top: 0, width: 400, height: 800, right: 400, bottom: 800 };
    const left = Number(this.dataset.testLeft ?? 100), top = Number(this.dataset.testTop ?? 300);
    return { left, top, width: 80, height: 100, right: left + 80, bottom: top + 100 };
  };
  const server = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'silent' });
  const root = createRoot(document.getElementById('root'));
  try { await fn({ server, root }); } finally {
    await act(async () => root.unmount()); await server.close(); dom.window.close();
    for (const [key, desc] of Object.entries(old)) { if (desc) Object.defineProperty(globalThis, key, desc); else delete globalThis[key]; }
  }
}


test('la réponse reprend la case des actions et ajuste la spirale sur ordinateur et tactile', () => {
  const battle = readFileSync(new URL('../src/games/rpg-battle.css', import.meta.url), 'utf8');
  const reponses = readFileSync(new URL('../src/games/rpg-reponses-sur-plateau.css', import.meta.url), 'utf8');
  const dom = new JSDOM(`<style>${battle}\n${reponses}</style><button class="rpg-card__effet-btn" id="action"></button><div class="rpg-reponses-plateau"><button class="rpg-reponses-plateau__bouton" id="reponse"><svg class="rpg-spirale-reponse"></svg></button></div>`);
  try {
    const action = dom.window.getComputedStyle(dom.window.document.getElementById('action'));
    const reponse = dom.window.getComputedStyle(dom.window.document.getElementById('reponse'));
    const icone = dom.window.getComputedStyle(dom.window.document.querySelector('.rpg-spirale-reponse'));
    for (const propriete of ['width', 'height', 'borderRadius', 'borderTopColor', 'borderBottomColor', 'borderBottomWidth', 'boxShadow']) {
      assert.equal(reponse[propriete], action[propriete], `même case : ${propriete}`);
    }
    assert.equal(reponse.pointerEvents, 'auto');
    assert.equal(icone.width, '26px'); assert.equal(icone.height, '26px');
    assert.match(reponses, /background:\s*linear-gradient\(180deg, #334155 0%, #0f172a 100%\)/);
    assert.match(reponses, /@media \(hover: none\) and \(pointer: coarse\)[\s\S]*?width: 48px; height: 48px/);
    assert.match(reponses, /width: 24px; height: 24px/);
    assert.match(reponses, /:focus-visible/);
  } finally { dom.window.close(); }
});

test('spirale distincte de la carte, activation explicite et pile repliée', async () => {
  await contexte(async ({ server, root }) => {
    const { default: Reponses } = await server.ssrLoadModule('/src/games/RpgReponsesSurPlateau.jsx');
    const a = { id: 'a', carteId: 'garde-du-voile', name: 'Garde du voile' };
    const b = { ...a, id: 'b' }; let active = [], ouvert = 0, carte = 0;
    function Vue({ entites, pile = false, top = 300, left = 100 }) {
      const surfaceRef = useRef(null);
      return React.createElement('div', { id: 'surface', ref: surfaceRef },
        pile ? React.createElement('span', { 'data-entites-pile': 'a b' },
          React.createElement('button', { 'data-entity-id': 'a', 'data-test-top': top, 'data-test-left': left, onClick: () => carte++ }, 'carte'),
          React.createElement('button', { className: 'rpg-card-stack__count', onClick: () => ouvert++ }, '2'))
          : React.createElement('button', { 'data-entity-id': 'a', 'data-test-top': top, 'data-test-left': left, onClick: () => carte++ }, 'carte'),
        React.createElement(Reponses, { surfaceRef, entites, onActiver: id => active.push(id) }));
    }
    const render = (entites, pile, top, left) => act(async () => root.render(React.createElement(Vue, { entites, pile, top, left })));
    await render([a], false); const bouton = document.querySelector('[data-reponse-entite="a"]');
    assert.ok(bouton); assert.equal(bouton.closest('[data-entity-id]'), null); assert.match(bouton.getAttribute('aria-label'), /Garde du voile/);
    assert.equal(bouton.style.left, '140px'); assert.equal(bouton.style.top, '261px');
    assert.ok(bouton.querySelector('.rpg-spirale-reponse'));
    await act(async () => bouton.click()); assert.deepEqual(active, ['a']); assert.equal(carte, 0);
    await render([a, b], true); const choixPile = document.querySelector('.rpg-reponses-plateau__bouton');
    assert.match(choixPile.getAttribute('aria-label'), /Déplier la pile/);
    await act(async () => choixPile.click()); assert.equal(ouvert, 1); assert.deepEqual(active, ['a']);
    await render([a], false, 20, -35);
    const bord = document.querySelector('[data-reponse-entite="a"]');
    assert.equal(bord.style.left, '29px', 'la case reste dans le bord gauche');
    assert.equal(bord.style.top, '159px', 'la case passe sous la carte lorsque le haut manque de place');
    await render([], true); assert.equal(document.querySelector('.rpg-reponses-plateau__bouton'), null);
  });
});

test('PvP : le clic sur la spirale envoie une intention de réponse à l’arbitre', async () => {
  await contexte(async ({ server, root }) => {
    const { default: Page } = await server.ssrLoadModule('/src/games/RpgDuelPage.jsx');
    const { rpgNouveauDuel } = await server.ssrLoadModule('/src/games/rpgDuel.js');
    const { rpgPvpVue, rpgPvpAppliquer } = await server.ssrLoadModule('/src/games/rpgPvp.js');
    const { cardById } = await server.ssrLoadModule('/src/games/rpgCards.js');
    const d = rpgNouveauDuel({ joueurDeck: [], sorcierDeck: [], joueurCouleurs: ['sable'], sorcierCouleurs: ['sable'], modeMana: 'essai', pvp: true });
    d.mulliganFait = { joueur: true, sorcier: true }; d.manaEssaiDemarre = true;
    d.joueur.or = 20; d.sorcier.or = 20; d.numeroTour = 10; d.premierTour = false;
    const e = { id: 'repondante', carteId: 'garde-du-voile', name: cardById('garde-du-voile').name, pv: 10, pvMax: 10, atk: 2, ready: true, malInvocation: false, attaquee: false };
    d.joueur.creatures.push(e, { ...e, id: 'autre', carteId: 'vipere-de-verre', name: 'Vipère de verre' }); d.tour = 'sorcier'; d.sorcier.main = ['chien-du-guet']; d.annonce = { cote: 'sorcier', carteId: 'chien-du-guet', cibleId: null }; d.fenetreReponse = true;
    const intentions = [];
    const pvp = { vue: rpgPvpVue(d, 'joueur'), seq: 1, code: 'TEST', onIntention: async (i) => { intentions.push(i); const result = rpgPvpAppliquer(d, 'joueur', i); assert.ok(result.ok, JSON.stringify(result)); return { etat: rpgPvpVue(d, 'joueur'), seq: 2 }; }, onQuitter() {} };
    await act(async () => root.render(React.createElement(Page, { pvp })));
    assert.equal(document.querySelector('.rpg-annonce-sort'), null, 'la carte annoncée ne s’ouvre pas en grand');
    await act(async () => document.querySelector('.rpg-annonce-sort__compact-preview').click());
    assert.ok(document.querySelector('.rpg-annonce-sort'), 'l’aperçu s’ouvre à la demande, même avec un contre préparé');
    assert.ok([...document.querySelectorAll('.rpg-annonce-sort__respond')].some(b => b.textContent.includes('Contrer avec')));
    assert.ok(document.querySelector('.rpg-annonce-sort__pass'));
    await act(async () => [...document.querySelectorAll('.rpg-annonce-sort__respond')].find(b => b.textContent.includes('Répondre')).click());
    const bouton = document.querySelector('[data-reponse-entite="repondante"]'); assert.ok(bouton);
    assert.equal(document.querySelector('.rpg-annonce-sort'), null);
    assert.equal(document.querySelector('[data-reponse-entite="autre"]'), null, 'pas de réponse à une carte pour une capacité qui contre uniquement un effet de créature');
    const voir = document.querySelector('.rpg-annonce-sort__compact-preview');
    await act(async () => voir.click()); assert.ok(document.querySelector('.rpg-annonce-sort'));
    const repondre = [...document.querySelectorAll('.rpg-annonce-sort__respond')].find(b => b.textContent.includes('Répondre'));
    await act(async () => repondre.click()); assert.ok(document.querySelector('[data-reponse-entite="repondante"]'));
    await act(async () => document.querySelector('[data-reponse-entite="repondante"]').click());
    assert.deepEqual(intentions[0], { type: 'activer-reponse', entiteId: 'repondante' });
    assert.equal(d.joueur.creatures[0].activationUtiliseeMatch, true);
    assert.equal(document.querySelector('[data-reponse-entite]'), null);
  });
});

test('Conquête : une réponse légale est activable sur la créature dans les deux rendus', async () => {
  await contexte(async ({ server, root }) => {
    const { default: Board } = await server.ssrLoadModule('/src/games/RpgMobaBoard.jsx');
    const { RPG_RENDU_MOBA } = await server.ssrLoadModule('/src/games/RpgDuelPage.jsx');
    const { rpgMobaNouveauDuel, rpgMobaJouerCreature } = await server.ssrLoadModule('/src/games/rpgMobaLocal.js');
    const { rpgMulligan, rpgDemarrerManaEssai } = await server.ssrLoadModule('/src/games/rpgDuel.js');
    for (const complet of [false, true]) {
      let duel, e;
      const props = { initialiser: () => {
        duel = rpgMobaNouveauDuel({ joueurDeck: Array(30).fill('chien-du-guet'), sorcierDeck: Array(30).fill('chien-du-guet'), rng: () => .5 });
        rpgMulligan(duel, 'joueur', []); rpgMulligan(duel, 'sorcier', []); rpgDemarrerManaEssai(duel);
        duel.numeroTour = 10; // La Vipère doit avoir atteint son tour de disponibilité.
        duel.joueur.or = 20;
        duel.joueur.main = ['vipere-de-verre'];
        e = rpgMobaJouerCreature(duel, 'joueur', 'vipere-de-verre', 'left', 0).entite;
        assert.ok(e); e.malInvocation = false; e.ready = true; e.attaquee = false;
        duel.premierTour = false; duel.tour = 'sorcier';
        duel.fenetreReponse = true;
        duel.effetCreatureEnAttente = { cote: 'sorcier', carteId: 'vampire-des-braises', entiteId: 'source', cibleId: e.id, type: 'activation' };
        return duel;
      }, onQuitter() {}, ...(complet ? { rendu: RPG_RENDU_MOBA } : {}) };
      const render = () => act(async () => root.render(React.createElement(Board, { ...props, key: String(complet) })));
      await render();
      const bouton = document.querySelector(`[data-reponse-entite="${e.id}"]`); assert.ok(bouton, `icône ${complet ? 'partagée' : 'autonome'}`);
      assert.equal(bouton.closest('button'), bouton);
      await act(async () => bouton.click());
      assert.equal(duel.effetCreatureEnAttente, null); assert.equal(e.activationUtiliseeMatch, true);
      assert.equal(document.querySelector('[data-reponse-entite]'), null);
    }
  });
});

test('Conquête : une annonce adverse laisse le plateau disponible et son aperçu reste rouvrable', async () => {
  await contexte(async ({ server, root }) => {
    const { default: Board } = await server.ssrLoadModule('/src/games/RpgMobaBoard.jsx');
    const { rpgMobaNouveauDuel, rpgMobaJouerCreature } = await server.ssrLoadModule('/src/games/rpgMobaLocal.js');
    const { rpgFinDeTour } = await server.ssrLoadModule('/src/games/rpgDuel.js');
    let duel;
    const props = { initialiser: () => (duel = rpgMobaNouveauDuel({ joueurDeck: Array(30).fill('chien-du-guet'), sorcierDeck: Array(30).fill('chien-du-guet'), rng: () => .5 })), onQuitter() {} };
    const render = () => act(async () => root.render(React.createElement(Board, props)));
    await render(); await act(async () => document.querySelector('.moba__mulligan .moba__primary').click());
    duel.joueur.or = 20; duel.sorcier.or = 20;
    duel.joueur.main = ['garde-du-voile'];
    const e = rpgMobaJouerCreature(duel, 'joueur', 'garde-du-voile', 'left', 0).entite;
    assert.ok(e); e.malInvocation = false; e.ready = true; e.attaquee = false;
    rpgFinDeTour(duel); e.malInvocation = false; e.ready = true; e.attaquee = false;
    duel.sorcier.main = ['chien-du-guet']; duel.joueur.main = ['ecueil'];
    await render();
    for (let i = 0; i < 12 && !duel.mobaCreatureEnAttente; i++) await act(async () => new Promise(resolve => setTimeout(resolve, 250)));
    assert.ok(duel.mobaCreatureEnAttente);
    assert.ok(document.querySelector('.moba__card-announcement'), 'l’annonce s’ouvre avec le contre préparé');
    assert.ok([...document.querySelectorAll('.moba__card-announcement button')].some(b => b.textContent.includes('Contrer avec')));
    assert.ok(document.querySelector('.moba__card-announcement .rpg-annonce-sort__pass'));
    await act(async () => [...document.querySelectorAll('.moba__card-announcement button')].find(b => b.textContent.includes('Répondre')).click());
    assert.equal(document.querySelector('.moba__card-announcement'), null);
    assert.ok(document.querySelector(`[data-reponse-entite="${e.id}"]`));
    const voir = [...document.querySelectorAll('.moba__controls button')].find(b => b.textContent.includes('Voir l’annonce'));
    assert.ok(voir); await act(async () => voir.click());
    assert.ok(document.querySelector('.moba__card-announcement'));
    const repondre = [...document.querySelectorAll('.moba__card-announcement button')].find(b => b.textContent.includes('Répondre'));
    await act(async () => repondre.click());
    const icone = document.querySelector(`[data-reponse-entite="${e.id}"]`); assert.ok(icone);
    await act(async () => icone.click());
    assert.equal(duel.mobaCreatureEnAttente, null); assert.equal(e.activationUtiliseeMatch, true);
  });
});
