import test from 'node:test';
import assert from 'node:assert/strict';
import { statSync, readFileSync } from 'node:fs';
import jpeg from 'jpeg-js';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { JSDOM } from 'jsdom';
import { createServer } from 'vite';
import { cardById, cardColors, cardFrameInfo, cardHasShinyFrame, cardCopyLimit, RPG_DUEL_CARDS } from '../src/games/rpgCards.js';
import { RPG_GEANTS_ODYSSEE_CREATURES } from '../src/games/rpgGeantsOdyssee.js';
import { cardArt } from '../src/games/rpgCardArt.js';
import { COLLECTION_DEPART } from '../src/games/rpgCollection.js';
import { carteAuVivier } from '../src/games/rpgBoosters.js';
import { prixCarteDirecte } from '../src/games/rpgSoukDirect.js';
import { effetsDetailles } from '../src/games/effetIcons.js';
import { estDefenseur, attaqueDirectePermise } from '../src/games/rpgDefenseur.js';
import { rpgNouveauDuel, rpgJouerCreature, rpgResoudreEchangeIndividuelClassique } from '../src/games/rpgDuel.js';
import { rpgDeclarerAttaqueIndividuelleClassique, rpgResoudreAttaqueIndividuelleClassique } from '../src/games/rpgCombatIndividuelClassique.js';
import { rpgMobaNouveauDuel, rpgMobaJouerCreature, rpgMobaDeclarerAttaqueIndividuelle, rpgMobaResoudreAttaqueIndividuelle, MOBA_CARTES_AUTORISEES } from '../src/games/rpgMobaLocal.js';
import { rpgMobaNotesCarte } from '../src/games/rpgMobaPresentation.js';
import { rpgPvpAppliquer } from '../src/games/rpgPvp.js';

const ID = 'lestrygon-en-armure';
function partie(mode = 'Duel', side = 'joueur') {
  const d = (mode === 'Conquête' ? rpgMobaNouveauDuel : rpgNouveauDuel)({ joueurDeck: [], sorcierDeck: [], joueurCouleurs: ['sable', 'tenebres'], sorcierCouleurs: ['sable', 'tenebres'], pvp: true, modeMana: 'essai', lignes: mode !== 'Conquête', rng: () => .99 });
  Object.assign(d, { tour: side, phase: 'principale', numeroTour: 10, premierTour: false, manaEssaiDemarre: true, mulliganFait: { joueur: true, sorcier: true } });
  for (const cote of ['joueur', 'sorcier']) Object.assign(d[cote], { or: 100, main: [], manaChoixEnAttente: false });
  return d;
}
function poser(d, side, id, slot = 0) {
  d.tour = side; d[side].main.push(id);
  const r = d.moba ? rpgMobaJouerCreature(d, side, id, 'left', slot) : rpgJouerCreature(d, side, id, null, { emplacement: slot });
  assert.ok(r.ok, JSON.stringify(r));
  return r.entite;
}

test('Lestrygon en armure : mythique Sable / Ténèbres, coût 8, 3/8 et seulement les trois mots-clés demandés', () => {
  const c = cardById(ID);
  assert.equal(c.name, 'Lestrygon en armure');
  assert.deepEqual([c.cost, c.atk, c.def], [8, 3, 8]);
  assert.deepEqual(cardColors(c), ['sable', 'tenebres']);
  assert.deepEqual(c.colorCost, { sable: 1, tenebres: 1 });
  assert.equal(c.rarity, 'mythique'); assert.equal(cardHasShinyFrame(c), false, 'le cadre hybride suit la présentation bicolore habituelle'); assert.equal(cardCopyLimit(c), 1);
  assert.equal(cardFrameInfo(c).key, 'hybride-sable-tenebres');
  assert.equal(c.set, 'chant-des-geants'); assert.match(c.typeLine, /Géant · Lestrygon/);
  assert.equal(RPG_DUEL_CARDS.filter(c => c.id === ID).length, 1);
  assert.ok(RPG_GEANTS_ODYSSEE_CREATURES.some(c => c.id === ID));
  const effets = effetsDetailles(c);
  assert.deepEqual(effets.pastilles.map(p => p.cle).sort(), ['contreAttaque', 'defenseur', 'fauchage']);
  assert.equal(effets.texte, '', 'pas de texte redondant sous les pastilles');
  assert.equal(c.activation, undefined); assert.equal(c.overkill, undefined);
});

test('illustration choisie dédiée, optimisée et carte accessible au Souk et en Conquête', () => {
  assert.match(cardArt(ID), /\/cards\/lestrygon-en-armure\.jpg\?v=/);
  const file = new URL(`../public/cards/${ID}.jpg`, import.meta.url);
  assert.ok(statSync(file).size < 260 * 1024);
  const image = jpeg.decode(readFileSync(file));
  assert.deepEqual([image.width, image.height], [768, 960]);
  assert.equal(COLLECTION_DEPART.includes(ID), false);
  assert.ok(carteAuVivier(ID)); assert.equal(prixCarteDirecte(ID), 300);
  assert.ok(MOBA_CARTES_AUTORISEES.includes(ID));
  assert.match(rpgMobaNotesCarte(cardById(ID)).join(' '), /Fauchage.*ne s’applique pas/);
});

