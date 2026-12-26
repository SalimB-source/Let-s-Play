/**
 * Le bouclier du Sablier — une parade anti-sort, pas une armure.
 *
 * Règle : tant qu'une créature porte un bouclier, le PREMIER sort adverse qui
 * l'atteint est bloqué et le bouclier tombe en entier.
 *  - un sort qui la DÉSIGNE est payé, mais aucun de ses effets ne se résout ;
 *  - un sort de ZONE continue de frapper les autres créatures, mais il
 *    épargne la porteuse de la parade (ni dégât, ni gel, ni destruction, ni
 *    malus), dont le bouclier tombe.
 * Les sorts alliés et toutes les blessures qui ne viennent pas d'un sort
 * (attaques, capacités — y compris les capacités de zone —, combat) passent
 * normalement. Voir `rpgDuel.js`.
 */
import test from 'node:test';
import assert from 'node:assert/strict';

import { rpgNouveauDuelRiche as rpgNouveauDuel } from './helpers/rpg-duel-or.js';
import {
  rpgBlesserCreature,
  rpgResoudreArriveeCiblee,
  rpgResoudreDestructionCiblee,
  rpgAttaquerCreature,
} from '../src/games/rpgDuel.js';
import { cardById } from '../src/games/rpgCards.js';
import { RPG_ELEMENTS } from '../src/games/rpgCards.js';
import { rpgJouerCreaturePrete as rpgJouerCreature } from './helpers/rpg-scene.js';

const duelVide = () => rpgNouveauDuel({ joueurDeck: [], sorcierDeck: [], rng: () => 0.5 });
const donner = (duel, cote, carteId) => duel[cote].main.push(carteId);
const manaPlein = (duel, cote) => {
  duel[cote].mana = Object.fromEntries(RPG_ELEMENTS.map((couleur) => [couleur, 10]));
};
const poser = (duel, cote, carteId, cibleId = null) => {
  donner(duel, cote, carteId);
  manaPlein(duel, cote);
  const res = rpgJouerCreature(duel, cote, carteId, cibleId);
  assert.equal(res.ok, true, `${carteId} entre en jeu`);
  return res.entite;
};

/** Une créature adverse protégée, et un sort adverse prêt à la désigner. */
const scene = () => {
  const duel = duelVide();
  const protegee = poser(duel, 'sorcier', 'dune-marchante'); // 2/4
  protegee.bouclier = 1;
  protegee.bouclierEpuise = false;
  duel.tour = 'joueur';
  donner(duel, 'joueur', 'poigne-de-givre');
  manaPlein(duel, 'joueur');
  return { duel, protegee };
};

test('le bouclier de la Tour se donne : à lui-même ou à une autre créature alliée', () => {
  // Le texte imprimé doit dire les deux destinations : c'est lui qui annonce
  // au joueur que la parade se désigne.
  assert.match(cardById('tour-de-sable').text, /une créature alliée ciblée reçoit un bouclier/,
    'la Tour annonce les deux porteurs possibles');
  assert.equal(cardById('tour-de-sable').arrivee.cibleSoi, true,
    'l’arrivée accepte la créature qui la porte');

  // 1. Seul sur le champ, la Tour garde sa parade : la désignation porte
  // sur lui-même, et l'attente se referme.
  const duel = duelVide();
  duel.tour = 'joueur';
  manaPlein(duel, 'joueur');
  donner(duel, 'joueur', 'tour-de-sable');
  const seul = rpgJouerCreature(duel, 'joueur', 'tour-de-sable', null, { cibleDifferee: true });
  assert.equal(seul.ok, true);
  assert.equal(seul.arriveeEnAttente, true, 'la table attend la désignation du porteur');
  assert.equal(seul.entite.bouclier ?? 0, 0, 'aucun bouclier n’est posé avant le choix');
  const designe = rpgResoudreArriveeCiblee(duel, 'joueur', seul.entite.id);
  assert.equal(designe.ok, true, 'la Tour peut se désigner lui-même');
  assert.equal(seul.entite.bouclier, 1, 'la parade reste sur la Tour');
  assert.equal(duel.arriveeEnAttente, null, 'l’attente est levée');

  // 2. Avec un allié, la même pose prête la parade : la Tour reste nue.
  const duelAllie = duelVide();
  duelAllie.tour = 'joueur';
  manaPlein(duelAllie, 'joueur');
  donner(duelAllie, 'joueur', 'chien-du-guet');
  donner(duelAllie, 'joueur', 'tour-de-sable');
  const chien = rpgJouerCreature(duelAllie, 'joueur', 'chien-du-guet').entite;
  duelAllie.joueur.invocationNormaleJouee = false;
  const pret = rpgJouerCreature(duelAllie, 'joueur', 'tour-de-sable', null, { cibleDifferee: true });
  assert.equal(pret.arriveeEnAttente, true);
  assert.equal(rpgResoudreArriveeCiblee(duelAllie, 'joueur', chien.id).ok, true);
  assert.equal(chien.bouclier, 1, 'l’allié désigné reçoit le bouclier');
  assert.equal(pret.entite.bouclier ?? 0, 0, 'la Tour ne le garde pas en plus');

  // 3. Une pose directe (sans désignation) retombe sur le porteur : la carte
  // reste jouable par l’IA et par les scripts, et son bouclier ne se perd pas.
  const duelDirect = duelVide();
  duelDirect.tour = 'joueur';
  manaPlein(duelDirect, 'joueur');
  donner(duelDirect, 'joueur', 'tour-de-sable');
  const direct = rpgJouerCreature(duelDirect, 'joueur', 'tour-de-sable');
  assert.equal(direct.ok, true);
  assert.equal(direct.entite.bouclier, 1, 'sans cible désignée, la Tour se couvre lui-même');
});

