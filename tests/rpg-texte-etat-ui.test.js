import test from 'node:test';
import assert from 'node:assert/strict';
import React, { act, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import { JSDOM } from 'jsdom';
import { createServer } from 'vite';
import { rpgSignauxTexte } from '../src/games/rpgTexteEtat.js';

const riposte = (id, entiteId = 'a') => ({ id, type: 'contre-attaque', depuis: { type: 'creature', cote: 'joueur', entiteId }, cible: { type: 'sorcier', cote: 'sorcier' } });
const dose = (id, entiteId = 'a', montant = 1) => ({ id, type: 'affliction-tic', affliction: 'poison', cote: 'joueur', entiteId, montant });

test('les signaux suivent la bonne créature, le bon camp et les seuls faits du moteur', () => {
  const duel = { combatAnimations: [riposte(1), dose(2), dose(3, 'a', 0), dose(4, 'b'), { ...dose(5), affliction: 'brulure' }, riposte(6, 'b')] };
  assert.deepEqual(rpgSignauxTexte(duel, ['joueur:a']), { poison: 2, contreAttaque: 1, blocage: 0 });
  assert.deepEqual(rpgSignauxTexte(duel, ['joueur:a', 'joueur:b']), { poison: 4, contreAttaque: 6, blocage: 0 });
  assert.deepEqual(rpgSignauxTexte(duel, ['sorcier:a']), { poison: 0, contreAttaque: 0, blocage: 0 });
});

test('DÉFENSE suit une créature qui se défend, pas la redirection d’une attaque', () => {
  const blocage = { id: 1, type: 'blocage', cible: { type: 'creature', cote: 'joueur', entiteId: 'a' } };
  assert.equal(rpgSignauxTexte({ combatAnimations: [blocage] }, ['joueur:a']).blocage, 1);
  assert.equal(rpgSignauxTexte({ combatAnimations: [{ ...blocage, redirection: true }] }, ['joueur:a']).blocage, 0);
});

test('POISON, GEL et CONTRE-ATTAQUE : nouveaux faits seulement, fin, et créature détruite', async () => {
  const server = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom' });
  const dom = new JSDOM('<div id="root"></div>', { url: 'http://localhost/' });
  const oldWindow = globalThis.window, oldDocument = globalThis.document;
  globalThis.window = dom.window; globalThis.document = dom.window.document; globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  dom.window.localStorage.setItem('letsplay_sablier_anim_vitesse_v1', '0.5');
  dom.window.HTMLElement.prototype.getBoundingClientRect = () => ({ left: 5, top: 7, width: 40, height: 60 });
  let root;
  try {
    const { useRetoursTenacite } = await server.ssrLoadModule('/src/games/RpgRetourTenacite.jsx');
    const { default: RpgTexteEtat, RpgTextesEtatDisparus } = await server.ssrLoadModule('/src/games/RpgTexteEtat.jsx');
    const e = React.createElement;
    function Plateau({ duel }) {
      const surfaceRef = useRef(null);
      const retours = useRetoursTenacite(duel, 'test');
      return e('div', { ref: surfaceRef }, duel.joueur.creatures.map((c) => e('button', { key: c.id, 'data-entity-id': c.id },
        e(RpgTexteEtat, { entite: c, signaux: rpgSignauxTexte(duel, [`joueur:${c.id}`]), tenacite: retours[`joueur:${c.id}`] }))), e(RpgTextesEtatDisparus, { duel, surfaceRef }));
    }
    const a = { id: 'a', contreAttaque: true, poison: { toursRestants: 2 }, gelToursRestants: 1 };
    const duel = { joueur: { creatures: [a] }, sorcier: { creatures: [] }, combatAnimations: [riposte(1), dose(2)] };
    root = createRoot(document.getElementById('root'));
    const render = () => act(async () => root.render(e(Plateau, { duel })));
    const mots = () => [...document.querySelectorAll('.rpg-texte-etat__mot')].map((el) => el.textContent.replace('\n', ''));
    const attendre = () => act(async () => new Promise((resolve) => setTimeout(resolve, 800)));
    await render(); assert.deepEqual(mots(), [], 'aucun rejeu au montage');
    a.poison.toursRestants = 1; a.gelToursRestants = 0;
    await render(); assert.deepEqual(mots(), [], 'un compte à rebours seul ne dit rien');
    a.gelToursRestants = 2; duel.combatAnimations.push(dose(3), riposte(4));
    await render(); assert.deepEqual(mots(), ['CONTRE-ATTAQUE', 'POISON', 'GEL']);
    await attendre(); assert.deepEqual(mots(), []);
    duel.joueur.creatures = []; duel.combatAnimations.push(riposte(5));
    await render(); assert.deepEqual(mots(), ['CONTRE-ATTAQUE'], 'la riposte d’une créature détruite reste annoncée');
    assert.equal(document.querySelector('.rpg-texte-etat-disparu').style.width, '40px');
    await attendre(); assert.deepEqual(mots(), []);
    const b = { id: 'b', furieDeclenchee: true, etourdissementToursRestants: 1 };
    duel.joueur.creatures = [b]; await render(); assert.deepEqual(mots(), [], 'une carte qui arrive déjà en Furie ou étourdie ne dit rien');
    b.furieDeclenchee = false; b.etourdissementToursRestants = 0; await render(); assert.deepEqual(mots(), []);
    b.furieDeclenchee = true; b.etourdissementToursRestants = 2;
    duel.combatAnimations.push({ id: 6, type: 'blocage', cible: { type: 'creature', cote: 'joueur', entiteId: 'b' } });
    await render(); assert.deepEqual(mots(), ['DÉFENSE', 'FURIE', 'ÉTOURDIE']);
    await attendre(); assert.deepEqual(mots(), []);
    for (const [id, reduite] of [['c', 'off'], ['d', 'on']]) {
      dom.window.localStorage.setItem('letsplay_sablier_anim_reduite_v1', reduite);
      duel.joueur.creatures = [{ id }]; duel.combatAnimations.push({ id: id === 'c' ? 7 : 8, type: 'retour-tenacite', cote: 'joueur', entiteId: id });
      await render(); assert.deepEqual(mots(), ['TÉNACITÉ'], `retour en jeu, animations réduites : ${reduite}`);
      await attendre(); assert.deepEqual(mots(), []);
    }
  } finally {
    if (root) await act(async () => root.unmount());
    await server.close(); dom.window.close(); globalThis.window = oldWindow; globalThis.document = oldDocument; delete globalThis.IS_REACT_ACT_ENVIRONMENT;
  }
});
