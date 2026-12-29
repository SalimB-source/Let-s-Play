import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { cardById, RPG_DUEL_CARDS } from '../src/games/rpgCards.js';
import { RPG_TENEBRES_CREATURES } from '../src/games/rpgTenebres.js';
import { effetsDetailles } from '../src/games/effetIcons.js';
import { rpgNouveauDuel, rpgJouerCreature, rpgReglerHasard, rpgNombreTributs, rpgPeutBloquerAttaquant } from '../src/games/rpgDuel.js';
import { rpgDeclarerAttaqueIndividuelleClassique, rpgResoudreAttaqueIndividuelleClassique } from '../src/games/rpgCombatIndividuelClassique.js';
import { rpgPvpAppliquer } from '../src/games/rpgPvp.js';
import { rpgMobaNouveauDuel, rpgMobaJouerCreature, rpgMobaDeclarerAttaqueIndividuelle, rpgMobaResoudreAttaqueIndividuelle, MOBA_CARTES_AUTORISEES } from '../src/games/rpgMobaLocal.js';

const ID = 'ba-du-dernier-souffle';
const autre = side => side === 'joueur' ? 'sorcier' : 'joueur';
function partie(mode, side = 'joueur') {
  const deck = Array(30).fill('garde-du-voile');
  const d = (mode === 'moba' ? rpgMobaNouveauDuel : rpgNouveauDuel)({ joueurDeck: deck, sorcierDeck: deck, joueurCouleurs: ['tenebres'], sorcierCouleurs: ['tenebres'], rng: () => .99, pvp: true, lignes: false });
  Object.assign(d, { tour: side, numeroTour: 10, premierTour: false, phase: 'principale', manaEssaiDemarre: true, mulliganFait: { joueur: true, sorcier: true } });
  for (const camp of ['joueur', 'sorcier']) Object.assign(d[camp], { main: [], or: 100, manaChoixEnAttente: false });
  rpgReglerHasard(d, () => .99);
  return d;
}
function poser(d, mode, side, id) {
  d[side].main = [id]; d.tour = side;
  const res = mode === 'moba' ? rpgMobaJouerCreature(d, side, id, 'left', 0) : mode === 'pvp' ? rpgPvpAppliquer(d, side, { type: 'jouer-carte', carteId: id }) : rpgJouerCreature(d, side, id);
  assert.ok(res.ok, JSON.stringify(res));
  return d[side].creatures.find(e => e.carteId === id);
}
function declarer(d, mode, side, e, cibleId = null) {
  d.tour = side;
  return mode === 'moba' ? rpgMobaDeclarerAttaqueIndividuelle(d, side, e.id, cibleId, 'left') : mode === 'pvp' ? rpgPvpAppliquer(d, side, { type: 'attaquer', declarer: true, attaquants: [e.id], ...(cibleId ? { cibleId } : {}) }) : rpgDeclarerAttaqueIndividuelleClassique(d, side, e.id, cibleId);
}
function resoudre(d, mode, side) {
  return mode === 'moba' ? rpgMobaResoudreAttaqueIndividuelle(d, side) : mode === 'pvp' ? rpgPvpAppliquer(d, autre(side), { type: 'bloquer', blocages: {} }) : rpgResoudreAttaqueIndividuelleClassique(d, side);
}

test('fiche et catalogue : Ténèbres 3/1, Envol, Infiltration et Tribut 3, avec illustration locale', () => {
  const c = cardById(ID);
  assert.ok(RPG_DUEL_CARDS.includes(c)); assert.ok(RPG_TENEBRES_CREATURES.some(c => c.id === ID));
  assert.equal(c.element, 'tenebres'); assert.equal(c.atk, 3); assert.equal(c.def, 1); assert.equal(c.cost, 4);
  assert.ok(c.envol); assert.ok(c.infiltration); assert.equal(c.tribut, 3);
  assert.ok(MOBA_CARTES_AUTORISEES.includes(ID));
  assert.ok(existsSync(new URL(`../public/cards/${ID}.jpg`, import.meta.url)));
  for (const cle of ['envol', 'infiltration', 'tribut']) assert.ok(effetsDetailles(c).pastilles.some(p => p.cle === cle && p.description), cle);
  assert.match(c.text, /il perd 3 PV et vous en gagnez 3/);
});

for (const mode of ['classique', 'pvp', 'moba']) test(`${mode} : une frappe sur créature n’accorde aucun Tribut et Infiltration empêche sa riposte`, () => {
  const d = partie(mode), e = poser(d, mode, 'joueur', ID);
  const cible = poser(d, mode, 'sorcier', 'chien-du-guet');
  Object.assign(cible, { atk: 6, pv: 5, def: 5, pvMax: 5, esquive: false });
  Object.assign(e, { malInvocation: false, ready: true });
  const avant = d.moba ? JSON.stringify(d.moba.lanes.map(l => l.hp)) : JSON.stringify([d.joueur.pv, d.sorcier.pv]);
  const dec = declarer(d, mode, 'joueur', e, cible.id); assert.ok(dec.ok, JSON.stringify(dec));
  const r = resoudre(d, mode, 'joueur'); assert.ok(r.ok, JSON.stringify(r));
  assert.equal(cible.pv, 2); assert.equal(e.pv, 1, 'pas de riposte malgré ses 6 ATQ');
  assert.equal(rpgNombreTributs(d), 0);
  assert.equal(d.moba ? JSON.stringify(d.moba.lanes.map(l => l.hp)) : JSON.stringify([d.joueur.pv, d.sorcier.pv]), avant);
});

test('Envol reste actif après la perte d’Infiltration : seuls les volants peuvent bloquer', () => {
  const d = partie('classique'), e = poser(d, 'classique', 'joueur', ID);
  const sol = { carteId: 'chien-du-guet', pv: 3 };
  const volant = { carteId: 'djinn-des-ailes-de-cendre', pv: 3, envol: true };
  assert.equal(rpgPeutBloquerAttaquant(volant, e), false, 'Infiltration ignore le blocage');
  e.infiltration = false;
  assert.equal(rpgPeutBloquerAttaquant(sol, e), false);
  assert.equal(rpgPeutBloquerAttaquant(volant, e), true);
});
