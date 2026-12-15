import test from 'node:test';
import assert from 'node:assert/strict';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { JSDOM } from 'jsdom';
import { createServer } from 'vite';

// Le plateau à deux lignes : les cartes de mêlée et de distance sont
// regroupées chacune sur leur ligne, sans cases de pose visibles. Chaque
// nouvelle mêlée doit décaler les précédentes d'une carte entière.
test('les créatures d’une même ligne se décalent sans chevauchement', async () => {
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
    duel.tour = 'joueur';
    duel.joueur.main = ['viking-des-neiges'];
    const melee = rpgJouerCreature(duel, 'joueur', 'viking-des-neiges');
    assert.equal(melee.ok, true, JSON.stringify(melee));
    duel.joueur.invocationNormaleJouee = false;
    duel.joueur.main = ['archere-viking-du-givre'];
    const archiere = rpgJouerCreature(duel, 'joueur', 'archere-viking-du-givre');
    assert.equal(archiere.ok, true, JSON.stringify(archiere));

    root = createRoot(document.getElementById('root'));
    await act(async () => root.render(React.createElement(Page, {
      pvp: { vue: duel, seq: 1, onIntention: async () => ({ ok: true }), onQuitter() {}, onAbandon() {} },
    })));

    const rangees = [...document.querySelectorAll('.card-row')];
    const joueur = document.querySelector('.card-row--equipe');
    const ennemi = document.querySelector('.card-row--ennemi');
    assert.ok(joueur && ennemi, 'les deux champs sont dessinés');
    assert.equal(joueur.dataset.lignes, 'true', 'le drapeau des lignes est porté par la rangée');
    assert.equal(joueur.dataset.frontTient, 'true', 'le front tient : le fond est protégé');

    assert.equal(joueur.querySelectorAll('.rpg-creature-slot').length, 0,
      'aucun emplacement vide n’est dessiné sur le champ');

    const carteMelee = joueur.querySelector(`.rpg-card[data-entity-id="${melee.entite.id}"]`);
    const carteArchiere = joueur.querySelector(`.rpg-card[data-entity-id="${archiere.entite.id}"]`);
    assert.ok(carteMelee && carteArchiere, 'les deux créatures sont sur la table');
    assert.equal(carteMelee.dataset.ligne, 'front', 'le corps à corps est devant');
    assert.equal(carteArchiere.dataset.ligne, 'fond', 'l’archère est derrière');
    assert.equal(carteMelee.style.getPropertyValue('--case-col'), '10', 'la mêlée seule se centre dans sa ligne');
    assert.equal(carteArchiere.style.getPropertyValue('--case-col'), '10', 'le groupe À distance a son propre centre');
    assert.ok(rangees.length >= 2);

    // Une deuxième mêlée apparaît à droite ; l’ancienne glisse à gauche d’une
    // largeur complète (six pas), tandis que le groupe À distance reste centré.
    const meleeDeux = { ...melee.entite, id: 'melee-deux', carteId: 'chien-du-guet', name: 'Chien du guet', emplacement: 3 };
    duel.joueur.creatures.push(meleeDeux);
    await act(async () => root.render(React.createElement(Page, {
      pvp: { vue: duel, seq: 2, onIntention: async () => ({ ok: true }), onQuitter() {}, onAbandon() {} },
    })));
    const meleeAncienne = joueur.querySelector(`.rpg-card[data-entity-id="${melee.entite.id}"]`);
    const meleeNouvelle = joueur.querySelector(`.rpg-card[data-entity-id="${meleeDeux.id}"]`);
    const distanceToujoursCentree = joueur.querySelector(`.rpg-card[data-entity-id="${archiere.entite.id}"]`);
    assert.equal(meleeAncienne.style.getPropertyValue('--case-col'), '7');
    assert.equal(meleeNouvelle.style.getPropertyValue('--case-col'), '13');
    assert.equal(meleeAncienne.style.getPropertyValue('--largeur-visuelle'), '6');
    assert.equal(meleeNouvelle.style.getPropertyValue('--largeur-visuelle'), '6');
    assert.equal(distanceToujoursCentree.style.getPropertyValue('--case-col'), '10');

    // Quatre créatures remplissent les quatre emplacements tactiques, sans
    // partage de la surface d'une carte : chaque origine est espacée de six pas.
    const meleeTrois = { ...melee.entite, id: 'melee-trois', carteId: 'loup-des-neiges', name: 'Loup des neiges', emplacement: 1, caseChoisie: true };
    const meleeQuatre = { ...melee.entite, id: 'melee-quatre', carteId: 'ashigaru-des-braises', name: 'Ashigaru des braises', emplacement: 2, caseChoisie: true };
    duel.joueur.creatures.push(meleeTrois, meleeQuatre);
    await act(async () => root.render(React.createElement(Page, {
      pvp: { vue: duel, seq: 3, onIntention: async () => ({ ok: true }), onQuitter() {}, onAbandon() {} },
    })));
    const positions = [melee.entite, meleeDeux, meleeTrois, meleeQuatre].map((entite) => {
      const carte = joueur.querySelector(`.rpg-card[data-entity-id="${entite.id}"]`);
      assert.ok(carte, `la créature ${entite.id} reste visible`);
      assert.equal(carte.style.getPropertyValue('--largeur-visuelle'), '6');
      return Number(carte.style.getPropertyValue('--case-col'));
    });
    assert.deepEqual(positions, [1, 7, 13, 19], 'les quatre cartes occupent chacune un segment complet, bord à bord');
    assert.equal(distanceToujoursCentree.style.getPropertyValue('--case-col'), '10',
      'l’ajout sur le front ne déplace pas la ligne de distance');

    assert.equal(joueur.querySelectorAll('.rpg-creature-slot').length, 0,
      'aucune case ne réapparaît après l’arrivée de nouvelles créatures');
  } finally {
    if (root) await act(async () => root.unmount());
    await server.close();
    for (const key of Object.keys(previous)) {
      if (previous[key]) Object.defineProperty(globalThis, key, previous[key].value === undefined ? { value: undefined } : previous[key]);
    }
  }
});
