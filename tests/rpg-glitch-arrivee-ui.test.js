import test from 'node:test';
import assert from 'node:assert/strict';
import React, { act, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import { JSDOM } from 'jsdom';
import { createServer } from 'vite';

for (const moba of [false, true]) test(`${moba ? 'Conquête' : 'Duel / PvP'} : pose, pas de doublons, sacrifices, réglages et nettoyage`, async () => {
  const dom = new JSDOM('<div id="app"></div>', { pretendToBeVisual: true, url: 'https://example.test' });
  const keys = ['window', 'document', 'navigator', 'HTMLElement', 'Element', 'Node', 'IS_REACT_ACT_ENVIRONMENT'];
  const anciens = Object.fromEntries(keys.map(k => [k, Object.getOwnPropertyDescriptor(globalThis, k)]));
  for (const k of keys) Object.defineProperty(globalThis, k, { value: k === 'IS_REACT_ACT_ENVIRONMENT' ? true : dom.window[k], configurable: true, writable: true });
  dom.window.matchMedia = () => ({ matches: false });
  const timers = new Map();
  let idTimer = 0;
  dom.window.setTimeout = (fn, ms) => { timers.set(++idTimer, { fn, ms }); return idTimer; };
  dom.window.clearTimeout = id => timers.delete(id);
  const sons = [];
  const jouerSon = nom => sons.push(nom);
  const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error' });
  let root;
  try {
    const { default: useGlitch } = await vite.ssrLoadModule('/src/games/useRpgGlitchArrivee.js');
    function Plateau({ duel, session = 'pvp:stable', actif = true, differes = [] }) {
      const ref = useRef(null);
      const effets = useGlitch(duel, actif, ref, jouerSon, session, differes);
      const cartes = ['joueur', 'sorcier'].flatMap(cote => duel[cote].creatures.map(e => React.createElement('button', {
        key: e.id, className: 'rpg-card', [moba ? 'data-moba-entity' : 'data-entity-id']: e.id,
        ref: el => { if (el) el.getBoundingClientRect = () => ({ left: 80, top: 100, width: 90, height: 125 }); },
      }, React.createElement('img', { src: 'carte.jpg' }))));
      return React.createElement('div', { ref: el => {
        ref.current = el;
        if (el) el.getBoundingClientRect = () => ({ left: 0, top: 0, width: 500, height: 400 });
      } }, ...cartes, ...effets.map(e => React.createElement('span', { key: e.id, 'data-fx': e.cibles.map(c => c.entityId).join(' ') })));
    }
    root = createRoot(document.getElementById('app'));
    const e = (id, plus = {}) => ({ id, pv: 3, infiltration: true, ...plus });
    const render = async (joueur = [], sorcier = [], props = {}) => {
      // Chaque rendu est aussi un nouvel instantané PvP, mais pas une nouvelle partie.
      const duel = { joueur: { creatures: joueur }, sorcier: { creatures: sorcier } };
      await act(async () => root.render(React.createElement(Plateau, { duel, ...props })));
    };
    const finirEffets = async () => {
      const enCours = [...timers.values()]; timers.clear();
      await act(async () => enCours.forEach(t => t.fn()));
    };
    await render([e('reprise')]);
    assert.equal(sons.length, 0, 'une sauvegarde ne rejoue pas ses arrivées');
    await render([]);
    await render([e('a')], [e('b')]);
    assert.deepEqual(sons, ['infiltration_glitch'], 'un seul son pour les arrivées des deux camps');
    assert.equal(document.querySelector('[data-fx]').dataset.fx, 'a b');
    const calque = document.querySelector('[data-fx]');
    await render([e('a', { pv: 2 })], [e('b')]);
    assert.equal(document.querySelector('[data-fx]'), calque, 'ni rerendu ni synchronisation ne relance l’effet');
    assert.equal(sons.length, 1);
    await finirEffets();
    assert.equal(document.querySelector('[data-fx]'), null);
    await render([e('visible', { infiltration: false })]);
    await render([e('visible')]);
    assert.equal(sons.length, 1, 'un gain d’Infiltration en jeu n’est pas une arrivée');
    await render([e('silence', { silence: true }), e('morte', { pv: 0 })]);
    assert.equal(sons.length, 1);
    await render([e('differee')], [], { differes: ['differee'] });
    assert.equal(sons.length, 1, 'le sacrifice doit finir avant le glitch');
    await render([e('differee')]);
    assert.equal(sons.length, 2);
    assert.equal(document.querySelector('[data-fx]').dataset.fx, 'differee');
    await finirEffets();
    window.localStorage.setItem('letsplay_sablier_anim_vitesse_v1', '0.5');
    await render([e('rapide')]);
    assert.equal([...timers.values()][0].ms, 560, 'le nettoyage suit le facteur de durée 0,5');
    await finirEffets();
    window.localStorage.setItem('letsplay_sablier_anim_reduite_v1', 'on');
    await render([e('reduite')]);
    assert.equal(document.querySelector('[data-fx]'), null, 'aucun mouvement en mode réduit');
    assert.equal(sons.length, 4, 'le réglage visuel ne coupe pas le son');
    window.localStorage.removeItem('letsplay_sablier_anim_reduite_v1');
    dom.window.matchMedia = () => ({ matches: true });
    await render([e('systeme-reduit')]);
    assert.equal(document.querySelector('[data-fx]'), null);
    dom.window.matchMedia = () => ({ matches: false });
    await render([e('interrompue')]);
    assert.ok(document.querySelector('[data-fx]'));
    const avantInterruption = sons.length;
    window.localStorage.setItem('letsplay_sablier_anim_reduite_v1', 'on');
    await render([e('interrompue')]);
    assert.equal(document.querySelector('[data-fx]'), null);
    assert.equal(timers.size, 0);
    window.localStorage.removeItem('letsplay_sablier_anim_reduite_v1');
    await render([e('interrompue')]);
    assert.equal(document.querySelector('[data-fx]'), null, 'désactiver le mode réduit ne rejoue pas un ancien effet');
    assert.equal(sons.length, avantInterruption);
    Object.defineProperty(document, 'hidden', { value: true, configurable: true });
    const avantFond = sons.length;
    await render([e('fond')]);
    assert.equal(sons.length, avantFond);
    Object.defineProperty(document, 'hidden', { value: false, configurable: true });
    await render([e('fond')]);
    assert.equal(sons.length, avantFond, 'pas de son tardif au retour de l’onglet');
    await render([e('session')], [], { session: 'nouvelle' });
    assert.equal(sons.length, avantFond);
    await render([e('final')], [], { session: 'nouvelle' });
    assert.ok(timers.size > 0);
    await render([e('final')], [], { session: 'nouvelle', actif: false });
    assert.equal(document.querySelector('[data-fx]'), null);
    assert.equal(timers.size, 0, 'quitter la table annule les minuteurs');
    await render([], [], { session: 'derniere' });
    await render([e('dernier')], [], { session: 'derniere' });
    assert.ok(timers.size > 0);
    await act(async () => root.unmount()); root = null;
    assert.equal(timers.size, 0, 'démontage sans fuite de minuterie');
  } finally {
    if (root) await act(async () => root.unmount());
    await vite.close(); dom.window.close();
    for (const [k, descriptor] of Object.entries(anciens)) {
      if (descriptor) Object.defineProperty(globalThis, k, descriptor); else delete globalThis[k];
    }
  }
});
