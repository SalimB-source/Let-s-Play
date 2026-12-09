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


for (const mobile of [true, false]) for (const sourceId of ['gardienne-des-portes-de-sable', 'jarl-au-marteau-de-guerre', 'braisier-du-souk']) {
  test(`capacité ${sourceId} : vide annule sans paiement (${mobile ? 'mobile' : 'PC'})`, async () => avecTable(async ({ vite, root, click }) => {
    window.matchMedia = query => ({ matches: mobile ? query.includes('coarse') : query.includes('hover'), addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
    const { default: Page } = await vite.ssrLoadModule('/src/games/RpgDuelPage.jsx');
    const { rpgNouveauDuel, rpgJouerCreature } = await vite.ssrLoadModule('/src/games/rpgDuel.js');
    const d = rpgNouveauDuel({ joueurDeck: [], sorcierDeck: [], modeMana: 'essai', joueurCouleurs: ['sable', sourceId === 'jarl-au-marteau-de-guerre' ? 'neige' : 'braise'], sorcierCouleurs: ['sable'], lignes: true, pvp: true, rng: () => .99 });
    Object.assign(d, { tour: 'joueur', numeroTour: 10, phase: 'principale', premierTour: false, manaEssaiDemarre: true, mulliganFait: { joueur: true, sorcier: true } });
    for (const side of ['joueur', 'sorcier']) Object.assign(d[side], { or: 100, main: [], manaChoixEnAttente: false });
    const poser = (side, id, emplacement) => {
      d.tour = side; d[side].main = [id]; d[side].invocationNormaleJouee = false;
      const r = rpgJouerCreature(d, side, id, null, { emplacement }); assert.ok(r.ok, JSON.stringify(r));
      Object.assign(r.entite, { ready: true, malInvocation: false, tourPose: 0 });
      return r.entite;
    };
    const source = poser('joueur', sourceId, 0);
    const allie = poser('joueur', 'chien-du-guet', 1);
    const ennemi = poser('sorcier', 'chien-du-guet', 0);
    d.tour = 'joueur'; d.flashCartes = []; d.flashCarteSeq = 0;
    const intentions = [];
    await act(async () => root.render(React.createElement(Page, { pvp: { vue: d, seq: 1, onIntention: async i => { intentions.push(i); return { ok: true }; }, onQuitter() {}, onAbandon() {} } })));
    const carte = id => document.querySelector(`[data-entity-id="${id}"]`);
    const zone = sourceId === 'braisier-du-souk';
    const consigne = () => document.querySelector('.rpg-annonce-action')?.textContent ?? '';
    const ouvrir = async () => {
      await click(carte(source.id));
      await click(document.querySelector('.rpg-card__effet-menu:not([data-sortie]) [aria-label="Activer l’effet"]'));
      assert.ok(zone ? document.querySelector('.rpg-zone-sort') : consigne().includes('Choisissez'), 'sélection ouverte');
    };
    const snapshot = JSON.stringify(d);
    for (const vide of ['.card-table', '.card-row--ennemi', '.rpg-hand-dock']) {
      await ouvrir();
      if (sourceId === 'jarl-au-marteau-de-guerre') {
        await click(carte(allie.id));
        assert.match(consigne(), /adverse.*affronter/);
      }
      if (zone) {
        await click(document.querySelector('.card-row--ennemi [data-zone-sort="ancre"]'));
        assert.ok(document.querySelector('.rpg-zone-sort.is-ancree'), 'une case vide choisit encore une zone valide');
      }
      await click(document.querySelector(vide));
      assert.equal(document.querySelector('.rpg-zone-sort'), null);
      assert.doesNotMatch(consigne(), /Choisissez.*(capacité|affronter|combat|cible)/);
      assert.equal(intentions.length, 0, 'aucune intention envoyée par une annulation');
      assert.equal(JSON.stringify(d), snapshot, 'ni coût ni engagement ni utilisation de capacité');
    }
    await ouvrir();
    // Les commandes ne sont pas du vide, même désactivées.
    const controle = document.createElement('button'); controle.disabled = true;
    document.querySelector('.card-table').append(controle);
    await act(async () => controle.dispatchEvent(new window.MouseEvent('click', { bubbles: true })));
    controle.remove();
    assert.ok(zone ? document.querySelector('.rpg-zone-sort') : consigne().includes('Choisissez'));
    if (zone) await click(document.querySelector('.rpg-zone-sort__valider'));
    else {
      if (sourceId === 'jarl-au-marteau-de-guerre') {
        assert.doesNotMatch(consigne(), /adverse.*affronter/, 'le premier choix a bien été effacé');
        await click(carte(allie.id));
      }
      await click(carte(ennemi.id));
    }
    assert.equal(intentions.filter(i => i.type === 'activer').length, 1, 'une cible/validation légale résout toujours la capacité');
  }));
}

for (const realCards of [false, true]) test(`Conquête : vide annule la capacité (${realCards ? 'cartes du jeu' : 'rendu simple'})`, async () => avecTable(async ({ vite, root, click }) => {
  const { default: Board } = await vite.ssrLoadModule('/src/games/RpgMobaBoard.jsx');
  const { RPG_RENDU_MOBA } = await vite.ssrLoadModule('/src/games/RpgDuelPage.jsx');
  const local = await vite.ssrLoadModule('/src/games/rpgMobaLocal.js');
  let d;
  const initialiser = () => (d = local.rpgMobaNouveauDuel({ joueurDeck: Array(30).fill('chien-du-guet'), sorcierDeck: Array(30).fill('chien-du-guet'), rng: () => .99 }));
  const props = { initialiser, onQuitter() {}, rendu: realCards ? RPG_RENDU_MOBA : null };
  const render = async () => act(async () => root.render(React.createElement(Board, props)));
  await render(); await click(document.querySelector('.moba__mulligan .moba__primary'));
  Object.assign(d, { tour: 'joueur', phase: 'principale', numeroTour: 10, premierTour: false });
  for (const side of ['joueur', 'sorcier']) Object.assign(d[side], { or: 100, manaChoixEnAttente: false });
  d.joueur.main = ['gardienne-des-portes-de-sable'];
  const source = local.rpgMobaJouerCreature(d, 'joueur', 'gardienne-des-portes-de-sable', 'left', 0).entite;
  assert.ok(source); source.malInvocation = false;
  d.tour = 'sorcier'; d.sorcier.main = ['chien-du-guet'];
  assert.ok(local.rpgMobaJouerCreature(d, 'sorcier', 'chien-du-guet', 'left', 0).ok);
  d.tour = 'joueur'; d.joueur.main = []; d.flashCartes = []; d.flashCarteSeq = 0;
  await render();
  const commandes = () => document.querySelector('[aria-label="Capacités des créatures"]');
  const ouvrir = async () => {
    await click([...commandes().querySelectorAll('button')].find(b => b.textContent.includes('Activer')));
    assert.match(commandes().textContent, /Choisissez les cibles/);
  };
  const snapshot = JSON.stringify(d);
  for (const vide of ['.moba__battlefield', '.moba__hand', '.moba__slots']) {
    await ouvrir(); await click(document.querySelector(vide));
    assert.doesNotMatch(commandes().textContent, /Choisissez les cibles/);
    assert.equal(JSON.stringify(d), snapshot);
  }
  await ouvrir();
  await click(commandes().querySelector('button'));
  assert.doesNotMatch(commandes().textContent, /Choisissez les cibles/);
  assert.ok(source.activationUtiliseeMatch, 'la sélection d’une vraie cible déclenche toujours la capacité');
}));
