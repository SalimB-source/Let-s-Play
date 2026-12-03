import test from 'node:test';
import assert from 'node:assert/strict';
import { cardById, cardColors } from '../src/games/rpgCards.js';
import * as e from '../src/games/rpgDuel.js';
import * as m from '../src/games/rpgMobaLocal.js';
import * as solo from '../src/games/rpgCombatIndividuelClassique.js';
const GEANT = 'geant-au-tyrannosaure', LANCE = 'la-lance-d-ares';
function partie(moba, side = 'joueur') {
  const d = (moba ? m.rpgMobaNouveauDuel : e.rpgNouveauDuel)({ joueurDeck: [], sorcierDeck: [], pvp: true, joueurCouleurs: ['sable', 'braise'], sorcierCouleurs: ['sable', 'braise'], rng: () => .99 });
  Object.assign(d, { numeroTour: 10, premierTour: false, mulliganFait: { joueur: true, sorcier: true }, manaEssaiDemarre: true });
  for (const camp of ['joueur', 'sorcier']) { d[camp].or = 100; d[camp].manaChoixEnAttente = false; }
  e.rpgReglerHasard(d, () => .99);
  const adv = side === 'joueur' ? 'sorcier' : 'joueur';
  function poser(cote, id) {
    d.tour = cote; d.phase = 'principale'; d[cote].main = [id]; d[cote].invocationNormaleJouee = false;
    const r = moba ? m.rpgMobaJouerCreature(d, cote, id, 'left', 0) : e.rpgJouerCreature(d, cote, id);
    assert.ok(r.ok, JSON.stringify(r)); return r.entite;
  }
  function equiper(cible, arme) {
    d.tour = side; d.phase = 'principale'; d[side].main = [arme];
    if (moba) d.moba.armesJouees[side] = false;
    return moba ? m.rpgMobaJouerArme(d, side, arme, cible.id) : e.rpgJouerArme(d, side, arme, cible.id);
  }
  return { d, side, adv, poser, equiper };
}
test('catalogue : deux hybrides Sable/Braise, géant 4/8 coût 8 et lance +4/+0 coût 5', () => {
  const g = cardById(GEANT), l = cardById(LANCE);
  assert.deepEqual([g.cost, g.atk, g.def], [8, 4, 8]);
  assert.deepEqual(g.arrivee, { type: 'equiper-arme', cible: 'soi', armeId: LANCE });
  assert.equal(l.cost, 5); assert.deepEqual(l.bonus, { atk: 4, def: 0 });
  assert.deepEqual(l.donne, { overkill: true, volDeVie: true });
  for (const c of [g, l]) assert.deepEqual(cardColors(c), ['sable', 'braise']);
});
for (const moba of [false, true]) for (const side of ['joueur', 'sorcier']) {
  const mode = `${moba ? 'Conquête' : 'Duel/PvP'} ${side}`;
  test(`${mode} : arrivée équipée gratuite sans carte de lance en main ou dans le deck`, () => {
    const p = partie(moba, side); p.d[side].or = 8;
    const g = p.poser(side, GEANT);
    assert.deepEqual([g.atk, g.pv, g.pvMax], [8, 8, 8]);
    assert.equal(g.arme?.carteId, LANCE); assert.equal(g.overkill, true); assert.equal(g.volDeVie, true);
    assert.equal(p.d[side].or, 0); assert.deepEqual(p.d[side].main, []); assert.deepEqual(p.d[side].deck, []);
    if (moba) assert.ok(m.rpgMobaPlacementCoherent(p.d));
  });
  test(`${mode} : la lance se paie séparément et ses bonus disparaissent au remplacement`, () => {
    const p = partie(moba, side), c = p.poser(side, 'chien-du-guet');
    const attaque = c.atk, vie = c.pv; p.d[side].or = 5;
    assert.ok(p.equiper(c, LANCE).ok);
    assert.equal(p.d[side].or, 0); assert.equal(c.atk, attaque + 4); assert.equal(c.pv, vie);
    assert.equal(c.overkill, true); assert.equal(c.volDeVie, true);
    p.d[side].or = 100;
    assert.ok(p.equiper(c, 'lunette-du-guetteur').ok);
    assert.equal(c.atk, attaque); assert.equal(c.overkill, false); assert.equal(c.volDeVie, false);
    assert.equal(p.d[side].cimetiere.filter(id => id === LANCE).length, 1);
  });
  test(`${mode} : la lance créée rejoint le cimetière avec son porteur`, () => {
    const p = partie(moba, side), g = p.poser(side, GEANT); g.esquive = false;
    e.rpgBlesserCreature(p.d, side, g.id, 99, null, null, 'sort', null, null, p.adv);
    assert.equal(p.d[side].cimetiere.filter(id => id === LANCE).length, 1);
    assert.ok(p.d[side].cimetiere.includes(GEANT));
  });
  test(`${mode} : Overkill et Vol de vie fonctionnent en combat réel`, () => {
    const p = partie(moba, side), g = p.poser(side, GEANT), cible = p.poser(p.adv, 'chien-du-guet');
    Object.assign(g, { ready: true, malInvocation: false, interditePremierTour: false, esquive: false });
    Object.assign(cible, { atk: 0, pv: 1, def: 1, esquive: false, bouclier: 0 });
    p.d.tour = side; p.d.phase = 'principale'; p.d[side].pv = 5;
    if (moba) p.d.moba.lanes.find(l => l.id === 'left').hp[side] = 5;
    const declarer = moba ? m.rpgMobaDeclarerAttaqueIndividuelle : solo.rpgDeclarerAttaqueIndividuelleClassique;
    const resoudre = moba ? m.rpgMobaResoudreAttaqueIndividuelle : solo.rpgResoudreAttaqueIndividuelleClassique;
    assert.ok(declarer(p.d, side, g.id, cible.id, 'left').ok);
    const r = resoudre(p.d, side); assert.ok(r.ok, JSON.stringify(r));
    assert.ok(!p.d[p.adv].creatures.includes(cible));
    assert.ok(r.resume.frappeSorcier > 0, 'excédent transmis au sorcier ou à la voie');
    assert.ok((moba ? p.d.moba.lanes.find(l => l.id === 'left').hp[side] : p.d[side].pv) > 5, 'soin du contrôleur');
  });
}
