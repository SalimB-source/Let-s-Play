import test from 'node:test';
import assert from 'node:assert/strict';
import { rpgNouveauDuel, rpgJouerCreature, rpgReglerHasard, rpgBlesserCreature } from '../src/games/rpgDuel.js';
import { rpgDeclarerAttaqueIndividuelleClassique, rpgResoudreAttaqueIndividuelleClassique } from '../src/games/rpgCombatIndividuelClassique.js';
import { rpgMobaNouveauDuel, rpgMobaJouerCreature, rpgMobaDeclarerAttaqueIndividuelle, rpgMobaResoudreAttaqueIndividuelle } from '../src/games/rpgMobaLocal.js';
import { rpgPvpVue } from '../src/games/rpgPvp.js';
const autre = cote => cote === 'joueur' ? 'sorcier' : 'joueur';
function partie(moba) {
 const deck = Array(30).fill('chien-du-guet');
 const d = (moba ? rpgMobaNouveauDuel : rpgNouveauDuel)({ joueurDeck: deck, sorcierDeck: deck, pvp: true, modeMana: 'essai', rng: () => .99 });
 Object.assign(d, { numeroTour: 10, premierTour: false, manaEssaiDemarre: true, phase: 'principale', mulliganFait: { joueur: true, sorcier: true } });
 for (const s of ['joueur','sorcier']) Object.assign(d[s], { or: 100, main: [], manaChoixEnAttente: false });
 rpgReglerHasard(d, () => .99);
 return d;
}
function poser(d, cote) {
 d.tour = cote; d[cote].main = ['chien-du-guet'];
 const r = d.moba ? rpgMobaJouerCreature(d, cote, 'chien-du-guet', 'left', 0) : rpgJouerCreature(d, cote, 'chien-du-guet', null, { emplacement: 0 });
 assert.ok(r.ok, JSON.stringify(r));
 Object.assign(r.entite, { ready: true, malInvocation: false, tourPose: 0, esquive: false, esquiveChance: 0 });
 return r.entite;
}
function frapper(d, cote, source, cible = null) {
 d.tour = cote;
 const annonce = (d.moba ? rpgMobaDeclarerAttaqueIndividuelle : rpgDeclarerAttaqueIndividuelleClassique)(d, cote, source.id, cible?.id ?? null);
 assert.ok(annonce.ok, JSON.stringify(annonce));
 const r = (d.moba ? rpgMobaResoudreAttaqueIndividuelle : rpgResoudreAttaqueIndividuelleClassique)(d, cote);
 assert.ok(r.ok, JSON.stringify(r));
}
const slashes = d => (d.combatAnimations ?? []).filter(e => e.type === 'slash-creature');
for (const moba of [false, true]) for (const cote of ['joueur', 'sorcier']) {
 const titre = `${moba ? 'Conquête' : 'Duel'} ${cote}`;
 for (const mortelle of [false, true]) test(`${titre} : slash diagonal sur chaque coup ${mortelle ? 'mortel simultané' : 'reçu'}`, () => {
  const d = partie(moba), a = poser(d, cote), b = poser(d, autre(cote));
  for (const e of [a,b]) Object.assign(e, { atk: mortelle ? 20 : 1, pv: 10, def: 10, pvMax: 10 });
  frapper(d, cote, a, b);
  const signaux = slashes(d);
  assert.equal(signaux.length, 2);
  for (const [cible, source, side] of [[a,b,cote], [b,a,autre(cote)]]) {
   const event = signaux.find(e => e.entiteId === cible.id);
   assert.ok(event); assert.equal(event.sourceId, source.id);
   assert.equal(event.cote, side); assert.equal(event.emplacement, 0);
  }
  assert.deepEqual(slashes(JSON.parse(JSON.stringify(d))), signaux);
  assert.equal(slashes(rpgPvpVue(d, 'sorcier')).find(e => e.entiteId === b.id).cote, cote);
 });
 test(`${titre} : aucun slash sur une frappe directe contre le sorcier ou la voie`, () => {
  const d = partie(moba), a = poser(d, cote);
  frapper(d, cote, a);
  assert.equal(slashes(d).length, 0);
 });
 test(`${titre} : pas de slash sur un sort, même avec une source créature`, () => {
  const d = partie(moba), a = poser(d, cote), b = poser(d, autre(cote));
  rpgBlesserCreature(d, autre(cote), b.id, 1, null, null, 'magie', a.carteId, { cote, id: a.id }, cote);
  assert.equal(slashes(d).length, 0);
 });
 for (const prevention of ['esquive', 'lumière', 'brouillard']) test(`${titre} : ${prevention} empêche le slash sur la victime non frappée`, () => {
  const d = partie(moba), a = poser(d, cote), b = poser(d, autre(cote));
  a.atk = 1; b.atk = 0;
  if (prevention === 'esquive') { b.esquiveChance = 1; rpgReglerHasard(d, () => 0); }
  if (prevention === 'lumière') b.bouclierLumiere = true;
  if (prevention === 'brouillard') d.brouillardCombat = true;
  frapper(d, cote, a, b);
  assert.equal(slashes(d).some(e => e.entiteId === b.id), false);
 });
 test(`${titre} : le X du critique marque la victime, jamais son auteur`, () => {
  const d = partie(moba), a = poser(d, cote), b = poser(d, autre(cote));
  for (const e of [a,b]) Object.assign(e, { atk: 1, pv: 10, def: 10, pvMax: 10 });
  a.coupCritique = { chance: 1, fois: 2 };
  frapper(d, cote, a, b);
  assert.deepEqual(slashes(d).map(e => [e.entiteId, Boolean(e.critique)]).sort(), [[a.id, false], [b.id, true]].sort());
  assert.equal(slashes(rpgPvpVue(d, 'sorcier')).find(e => e.entiteId === b.id).critique, true);
  a.coupCritique = null; Object.assign(a, { ready: true, attaquee: false }); Object.assign(d, { attaqueJouee: null, phase: 'principale' });
  const avant = d.combatAnimationSeq;
  frapper(d, cote, a, b);
  const suite = slashes(d).filter(e => e.id > avant);
  assert.equal(suite.length, 2); assert.ok(suite.every(e => !e.critique), 'un ancien critique ne marque pas le coup suivant');
 });
}
