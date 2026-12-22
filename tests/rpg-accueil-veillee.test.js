import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { JSDOM } from 'jsdom';
import { createServer } from 'vite';
import { RPG_STORY_TOURS } from '../src/games/rpgStoryTours.js';
import { RPG_AVATARS_DUEL_IDS } from '../src/games/rpgDuelAvatars.js';
import {
  adversaireEnScene, boosterDuJour, cartesEnEventail, decorDuCombat, herosEnScene, prochainCombat,
} from '../src/games/rpgVeillee.js';

const partie = (etagesVaincus) => ({ version: 3, etagesVaincus, recit: null });
const publique = (chemin) => new URL(`../public${chemin}`, import.meta.url);
const ids = (tours) => tours.flatMap((tour) => tour.etages.map(({ id }) => id));

test('l’affiche est le vrai prochain étage de Conquête', () => {
  const debut = prochainCombat(partie([]));
  assert.equal(debut.etage.id, 'listes-1');
  assert.deepEqual([debut.rang, debut.total, debut.vaincus, debut.revanche], [1, 5, 0, false]);

  const suite = prochainCombat(partie(['listes-1', 'listes-2']));
  assert.equal(suite.etage.id, 'listes-3');
  assert.deepEqual([suite.rang, suite.vaincus], [3, 2]);
});

test('la dernière tour ouverte prime, sauf si elle est finie ou encore fermée', () => {
  const [premiere, deuxieme, troisieme] = RPG_STORY_TOURS;
  const vaincus = ids([premiere, deuxieme]);
  assert.equal(prochainCombat(partie(vaincus), troisieme.id).tour.id, troisieme.id);
  assert.notEqual(prochainCombat(partie(vaincus), premiere.id).tour.id, premiere.id, 'une tour finie ne revient pas');
  assert.equal(prochainCombat(partie([]), RPG_STORY_TOURS.at(-1).id).tour.id, premiere.id, 'une tour fermée ne s’affiche pas');
});

test('tout conquis, l’accueil propose la revanche du dernier maître', () => {
  const fin = prochainCombat(partie(ids(RPG_STORY_TOURS)));
  assert.equal(fin.revanche, true);
  assert.equal(fin.etage.id, RPG_STORY_TOURS.at(-1).etages.at(-1).id);
});

test('chaque étage et chaque avatar ont une image qui existe', () => {
  const art = (id) => `/cards/${id}.jpg`;
  for (const tour of RPG_STORY_TOURS) {
    assert.ok(existsSync(publique(decorDuCombat(tour))), `décor de ${tour.id}`);
    for (const etage of tour.etages) {
      const { src } = adversaireEnScene(etage, '/', art);
      assert.ok(existsSync(publique(src)), `${etage.id} : ${src}`);
    }
  }
  for (const id of [null, 'avatar-disparu', ...RPG_AVATARS_DUEL_IDS]) {
    const { src } = herosEnScene(id, RPG_STORY_TOURS[0].etages[0]);
    assert.ok(existsSync(publique(src)), `${id} : ${src}`);
  }
});

test('le booster change chaque jour et l’éventail montre les créatures les plus chères', () => {
  const jour = 86_400_000;
  assert.equal(boosterDuJour(jour).id, boosterDuJour(2 * jour - 1).id);
  assert.notEqual(boosterDuJour(jour).id, boosterDuJour(2 * jour).id);
  const carte = (id, cost, kind = 'creature') => ({ carte: { id, cost, kind } });
  assert.deepEqual(
    cartesEnEventail([carte('a', 1), carte('b', 5), carte('b', 5), carte('s', 9, 'sort'), carte('c', 3), carte('d', 4)]),
    ['b', 'd', 'c'],
  );
});

test('les boutons de l’accueil lancent le bon combat, la bonne voix et le bon écran', async () => {
  const dom = new JSDOM('<!doctype html><div id="root"></div>', { url: 'https://example.test/' });
  const avant = Object.fromEntries(['window', 'document', 'IS_REACT_ACT_ENVIRONMENT']
    .map((cle) => [cle, Object.getOwnPropertyDescriptor(globalThis, cle)]));
  Object.assign(globalThis, { window: dom.window, document: dom.window.document, IS_REACT_ACT_ENVIRONMENT: true });
  const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'silent' });
  const root = createRoot(document.getElementById('root'));
  try {
    const { default: Accueil } = await vite.ssrLoadModule('/src/games/RpgAccueilVeillee.jsx');
    const appels = [];
    const note = (nom) => (...args) => { appels.push([nom, ...args]); return true; };
    const props = {
      nomCompte: 'Amina', credits: 230, progression: partie(['listes-1']), cardArt: (id) => `/cards/${id}.jpg`,
      texteEnLigne: { playDuel: 'Jouer en ligne', onlineDuel: 'Duel en ligne' },
      onCombattre: note('combat'), onNavigate: note('ecran'), onVoix: note('voix'), onPlaySfx: note('son'),
    };
    const rendre = (suite = {}) => act(async () => root.render(React.createElement(Accueil, { ...props, ...suite })));
    const cliquer = (selecteur) => act(async () => document.querySelector(selecteur).click());

    await rendre();
    assert.match(document.querySelector('.rpg-accueil__pseudo').textContent, /Amina/);
    await cliquer('.rpg-accueil__combattre');
    await cliquer('.rpg-accueil__tour');
    await cliquer('.rpg-accueil__perso--heros');
    assert.deepEqual(appels.map(([nom, valeur]) => [nom, nom === 'voix' ? typeof valeur : valeur]),
      [['combat', 'listes-2'], ['ecran', 'tours'], ['voix', 'string']]);
    assert.ok(document.querySelector('.rpg-menu-button--en-ligne.is-locked'), 'le mode en ligne fermé est grisé');

    // Un duel en cours se reprend : l'accueil ne le remplace pas par un autre.
    appels.length = 0;
    await rendre({ onReprendre: note('reprise'), boostersOfferts: 3, enLigne: true });
    await cliquer('.rpg-accueil__combattre');
    assert.equal(appels[0][0], 'reprise');
    assert.equal(document.querySelector('[data-accueil-combattre]'), null);
    assert.match(document.querySelector('.rpg-accueil__tuile--booster').textContent, /3 boosters offerts/);
    assert.equal(document.querySelector('.rpg-menu-button--en-ligne.is-locked'), null);
  } finally {
    await act(async () => root.unmount());
    await vite.close();
    dom.window.close();
    for (const [cle, descripteur] of Object.entries(avant)) {
      if (descripteur) Object.defineProperty(globalThis, cle, descripteur);
      else delete globalThis[cle];
    }
  }
});

test('les animations ne bougent que transform et opacity', () => {
  const css = readFileSync(new URL('../src/games/rpg-accueil-veillee.css', import.meta.url), 'utf8');
  const images = [...css.matchAll(/@keyframes rpg-accueil-[\w-]+ \{(.*)\}/g)];
  assert.ok(images.length >= 6);
  for (const [, corps] of images) {
    for (const [, propriete] of corps.matchAll(/[{;]\s*([a-z-]+):/g)) assert.match(propriete, /^(?:transform|opacity)$/);
  }
});
