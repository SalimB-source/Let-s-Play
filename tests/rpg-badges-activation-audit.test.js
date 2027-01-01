import test from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { JSDOM } from 'jsdom';
import { createServer } from 'vite';
import { RPG_DUEL_CARDS, RPG_JETON_CARDS, RPG_ASCENSION_CARDS, cardById } from '../src/games/rpgCards.js';
import { RPG_TOUR_OUBLIEE_CARTES, RPG_TOUR_OUBLIEE_JETONS } from '../src/games/rpgTourOubliee.js';
import { RPG_TOUR_SAUVAGE_CARTES } from '../src/games/rpgToursMondeSauvage.js';
import { RPG_BOSS_CARTES } from '../src/games/rpgBossTours.js';
import { rpgCarteEvolution } from '../src/games/rpgEvolution.js';
import { rpgEffetPassifMontre } from '../src/games/rpgEffetPassif.js';
import { rpgEstEffetReponse } from '../src/games/rpgEffetReponse.js';

// Le catalogue public ne contient ni tous les jetons ni les cartes réservées à l’IA.
const cartes = [...new Set([
  ...RPG_DUEL_CARDS, ...RPG_JETON_CARDS, ...RPG_ASCENSION_CARDS,
  ...RPG_TOUR_OUBLIEE_CARTES, ...RPG_TOUR_OUBLIEE_JETONS,
  ...RPG_TOUR_SAUVAGE_CARTES, ...RPG_BOSS_CARTES,
].map(c => c.id))].map(cardById);
const affectees = ['sorcier-du-ressac-noir', 'cerf-des-lianes', 'ombre-des-marais', ...RPG_BOSS_CARTES.map(c => c.id)];
const entiteDe = carte => ({ id: `pose-${carte.id}`, carteId: carte.id, name: carte.name,
  atk: carte.atk, def: carte.def, pv: carte.def, pvMax: carte.def, ready: true });

function verifierBadgeActif(racine, carte, { recharge = false } = {}) {
  const badges = racine.querySelectorAll('.rpg-card__effet-badge');
  assert.equal(badges.length, 1, `${carte.id} : un seul badge`);
  const badge = badges[0];
  assert.equal(Boolean(badge.querySelector('.rpg-spirale-reponse')), rpgEstEffetReponse(carte), carte.id);
  assert.equal(Boolean(badge.querySelector('.rpg-eclair-activation')), !rpgEstEffetReponse(carte), carte.id);
  assert.equal(badge.classList.contains('rpg-card__effet-badge--arrivee'), false, carte.id);
  assert.equal(badge.classList.contains('rpg-card__effet-badge--mort'), false, carte.id);
  assert.equal(badge.classList.contains('is-recharge'), recharge, carte.id);
}

function avecDocument(element, verifier) {
  const dom = new JSDOM(renderToStaticMarkup(element));
  try { verifier(dom.window.document); } finally { dom.window.close(); }
}

test('audit du catalogue : une capacité disponible prime sur tout badge passif, même sans niveau minimum', () => {
  assert.ok(cartes.length >= 390);
  assert.equal(affectees.length, 15);
  for (const carte of cartes) {
    for (let niveau = 1; niveau <= (carte.evolution?.niveaux.length ?? 1); niveau++) {
      const fiche = rpgCarteEvolution(carte, { niveauEvolution: niveau });
      if (fiche.activation && !(fiche.activation.niveauMinimum > niveau)) {
        assert.equal(rpgEffetPassifMontre(fiche), null, `${carte.id} N${niveau}`);
      }
    }
  }
  for (const id of affectees) assert.equal(rpgEffetPassifMontre(cardById(id)), null, id);
  // L’ancien contresort du Sorcier à l’arrivée n’existe plus : aucun cas spécial résiduel.
  assert.equal(rpgEffetPassifMontre({ ...cardById('sorcier-du-ressac-noir'), activation: null }), null);
});

test('la priorité respecte les niveaux verrouillés et le Silence', () => {
  const base = { kind: 'creature', arrivee: {}, destruction: {}, activation: { nom: 'Essai' } };
  assert.equal(rpgEffetPassifMontre(base), null);
  assert.equal(rpgEffetPassifMontre({ ...base, activation: { nom: 'Essai', niveauMinimum: 3 } }), 'mort');
  assert.equal(rpgEffetPassifMontre({ ...base, niveauEvolution: 3, activation: { nom: 'Essai', niveauMinimum: 3 } }), null);
  assert.equal(rpgEffetPassifMontre(base, { silence: true }), null);
});

test('rendu de toutes les activations : jamais de flèche ou de crâne superposé à l’éclair ou à la spirale', async () => {
  const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error' });
  try {
    const { RpgBadgeActivation, RpgBadgeEffetPassif } = await vite.ssrLoadModule('/src/games/RpgCadreCarte.jsx');
    for (const carte of cartes) {
      for (let niveau = 1; niveau <= (carte.evolution?.niveaux.length ?? 1); niveau++) {
        const entite = { ...entiteDe(carte), niveauEvolution: niveau };
        const fiche = rpgCarteEvolution(carte, entite);
        const active = fiche.activation && !(fiche.activation.niveauMinimum > niveau);
        const element = React.createElement('main', null,
          React.createElement(RpgBadgeActivation, { carte: fiche }),
          React.createElement(RpgBadgeEffetPassif, { carte: fiche, entite }));
        avecDocument(element, doc => {
          if (active) verifierBadgeActif(doc, fiche);
          else assert.equal(doc.querySelectorAll('.rpg-card__effet-badge').length, rpgEffetPassifMontre(fiche, entite) ? 1 : 0, carte.id);
        });
      }
    }
  } finally { await vite.close(); }
});

