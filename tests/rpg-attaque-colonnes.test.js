import test from 'node:test';
import assert from 'node:assert/strict';
import { rpgNouveauDuelRiche as rpgNouveauDuel, rpgMobaNouveauDuelRiche as rpgMobaNouveauDuel } from './helpers/rpg-duel-or.js';
import { rpgCiblesIndividuellesClassique, rpgDeclarerAttaqueIndividuelleClassique, rpgResoudreAttaqueIndividuelleClassique } from '../src/games/rpgCombatIndividuelClassique.js';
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

test('créature invisible ou volante inaccessible : passage direct, même Défenseur ou Clairvoyance', () => {
  for (const type of ['infiltration', 'envol']) {
    const d = partie(), a = poser(d, 'joueur', 0), c = poser(d, 'sorcier', 0);
    c[type] = true; c.defenseurAccorde = true; c.clairvoyance = true;
    assert.deepEqual(choix(d, 'joueur', a), { cibles: [], directe: true });
    assert.ok(declare(d, 'joueur', a, null, false).ok);
    assert.ok(resout(d, 'joueur', false).ok);
  }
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