test('attaques et capacités traversent la parade sans la faire tomber', () => {
  const { duel, protegee } = scene();
  const coup = rpgBlesserCreature(duel, 'sorcier', protegee.id, 1, 'braise', null, 'capacite');
  assert.equal(coup.recus, 1);
  assert.equal(coup.absorbes, 0);
  assert.equal(protegee.pv, 3, 'le coup entame les PV');
  assert.equal(protegee.bouclier, 1, 'la parade tient toujours');
  assert.equal(protegee.bouclierEpuise, false);
});

/* ── Salem : la parade anti-sort sur un corps Rapide qui contre-attaque ───── */

test('les cinq anciennes protections permanentes sont des boucliers imprimés', async () => {
  const { pastillesPourCarte, effetsEpuisesPourEntite } = await import('../src/games/effetIcons.js');
  for (const id of ['valkyrie-des-glaces', 'jormungandr', 'serpent-du-monde', 'faucon-du-zenith', 'l-oublie']) {
    const carte = cardById(id);
    assert.ok(carte, id);
    assert.equal(carte.bouclierInitial, true, id);
    assert.notEqual(carte.protectionSorts, true, id);
    assert.ok(pastillesPourCarte(carte).some(p => p.cle === 'bouclier'), id);
    assert.ok(effetsEpuisesPourEntite(carte, { bouclier: 0, bouclierEpuise: true }).includes('bouclier'));
    const duel = duelVide(); const entite = poser(duel, 'joueur', id);
    assert.equal(entite.bouclier, 1, id);
  }
});

test('un effet ciblé de malus ou d’exil est arrêté intégralement', () => {
  for (const id of ['vipere-de-verre', 'pere-des-corbeaux']) {
    const duel = duelVide();
    const cible = poser(duel, 'sorcier', 'chien-du-guet');
    cible.bouclier = 1;
    const avant = [cible.atk, cible.pv, cible.empecheAttaqueToursRestants];
    poser(duel, 'joueur', id, cible.id);
    assert.ok(duel.sorcier.creatures.includes(cible), id);
    assert.deepEqual([cible.atk, cible.pv, cible.empecheAttaqueToursRestants], avant, id);
    assert.equal(cible.bouclier, 0, id);
  }
});

test('une malédiction ignore la parade sans la consommer, sans cumul à chaque recalcul', () => {
  const duel = duelVide();
  const cible = poser(duel, 'sorcier', 'faucon-du-zenith');
  assert.equal(cible.bouclier, 1);
  const avant = cible.atk;
  poser(duel, 'joueur', 'la-barbe-noire');
  assert.equal(cible.bouclier, 1); assert.equal(cible.atk, Math.max(0, avant - 2));
  poser(duel, 'sorcier', 'chien-du-guet');
  assert.equal(cible.atk, Math.max(0, avant - 2), 'le malus reste actif sans se cumuler');
  poser(duel, 'joueur', 'la-barbe-noire');
  assert.equal(cible.atk, Math.max(0, avant - 4), 'les deux sources continues se cumulent');
});

test('une capacité de mort ciblée est bloquée après le choix différé', () => {
  const duel = duelVide();
  const cible = poser(duel, 'sorcier', 'dune-marchante'); cible.bouclier = 1;
  const ghul = poser(duel, 'joueur', 'ghul-des-cendres');
  rpgBlesserCreature(duel, 'joueur', ghul.id, 5);
  assert.ok(duel.destructionsEnAttente?.length);
  assert.equal(rpgResoudreDestructionCiblee(duel, 'joueur', cible.id).ok, true);
  assert.equal(cible.pv, 4); assert.equal(cible.bouclier, 0);
});

test('les attaques ordinaires restent sans effet sur la parade', () => {
  const duel = duelVide();
  const cible = poser(duel, 'sorcier', 'dune-marchante'); cible.bouclier = 1;
  const attaquant = poser(duel, 'joueur', 'chien-du-guet'); attaquant.ready = true;
  assert.equal(rpgAttaquerCreature(duel, 'joueur', attaquant.id, cible.id).ok, true);
  assert.equal(cible.pv, 2); assert.equal(cible.bouclier, 1);
});

test('la Résonance adverse est un effet continu bloqué une fois, mais pas la Résonance alliée', () => {
  const duel = duelVide();
  duel.tour = 'sorcier';
  const cible = poser(duel, 'sorcier', 'veilleur-du-dernier-crepuscule'); cible.bouclier = 1;
  const attaque = cible.atk;
  duel.tour = 'joueur';
  poser(duel, 'joueur', 'general-du-croissant-noir');
  assert.equal(cible.bouclier, 0); assert.equal(cible.atk, attaque);
  poser(duel, 'sorcier', 'chien-du-guet');
  assert.equal(cible.atk, attaque, 'les recalculs ne réappliquent pas la source bloquée');
  cible.bouclier = 1; duel.tour = 'sorcier';
  poser(duel, 'sorcier', 'general-du-croissant-noir');
  assert.equal(cible.atk, attaque + 1); assert.equal(cible.bouclier, 1);
});

test('une destruction de zone n’use que les boucliers réellement atteints', () => {
  const duel = duelVide();
  const petit = poser(duel, 'sorcier', 'chien-du-guet'); petit.bouclier = 1;
  const cher = poser(duel, 'sorcier', 'dune-marchante'); cher.bouclier = 1;
  poser(duel, 'joueur', 'l-oublie');
  assert.ok(duel.sorcier.creatures.includes(petit));
  assert.equal(petit.bouclier, 0);
  assert.equal(cher.bouclier, 1, 'le coût supérieur au seuil n’est pas visé');
});