test('les quinze cartes affectées gardent leur éclair sur les deux plateaux, au mulligan et pendant la recharge', async () => {
  const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error' });
  try {
    const { TableCard, HoverCardPreview, RPG_RENDU_MOBA } = await vite.ssrLoadModule('/src/games/RpgDuelPage.jsx');
    for (const id of affectees) {
      const carte = cardById(id);
      for (const cote of ['joueur', 'ennemi']) for (const moba of [null, { ariaLabel: carte.name }]) {
        for (const tours of [0, 2]) {
          const entite = { ...entiteDe(carte), activationRechargeToursRestants: tours };
          avecDocument(React.createElement(TableCard, { entite, cote, moba }), doc => verifierBadgeActif(doc.querySelector('.rpg-card'), carte, { recharge: tours > 0 }));
        }
      }
      avecDocument(React.createElement(RPG_RENDU_MOBA.CarteMulligan, { carte, index: 0, onBasculer() {} }), doc => verifierBadgeActif(doc, carte));
      for (const variante of ['catalogue', 'appui-long']) {
        avecDocument(React.createElement(HoverCardPreview, { carte, entite: entiteDe(carte), variante }), doc => verifierBadgeActif(doc, carte));
      }
      const silencee = { ...entiteDe(carte), silence: true };
      avecDocument(React.createElement(TableCard, { entite: silencee, cote: 'joueur' }), doc => assert.equal(doc.querySelector('.rpg-card__effet-badge'), null));
    }
  } finally { await vite.close(); }
});

test('Conquête simplifiée : les capacités sans niveau minimum et les armes équipées conservent leur badge', async () => {
  const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error' });
  try {
    const { default: Board } = await vite.ssrLoadModule('/src/games/RpgMobaBoard.jsx');
    const { TableCard, HoverCardPreview } = await vite.ssrLoadModule('/src/games/RpgDuelPage.jsx');
    const { rpgMobaNouveauDuel } = await vite.ssrLoadModule('/src/games/rpgMobaLocal.js');
    // Les 107 fiches sans niveau explicite étaient aussi masquées dans ce rendu.
    for (const carte of cartes.filter(c => c.activation && ['creature', 'hero'].includes(c.kind))) {
      const duel = rpgMobaNouveauDuel({ joueurDeck: [], sorcierDeck: [], joueurCouleurs: ['eau'], sorcierCouleurs: ['eau'], rng: () => .99 });
      Object.assign(duel, { numeroTour: 10, premierTour: false, phase: 'principale', tour: 'joueur', mulliganFait: { joueur: true, sorcier: true } });
      const entite = { ...entiteDe(carte), mobaLane: 'left', mobaSlot: 0 };
      duel.sorcier.creatures.push(entite);
      duel.moba.lanes.find(l => l.id === 'left').slots.sorcier[0] = entite.id;
      avecDocument(React.createElement(Board, { initialiser: () => duel, rendu: null, onQuitter() {} }), doc => {
        const slot = doc.querySelector(`[data-moba-entity="${entite.id}"] .moba__slot`);
        assert.ok(slot, carte.id);
        if (!(carte.activation.niveauMinimum > 1)) verifierBadgeActif(slot, carte);
        else assert.equal(slot.querySelector('.rpg-card__effet-badge:not(.rpg-card__effet-badge--arrivee):not(.rpg-card__effet-badge--mort)'), null);
      });
    }
    const carte = cardById('sorcier-du-ressac-noir');
    for (const arme of cartes.filter(c => c.kind === 'arme' && c.activation)) {
      const entite = { ...entiteDe(carte), armes: [arme.id], arme: { carteId: arme.id } };
      const duel = rpgMobaNouveauDuel({ joueurDeck: [], sorcierDeck: [], joueurCouleurs: ['eau'], sorcierCouleurs: ['eau'], rng: () => .99 });
      Object.assign(entite, { mobaLane: 'left', mobaSlot: 0 });
      duel.sorcier.creatures.push(entite);
      duel.moba.lanes.find(l => l.id === 'left').slots.sorcier[0] = entite.id;
      avecDocument(React.createElement(Board, { initialiser: () => duel, rendu: null, onQuitter() {} }), doc => {
        const slot = doc.querySelector(`[data-moba-entity="${entite.id}"] .moba__slot`);
        assert.equal(slot.querySelectorAll('.rpg-card__effet-badge').length, 2, arme.id);
        assert.ok(slot.querySelector('.rpg-card__effet-badge--duo-principal .rpg-eclair-activation'), `${arme.id} : créature en Conquête`);
        assert.ok(slot.querySelector('.rpg-card__effet-badge--arme-duo .rpg-eclair-activation'), `${arme.id} : arme en Conquête`);
      });
      for (const [Composant, props] of [[TableCard, { entite, cote: 'joueur' }], [HoverCardPreview, { carte, entite, variante: 'appui-long' }]]) {
        avecDocument(React.createElement(Composant, props), doc => {
          assert.ok(doc.querySelector('.rpg-card__effet-badge--duo-principal .rpg-eclair-activation'), `${arme.id} : créature`);
          assert.ok(doc.querySelector('.rpg-card__effet-badge--arme-duo .rpg-eclair-activation'), `${arme.id} : arme`);
        });
      }
    }
  } finally { await vite.close(); }
});
