import test from 'node:test';
import assert from 'node:assert/strict';
import { rpgNouveauDuelRiche as rpgNouveauDuel, rpgMobaNouveauDuelRiche as rpgMobaNouveauDuel } from './helpers/rpg-duel-or.js';
import { rpgAttaquerCreature, rpgAttaquerSorcier } from '../src/games/rpgDuel.js';
import { rpgCiblesIndividuellesClassique, rpgDeclarerAttaqueIndividuelleClassique, rpgResoudreAttaqueIndividuelleClassique, rpgChoisirAttaqueIndividuelleClassiqueIA } from '../src/games/rpgCombatIndividuelClassique.js';
import { rpgPvpAppliquer } from '../src/games/rpgPvp.js';

import { rpgMobaCiblesIndividuelles } from '../src/games/rpgMobaAttaqueIndividuelle.js';
import { preparerEtapeTutoriel, tutorielParId } from '../src/games/rpgTutorial.js';
import { rpgJouerCreaturePrete as rpgJouerCreature, rpgMobaJouerCreaturePrete as rpgMobaJouerCreature } from './helpers/rpg-scene.js';

const adv = (c) => c === 'joueur' ? 'sorcier' : 'joueur';
function partie(side = 'joueur', pvp = false, lignes = true) {
  const deck = Array(30).fill('chien-du-guet');
  const d = rpgNouveauDuel({ joueurDeck: deck, sorcierDeck: deck, modeMana: 'essai', lignes, pvp, rng: () => .99 });
  Object.assign(d, { numeroTour: 10, premierTour: false, manaEssaiDemarre: true, tour: side, phase: 'principale', mulliganFait: { joueur: true, sorcier: true } });
  for (const c of ['joueur', 'sorcier']) { d[c].main = []; d[c].manaChoixEnAttente = null; }
  return d;
}
function poser(d, side, slot, card = 'chien-du-guet') {
  d[side].main = [card]; d[side].invocationNormaleJouee = false;
  const tour = d.tour; d.tour = side;
  const r = rpgJouerCreature(d, side, card, null, { emplacement: slot });
  d.tour = tour;
  assert.ok(r.ok, JSON.stringify(r));
  assert.equal(r.entite.emplacement, slot);
  return r.entite;
}
const choix = (d, side, a) => rpgCiblesIndividuellesClassique(d, side, a.id);
const declare = (d, side, a, cible, pvp) => pvp
  ? rpgPvpAppliquer(d, side, { type: 'attaquer', declarer: true, attaquants: [a.id], cibleId: cible })
  : rpgDeclarerAttaqueIndividuelleClassique(d, side, a.id, cible);
const resout = (d, side, pvp) => pvp ? rpgPvpAppliquer(d, adv(side), { type: 'bloquer', blocages: {} }) : rpgResoudreAttaqueIndividuelleClassique(d, side);

for (const side of ['joueur', 'sorcier']) for (const pvp of [false, true]) {
  test(`${side} ${pvp ? 'PvP' : 'classique'} : même colonne, frappe directe et ciblée ailleurs`, () => {
    const d = partie(side, pvp), a = poser(d, side, 1), c = poser(d, adv(side), 3);
    assert.deepEqual(choix(d, side, a), { cibles: [], directe: true });
    const snapshot = JSON.stringify(d);
    assert.equal(declare(d, side, a, c.id, pvp).ok, false);
    assert.equal(JSON.stringify(d), snapshot);
    const courant = d[side].creatures.find(e => e.id === a.id);
    courant.coupRapide = true;
    assert.deepEqual(choix(d, side, courant), { cibles: [c.id], directe: true });
    assert.ok(declare(d, side, courant, c.id, pvp).ok);
    assert.ok(resout(d, side, pvp).ok);
  });
  test(`${side} ${pvp ? 'PvP' : 'classique'} : présence dans la colonne et réponse qui change le terrain`, () => {
    const d = partie(side, pvp), a = poser(d, side, 0), c = poser(d, adv(side), 0);
    assert.deepEqual(choix(d, side, a), { cibles: [c.id], directe: false });
    assert.equal(declare(d, side, a, null, pvp).ok, false);
    const attaquant = d[side].creatures.find(e => e.id === a.id);
    const cible = d[adv(side)].creatures.find(e => e.id === c.id);
    assert.ok(declare(d, side, attaquant, cible.id, pvp).ok);
    cible.emplacement = 2; const pv = cible.pv;
    const result = resout(d, side, pvp);
    assert.ok(result.ok);
    if (!pvp) assert.equal(result.annule, true);
    assert.equal(d[adv(side)].creatures.find(e => e.id === c.id).pv, pv);
  });
  test(`${side} ${pvp ? 'PvP' : 'classique'} : arrivée dans la colonne annule la frappe directe`, () => {
    const d = partie(side, pvp), a = poser(d, side, 0), c = poser(d, adv(side), 1);
    assert.ok(declare(d, side, a, null, pvp).ok);
    c.emplacement = 0;
    const pv = d[adv(side)].pv;
    const result = resout(d, side, pvp);
    assert.ok(result.ok);
    if (!pvp) assert.equal(result.annule, true);
    assert.equal(d[adv(side)].pv, pv);
  });
}

