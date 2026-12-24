import test from 'node:test';
import assert from 'node:assert/strict';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { JSDOM } from 'jsdom';
import { createServer } from 'vite';

// Sans Défenseur en face, le sorcier et ses créatures sont cliquables. Un
// Défenseur ferme le sorcier au clic.
test('au clic, le sorcier s’attaque malgré ses créatures, sauf si un Défenseur le protège', async () => {
  const dom = new JSDOM('<!doctype html><div id="root"></div>', { url: 'http://localhost/', pretendToBeVisual: true });
  const previous = {};
  for (const key of ['window', 'document', 'navigator', 'HTMLElement', 'Element', 'Node', 'requestAnimationFrame', 'cancelAnimationFrame', 'IS_REACT_ACT_ENVIRONMENT']) previous[key] = Object.getOwnPropertyDescriptor(globalThis, key);
  Object.assign(globalThis, {
    window: dom.window,
    document: dom.window.document,
    HTMLElement: dom.window.HTMLElement,
    Element: dom.window.Element,
    Node: dom.window.Node,
    requestAnimationFrame: dom.window.requestAnimationFrame.bind(dom.window),
    cancelAnimationFrame: dom.window.cancelAnimationFrame.bind(dom.window),
    IS_REACT_ACT_ENVIRONMENT: true,
  });
  Object.defineProperty(globalThis, 'navigator', { value: dom.window.navigator, configurable: true });
  dom.window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
  dom.window.HTMLMediaElement.prototype.play = () => Promise.resolve();
  dom.window.HTMLMediaElement.prototype.pause = () => {};
  dom.window.HTMLMediaElement.prototype.load = () => {};
  const server = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error' });
  let root;
  try {
    const { default: Page } = await server.ssrLoadModule('/src/games/RpgDuelPage.jsx');
    const { rpgNouveauDuel, rpgJouerCreature } = await server.ssrLoadModule('/src/games/rpgDuel.js');
    const { RPG_MODE_MANA_ESSAI } = await server.ssrLoadModule('/src/games/rpgManaEssai.js');
    const { RPG_ELEMENTS } = await server.ssrLoadModule('/src/games/rpgCards.js');
    const duel = rpgNouveauDuel({
      joueurDeck: [], sorcierDeck: [], modeMana: RPG_MODE_MANA_ESSAI,
      joueurCouleurs: ['braise'], sorcierCouleurs: ['neige'], rng: () => .9, pvp: true,
      lignes: true,
    });
    assert.equal(duel.lignes, true, 'la fabrique garde le drapeau des lignes');
    duel.mulliganFait = { joueur: true, sorcier: true };
    duel.manaEssaiDemarre = true;
    duel.premierTour = false;
    duel.joueur.or = 90;
    for (const camp of ['joueur', 'sorcier']) duel[camp].mana = Object.fromEntries(RPG_ELEMENTS.map((e) => [e, 40]));
    const poser = (camp, id) => {
      duel.tour = camp; duel[camp].main = [id]; duel[camp].or = 90; duel[camp].invocationNormaleJouee = false;
      const r = rpgJouerCreature(duel, camp, id);
      assert.ok(r.ok, JSON.stringify(r));
      Object.assign(r.entite, { ready: true, malInvocation: false });
      return r.entite;
    };
    const attaquant = poser('joueur', 'chien-du-guet');
    const adverse = poser('sorcier', 'viking-des-neiges');
    duel.tour = 'joueur';

    root = createRoot(document.getElementById('root'));
    const jouer = async (garde, seq) => {
      const intentions = [];
      const vue = structuredClone({ ...duel });
      vue.sorcier.creatures[0].defenseurAccorde = garde;
      await act(async () => root.render(React.createElement(Page, {
        key: seq, pvp: { vue, seq, onIntention: async (i) => { intentions.push(i); return { ok: true }; }, onQuitter() {}, onAbandon() {} },
      })));
      const cliquer = (noeud) => act(async () => noeud.dispatchEvent(new dom.window.MouseEvent('click', { bubbles: true })));
      await cliquer(document.querySelector(`.rpg-card[data-entity-id="${attaquant.id}"]`));
      await cliquer(document.querySelector('button[aria-label="Attaquer"]'));
      const plaque = document.querySelector('.rpg-wizard-plate--ennemi');
      const ciblable = plaque.classList.contains('is-ciblable');
      await cliquer(plaque);
      return { ciblable, attaques: intentions.filter((i) => i.type === 'attaquer') };
    };
    assert.deepEqual(await jouer(true, 1), { ciblable: false, attaques: [] });
    const libre = await jouer(false, 2);
    assert.equal(libre.ciblable, true);
    assert.deepEqual(libre.attaques, [{ type: 'attaquer', declarer: true, attaquants: [attaquant.id], cibleId: null }]);
    assert.ok(adverse.pv > 0);
  } finally {
    if (root) await act(async () => root.unmount());
    await server.close();
    for (const key of Object.keys(previous)) {
      if (previous[key]) Object.defineProperty(globalThis, key, previous[key].value === undefined ? { value: undefined } : previous[key]);
    }
  }
});