for (const mode of ['Duel', 'PvP', 'Conquête']) for (const side of ['joueur', 'sorcier']) {
  test(`${mode} ${side} : pose à huit pièces, statistiques et mots-clés transmis`, () => {
    const d = partie(mode, side); d[side].or = 8;
    let e;
    if (mode === 'PvP') {
      d[side].main = [ID];
      assert.ok(rpgPvpAppliquer(d, side, { type: 'jouer-carte', carteId: ID, emplacement: 0 }).ok);
      e = d[side].creatures.find(e => e.carteId === ID);
    } else e = poser(d, side, ID);
    assert.equal(d[side].or, 0);
    assert.deepEqual([e.atk, e.pv, e.pvMax], [3, 8, 8]);
    assert.ok(estDefenseur(e)); assert.ok(e.contreAttaque); assert.ok(e.fauchage);
    assert.equal(attaqueDirectePermise(e, []), false, 'ne peut pas attaquer directement le sorcier');
  });
  test(`${mode} ${side} : sept pièces ne suffisent pas`, () => {
    const d = partie(mode, side); d[side].or = 7; d[side].main = [ID];
    const r = mode === 'PvP' ? rpgPvpAppliquer(d, side, { type: 'jouer-carte', carteId: ID })
      : d.moba ? rpgMobaJouerCreature(d, side, ID, 'left', 0) : rpgJouerCreature(d, side, ID);
    assert.equal(r.ok, false); assert.equal(d[side].or, 7); assert.deepEqual(d[side].main, [ID]);
    assert.equal(d[side].creatures.length, 0);
  });
}

for (const mode of ['Duel', 'PvP', 'Conquête']) test(`${mode} : le Lestrygon contre-attaque réellement un tir pour 3 dégâts`, () => {
  const d = partie(mode);
  const attaquant = poser(d, 'joueur', 'sonneur-fele');
  const garde = poser(d, 'sorcier', ID);
  Object.assign(attaquant, { ready: true, malInvocation: false, atk: 1, pv: 10 }); d.tour = 'joueur';
  if (mode === 'Conquête') {
    assert.ok(rpgMobaDeclarerAttaqueIndividuelle(d, 'joueur', attaquant.id, garde.id).ok);
    assert.ok(rpgMobaResoudreAttaqueIndividuelle(d, 'joueur').ok);
  } else if (mode === 'PvP') {
    assert.ok(rpgPvpAppliquer(d, 'joueur', { type: 'attaquer', declarer: true, attaquants: [attaquant.id], cibleId: garde.id }).ok);
    assert.ok(rpgPvpAppliquer(d, 'sorcier', { type: 'bloquer', blocages: {} }).ok);
  } else {
    assert.ok(rpgDeclarerAttaqueIndividuelleClassique(d, 'joueur', attaquant.id, garde.id).ok);
    assert.ok(rpgResoudreAttaqueIndividuelleClassique(d, 'joueur').ok);
  }
  assert.equal(garde.pv, 7); assert.equal(attaquant.pv, 7);
  assert.equal(d.combatAnimations.filter(a => a.type === 'contre-attaque').length, 1);
});

test('Duel : Fauchage en riposte inflige 1 dégât au voisin de l’attaquant, sans toucher le sorcier', () => {
  const d = partie();
  const a = poser(d, 'joueur', 'chien-du-guet', 1);
  const voisin = poser(d, 'joueur', 'chien-du-guet', 5);
  const garde = poser(d, 'sorcier', ID, 1);
  Object.assign(a, { atk: 0, pv: 10, ready: true, malInvocation: false }); voisin.pv = 10;
  d.tour = 'joueur'; d.phase = 'blocage'; d.fenetreReponse = true;
  d.combatDeclare = { cote: 'joueur', attaquants: [a.id], cibleIndividuelle: { cibleId: garde.id, ciblee: false } };
  const pv = d.joueur.pv;
  assert.ok(rpgResoudreEchangeIndividuelClassique(d, 'joueur', a.id, garde.id, false).ok);
  assert.equal(a.pv, 7); assert.equal(voisin.pv, 9); assert.equal(garde.pv, 8); assert.equal(d.joueur.pv, pv);
});

test('la fiche affiche le coût, les statistiques, les trois capacités et l’illustration bicolore', async () => {
  const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error' });
  try {
    const { HoverCardPreview } = await vite.ssrLoadModule('/src/games/RpgDuelPage.jsx');
    const doc = new JSDOM(renderToStaticMarkup(React.createElement(HoverCardPreview, { carte: cardById(ID), variante: 'catalogue' })));
    try {
      const body = doc.window.document.body;
      assert.ok(body.querySelector('.rpg-card--mythique'));
      assert.match(body.querySelector('.rpg-hover-card-preview__color').textContent, /Sable.*Ténèbres/);
      assert.match(body.textContent, /Lestrygon en armure/);
      for (const mot of ['Défenseur', 'Contre-attaque', 'Fauchage']) assert.ok(body.textContent.includes(mot), mot);
      assert.ok(body.querySelector('img[src*="lestrygon-en-armure.jpg"]'));
      assert.ok(body.querySelector('[aria-label="Attaque 3, défense 8"]'));
      assert.match(body.querySelector('.rpg-mana-cost').textContent, /8/);
    } finally { doc.window.close(); }
  } finally { await vite.close(); }
});