test('front et fond se partagent une colonne, pas les colonnes voisines', () => {
  const d = partie(), a = poser(d, 'joueur', 0), front = poser(d, 'sorcier', 1), fond = poser(d, 'sorcier', 4, 'tislit-des-aures');
  assert.deepEqual(choix(d, 'joueur', a).cibles, [front.id, fond.id], 'le front voisin est une diagonale et ne masque pas le fond de la colonne');
  front.emplacement = 0;
  assert.deepEqual(choix(d, 'joueur', a).cibles, [front.id]);
  front.infiltration = true;
  assert.deepEqual(choix(d, 'joueur', a).cibles, [fond.id]);
  a.coupRapide = true;
  assert.ok(choix(d, 'joueur', a).cibles.includes(fond.id));
});

test('créature invisible ou volante inaccessible : passage direct, même Défenseur ou Clairvoyance', () => {
  for (const type of ['infiltration', 'envol']) {
    const d = partie(), a = poser(d, 'joueur', 0), c = poser(d, 'sorcier', 0);
    c[type] = true; c.defenseurAccorde = true; c.clairvoyance = true;
    assert.deepEqual(choix(d, 'joueur', a), { cibles: [], directe: true });
    assert.ok(declare(d, 'joueur', a, null, false).ok);
    assert.ok(resout(d, 'joueur', false).ok);
  }
});

test('les colonnes suivent les déplacements, y compris en territoire adverse', () => {
  const d = partie(), a = poser(d, 'joueur', 0), c = poser(d, 'sorcier', 0);
  a.emplacement = 2; a.campPose = 'sorcier'; a.avancee = true;
  assert.deepEqual(choix(d, 'joueur', a), { cibles: [], directe: true });
  c.emplacement = 6; c.avancee = true;
  assert.deepEqual(choix(d, 'joueur', a).cibles, [c.id]);
});

test('les raccourcis et l’IA respectent les colonnes', () => {
  const d = partie('sorcier'), a = poser(d, 'sorcier', 0), c = poser(d, 'joueur', 2);
  assert.equal(rpgAttaquerCreature(d, 'sorcier', a.id, c.id).raison, 'cible');
  d.joueur.pv = 1;
  assert.equal(rpgChoisirAttaqueIndividuelleClassiqueIA(d)?.cibleId, null);
  assert.ok(rpgAttaquerSorcier(d, 'sorcier', a.id).ok);
});

test('le tutoriel place le Chien dans la colonne de Tislit même si celle-ci a été posée ailleurs', () => {
  const d = partie(), tislit = poser(d, 'joueur', 7, 'tislit-des-aures');
  const etape = tutorielParId('fondations-du-sablier').steps.find(e => e.id === 'attaque');
  const [chien] = preparerEtapeTutoriel(d, etape);
  assert.ok(chien); assert.equal(chien.emplacement % 4, tislit.emplacement % 4);
  assert.ok(choix(d, 'joueur', tislit).cibles.includes(chien.id));
});

test('Conquête garde ses règles de voie, sans nouvelle restriction par emplacement', () => {
  const deck = Array(30).fill('chien-du-guet');
  const d = rpgMobaNouveauDuel({ joueurDeck: deck, sorcierDeck: deck, rng: () => .99 });
  Object.assign(d, { numeroTour: 10, premierTour: false, manaEssaiDemarre: true, phase: 'principale', mulliganFait: { joueur: true, sorcier: true } });
  for (const c of ['joueur', 'sorcier']) { d.tour = c; d[c].main = ['chien-du-guet']; d[c].manaChoixEnAttente = null; }
  d.tour = 'joueur'; const a = rpgMobaJouerCreature(d, 'joueur', 'chien-du-guet', 'left', 0).entite;
  d.tour = 'sorcier'; const c = rpgMobaJouerCreature(d, 'sorcier', 'chien-du-guet', 'left', 1).entite;
  assert.ok(a && c); assert.ok(rpgMobaCiblesIndividuelles(d, 'joueur', a.id, 'left').cibles.includes(c.id));
});

test('un front inaccessible ne couvre pas une cible accessible au fond', () => {
  const d = partie(), a = poser(d, 'joueur', 0), front = poser(d, 'sorcier', 0), fond = poser(d, 'sorcier', 4, 'tislit-des-aures');
  front.envol = true;
  assert.deepEqual(choix(d, 'joueur', a), { cibles: [fond.id], directe: false });
  a.distance = true;
  assert.deepEqual(choix(d, 'joueur', a), { cibles: [front.id], directe: false });
});

test('le plateau historique à une ligne utilise également les emplacements', () => {
  const d = partie('joueur', false, false), a = poser(d, 'joueur', 0), c = poser(d, 'sorcier', 1);
  assert.deepEqual(choix(d, 'joueur', a), { cibles: [c.id], directe: true });
  a.coupRapide = true;
  assert.ok(choix(d, 'joueur', a).cibles.includes(c.id));
});

test('la scène de défense du tutoriel s’aligne sur le Chien du guet', () => {
  const d = partie('sorcier');
  d.joueur.or = d.sorcier.or = 12; // comme dans la leçon
  const chien = poser(d, 'joueur', 3);
  const etape = tutorielParId('fondations-du-sablier').steps.find(e => e.id === 'blocage-adverse');
  const [ennemi] = preparerEtapeTutoriel(d, etape);
  assert.ok(ennemi); assert.equal(ennemi.emplacement % 4, chien.emplacement % 4);
  assert.ok(choix(d, 'sorcier', ennemi).cibles.includes(chien.id));
});
