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
import { rpgJouerCreature, rpgNouveauDuel, rpgRemplacerSite } from '../src/games/rpgDuel.js';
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

test('un site reste dans son slot latéral et ne réserve aucune case de combat', () => {
  const duel = duelLignesVide();
  duel.numeroTour = 20;
  duel.joueur.main = ['forge-des-monnaies-ardentes'];
  const pose = rpgJouerCreature(duel, 'joueur', 'forge-des-monnaies-ardentes', null, { emplacement: 5 });
  assert.equal(pose.ok, true, JSON.stringify(pose));
  const site = duel.joueur.creatures.find((c) => c.carteId === 'forge-des-monnaies-ardentes');
  assert.equal(site.emplacement, null, 'le site ne reçoit aucune case de combat');
  assert.deepEqual(casesLibresPour(duel.joueur, duelCardById('forge-des-monnaies-ardentes'), RPG_LIGNES_CHAMP_MAX),
    [0, 1, 2, 3, 4, 5, 6, 7], 'les huit cases restent libres après la pose du site');
});

test('structure et site légendaire ont des slots et des quotas séparés', () => {
  const duel = duelLignesVide();
  duel.numeroTour = 20;
  duel.joueur.main = ['atelier-des-deniers-ardents', 'forge-des-monnaies-ardentes'];
  const structure = rpgJouerCreature(duel, 'joueur', 'atelier-des-deniers-ardents');
  assert.equal(structure.ok, true, JSON.stringify(structure));
  const site = rpgJouerCreature(duel, 'joueur', 'forge-des-monnaies-ardentes');
  assert.equal(site.ok, true, JSON.stringify(site));
  assert.equal(structure.entite.emplacement, null);
  assert.equal(site.entite.emplacement, null);
  duel.joueur.main.push('epave-des-tributs-engloutis');
  assert.equal(rpgJouerCreature(duel, 'joueur', 'epave-des-tributs-engloutis').raison, 'tour-insuffisant');
  duel.numeroTour += 1;
  assert.equal(rpgJouerCreature(duel, 'joueur', 'epave-des-tributs-engloutis').raison, 'site-slot-occupe');
  assert.equal(rpgRemplacerSite(duel, 'joueur', site.entite.id).ok, true);
  assert.ok(duel.joueur.cimetiere.includes('forge-des-monnaies-ardentes'));
  const nouveau = rpgJouerCreature(duel, 'joueur', 'epave-des-tributs-engloutis');
  assert.equal(nouveau.ok, true, JSON.stringify(nouveau));
});

test('le champ ne montre plus de cases de pose ni de boutons d’emplacement', async () => {
  const dom = new JSDOM('<!doctype html><div id="root"></div>', { url: 'http://localhost/', pretendToBeVisual: true });
  const previous = {};
  for (const key of ['window', 'document', 'navigator', 'HTMLElement', 'Element', 'Node', 'requestAnimationFrame', 'cancelAnimationFrame', 'IS_REACT_ACT_ENVIRONMENT']) {
    previous[key] = Object.getOwnPropertyDescriptor(globalThis, key);
  }
  Object.assign(globalThis, {
    window: dom.window, document: dom.window.document, HTMLElement: dom.window.HTMLElement,
    Element: dom.window.Element, Node: dom.window.Node,
    requestAnimationFrame: dom.window.requestAnimationFrame.bind(dom.window),
    cancelAnimationFrame: dom.window.cancelAnimationFrame.bind(dom.window),
    IS_REACT_ACT_ENVIRONMENT: true,
  });
  Object.defineProperty(globalThis, 'navigator', { value: dom.window.navigator, configurable: true });
  dom.window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
  const server = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error' });
  let root;
  try {
    const { CreatureSlots } = await server.ssrLoadModule('/src/games/RpgDuelPage.jsx');
    root = createRoot(document.getElementById('root'));
    await act(async () => root.render(React.createElement(CreatureSlots, {
      camp: duelLignesVide().joueur,
      cote: 'joueur',
      maximum: RPG_LIGNES_CHAMP_MAX,
      deuxLignes: true,
      choixEmplacement: true,
      casesPoseLegales: [0, 1, 2, 3],
      ligneChoisissable: RPG_LIGNE_FRONT,
      nomCartePose: 'Chien du guet',
      onChoisirEmplacement() {},
    })));
    assert.equal(document.querySelectorAll('.rpg-creature-slot').length, 0,
      'aucune case vide ni emplacement de pose ne s’affiche, même pendant la pose');
    assert.equal(document.querySelectorAll('.rpg-creature-slot--choix').length, 0);
  } finally {
    if (root) await act(async () => root.unmount());
    await server.close();
    for (const [key, descriptor] of Object.entries(previous)) {
      if (descriptor) Object.defineProperty(globalThis, key, descriptor);
      else delete globalThis[key];
    }
  }
});

test('les deux emplacements latéraux sont rendus pour chaque camp', () => {
  const source = readFileSync(new URL('../src/games/RpgDuelPage.jsx', import.meta.url), 'utf8');
  assert.match(source, /rendreSitesLateraux\('sorcier', sitesEnnemi\)/);
  assert.match(source, /rendreSitesLateraux\('joueur', sitesJoueur\)/);
  assert.match(source, /rendreSlot\('structure', structure, 'Structure'\)/);
  assert.match(source, /rendreSlot\('site', site, 'Site légendaire'\)/);
});

test('la pose ne dépend plus d’un emplacement sélectionné', () => {
  const source = readFileSync(new URL('../src/games/RpgDuelPage.jsx', import.meta.url), 'utf8');
  assert.match(source, /demarrerVolCarte\(carte, index, \(\) => poserCarte\(carteId, null\), null\)/,
    'la créature est posée automatiquement dans sa ligne');
  assert.doesNotMatch(source, /setPoseEnCours\(\{ carteId, handIndex: index \}\)/,
    'aucun clic secondaire sur une case n’est demandé');
});
