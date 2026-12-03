import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { JSDOM } from 'jsdom';
import { createServer } from 'vite';

import {
  RPG_LIGNE_FOND, RPG_LIGNE_FRONT, RPG_LIGNES_CHAMP_MAX,
  caseChoisissable, casesLibresPour, ligneChoisissable, ligneDePose,
} from '../src/games/rpgLignes.js';
import { RPG_ELEMENTS, duelCardById } from '../src/games/rpgCards.js';
import { RPG_SITES_LEGENDAIRES } from '../src/games/rpgSitesLegendaires.js';
import { rpgJouerCreature, rpgNouveauDuel } from '../src/games/rpgDuel.js';
import { RPG_MODE_MANA_ESSAI } from '../src/games/rpgManaEssai.js';

/** Un duel à deux lignes, champ vide, mana d'essai : la table de pose. */
function duelLignesVide() {
  const duel = rpgNouveauDuel({
    joueurDeck: [], sorcierDeck: [], modeMana: RPG_MODE_MANA_ESSAI,
    joueurCouleurs: ['braise'], sorcierCouleurs: ['neige'], rng: () => .9,
    lignes: true,
  });
  duel.mulliganFait = { joueur: true, sorcier: true };
  duel.manaEssaiDemarre = true;
  duel.premierTour = false;
  duel.phase = 'principale';
  duel.tour = 'joueur';
  duel.joueur.or = 90;
  duel.sorcier.or = 90;
  for (const camp of ['joueur', 'sorcier']) duel[camp].mana = Object.fromEntries(RPG_ELEMENTS.map((e) => [e, 40]));
  return duel;
}

test('un site n’a pas de ligne imposée : le fond est aussi choisissable que le front', () => {
  assert.ok(RPG_SITES_LEGENDAIRES.length >= 14, 'les sites légendaires sont chargés');
  for (const site of RPG_SITES_LEGENDAIRES) {
    assert.equal(site.kind, 'site', `${site.id} est un site`);
    assert.equal(ligneChoisissable(site), null,
      `${site.id} : les deux lignes s'allument à la pose`);
    assert.equal(ligneChoisissable(site.id), null,
      `${site.id} : pareil depuis son identifiant, comme la page l'appelle`);
    for (let index = 0; index < RPG_LIGNES_CHAMP_MAX; index += 1) {
      assert.equal(caseChoisissable(site, index), true, `${site.id} : case ${index} choisissable`);
    }
  }
  // Une créature garde sa ligne : la règle du fond protégé ne change pas.
  assert.equal(ligneChoisissable('chien-du-guet'), RPG_LIGNE_FRONT);
  assert.equal(ligneChoisissable('archer-samourai-des-cendres'), RPG_LIGNE_FOND);
  // `ligneDePose` lit la fiche comme celle d'une créature : c'est justement
  // pourquoi l'interface ne peut pas s'en servir pour un site.
  assert.equal(ligneDePose('forge-des-rois-cendres'), RPG_LIGNE_FRONT);
  assert.equal(ligneChoisissable('forge-des-rois-cendres'), null);
});

test('le moteur pose un site sur une case du fond', () => {
  const duel = duelLignesVide();
  duel.joueur.main = ['forge-des-monnaies-ardentes'];
  const pose = rpgJouerCreature(duel, 'joueur', 'forge-des-monnaies-ardentes', null, { emplacement: 5 });
  assert.equal(pose.ok, true, JSON.stringify(pose));
  const site = duel.joueur.creatures.find((c) => c.carteId === 'forge-des-monnaies-ardentes');
  assert.equal(site.emplacement, 5, 'le site tient la case du fond choisie');
  assert.deepEqual(casesLibresPour({ creatures: [] }, duelCardById('forge-des-monnaies-ardentes'), RPG_LIGNES_CHAMP_MAX),
    [0, 1, 2, 3, 4, 5, 6, 7], 'les huit cases sont libres pour un site');
});

test('le plateau allume les huit cases pour un site, quatre seulement pour une créature', async () => {
  const dom = new JSDOM('<!doctype html><div id="root"></div>', { url: 'http://localhost/', pretendToBeVisual: true });
  const previous = {};
  for (const key of ['window', 'document', 'navigator', 'HTMLElement', 'Element', 'Node', 'requestAnimationFrame', 'cancelAnimationFrame', 'IS_REACT_ACT_ENVIRONMENT']) {
    previous[key] = Object.getOwnPropertyDescriptor(globalThis, key);
  }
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
    const { CreatureSlots } = await server.ssrLoadModule('/src/games/RpgDuelPage.jsx');
    const duel = duelLignesVide();
    const camp = duel.joueur;
    root = createRoot(document.getElementById('root'));
    const poses = [];
    const render = (carteId) => act(async () => root.render(React.createElement(CreatureSlots, {
      camp,
      cote: 'joueur',
      maximum: RPG_LIGNES_CHAMP_MAX,
      deuxLignes: true,
      choixEmplacement: true,
      casesPoseLegales: casesLibresPour(camp, duelCardById(carteId), RPG_LIGNES_CHAMP_MAX),
      ligneChoisissable: ligneChoisissable(carteId),
      nomCartePose: duelCardById(carteId)?.name ?? null,
      onChoisirEmplacement: (index) => poses.push(index),
    })));

    await render('forge-des-rois-cendres');
    const choix = [...document.querySelectorAll('.rpg-creature-slot--choix')];
    assert.equal(choix.length, 8, 'les huit cases libres s\'allument pour un site');
    assert.deepEqual(choix.filter((s) => s.dataset.ligne === RPG_LIGNE_FOND).map((s) => Number(s.dataset.caseIndex)),
      [4, 5, 6, 7], 'les quatre cases de derrière sont des boutons de pose');
    assert.deepEqual(choix.filter((s) => s.dataset.ligne === RPG_LIGNE_FRONT).map((s) => Number(s.dataset.caseIndex)),
      [0, 1, 2, 3], 'le front reste proposé');

    choix.find((s) => Number(s.dataset.caseIndex) === 5).dispatchEvent(new dom.window.MouseEvent('click', { bubbles: true }));
    assert.deepEqual(poses, [5], 'cliquer une case du fond la pose');

    await render('chien-du-guet');
    const corpsACorps = [...document.querySelectorAll('.rpg-creature-slot--choix')];
    assert.deepEqual(corpsACorps.map((s) => Number(s.dataset.caseIndex)), [0, 1, 2, 3],
      'un corps à corps ne choisit toujours que sa ligne de front');
  } finally {
    if (root) await act(async () => root.unmount());
    await server.close();
    for (const [key, descriptor] of Object.entries(previous)) {
      if (descriptor) Object.defineProperty(globalThis, key, descriptor);
      else delete globalThis[key];
    }
  }
});

test('la page calcule la ligne allumée avec ligneChoisissable, pas ligneDePose', () => {
  const source = readFileSync(new URL('../src/games/RpgDuelPage.jsx', import.meta.url), 'utf8');
  assert.match(source, /ligneChoisissable=\{poseEnCours \? ligneChoisissable\(poseEnCours\.carteId\) : null\}/,
    'CreatureSlots reçoit la ligne choisissable de la carte en attente de pose');
  assert.doesNotMatch(source, /ligneChoisissable=\{[^}]*ligneDePose\(/,
    'la ligne imposée aux créatures ne sert plus de filtre d\'affichage');
});
