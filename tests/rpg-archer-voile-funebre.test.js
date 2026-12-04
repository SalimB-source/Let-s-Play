import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { cardById, cardColors, RPG_DUEL_CARDS } from '../src/games/rpgCards.js';
import * as e from '../src/games/rpgDuel.js';
import * as solo from '../src/games/rpgCombatIndividuelClassique.js';
import * as m from '../src/games/rpgMobaLocal.js';
import { rpgMobaCiblesIndividuelles } from '../src/games/rpgMobaAttaqueIndividuelle.js';
import { peutViserEnCombat } from '../src/games/rpgClairvoyance.js';
const ID = 'archer-du-voile-funebre';
function partie(moba, side) {
  const d = (moba ? m.rpgMobaNouveauDuel : e.rpgNouveauDuel)({ joueurDeck: [], sorcierDeck: [], pvp: true, joueurCouleurs: ['tenebres'], sorcierCouleurs: ['tenebres'], rng: () => .99 });
  Object.assign(d, { numeroTour: 10, premierTour: false, manaEssaiDemarre: true, mulliganFait: { joueur: true, sorcier: true } });
  e.rpgReglerHasard(d, () => .99);
  for (const cote of ['joueur', 'sorcier']) { d[cote].or = 20; d[cote].manaChoixEnAttente = false; }
  const adv = side === 'joueur' ? 'sorcier' : 'joueur';
  function jouer(cote, id) {
    d.tour = cote; d.phase = 'principale'; d[cote].main = [id];
    return moba ? m.rpgMobaJouerCreature(d, cote, id, 'left', 0) : e.rpgJouerCreature(d, cote, id);
  }
  return { d, adv, jouer };
}
test('catalogue : Ténèbres 4/1 pour 4, À distance et Infiltration, sans autre capacité', () => {
  const c = cardById(ID);
  assert.deepEqual([c.kind, c.cost, c.atk, c.def], ['creature', 4, 4, 1]);
  assert.deepEqual(cardColors(c), ['tenebres']);
  assert.equal(c.distance, true); assert.equal(c.infiltration, true);
  for (const cle of ['rapidite', 'defenseur', 'arrivee', 'destruction', 'activation']) assert.equal(c[cle], undefined);
  assert.ok(RPG_DUEL_CARDS.some(c => c.id === ID));
  assert.ok(m.MOBA_CARTES_AUTORISEES.includes(ID));
  assert.ok(existsSync(`public/cards/${ID}.jpg`));
});
for (const moba of [false, true]) for (const side of ['joueur', 'sorcier']) {
  const mode = `${moba ? 'Conquête' : 'Duel/PvP'} ${side}`;
  test(`${mode} : paiement 4 et mal d’invocation conservé`, () => {
    const { d, jouer } = partie(moba, side); d[side].or = 4;
    const r = jouer(side, ID); assert.ok(r.ok, JSON.stringify(r));
    assert.equal(d[side].or, 0);
    assert.deepEqual([r.entite.atk, r.entite.pv, r.entite.pvMax], [4, 1, 1]);
    assert.equal(r.entite.distance, true); assert.equal(r.entite.infiltration, true);
    assert.equal(e.rpgPeutAttaquer(r.entite), false, 'pas de Rapidité');
  });
  test(`${mode} : trois ors ne suffisent pas`, () => {
    const { d, jouer } = partie(moba, side); d[side].or = 3;
    assert.equal(jouer(side, ID).ok, false);
    assert.equal(d[side].or, 3); assert.equal(d[side].creatures.length, 0); assert.deepEqual(d[side].main, [ID]);
  });
  test(`${mode} : invisible avant l’attaque, tire à 4 sans riposte et perd Infiltration`, () => {
    const { d, adv, jouer } = partie(moba, side);
    const archer = jouer(side, ID).entite;
    const cible = jouer(adv, 'chien-du-guet').entite;
    Object.assign(archer, { ready: true, malInvocation: false, interditePremierTour: false, esquive: false });
    Object.assign(cible, { ready: true, malInvocation: false, interditePremierTour: false, esquive: false, atk: 9, def: 10, pv: 10, pvMax: 10, bouclier: 0 });
    const cibles = moba ? rpgMobaCiblesIndividuelles : solo.rpgCiblesIndividuellesClassique;
    assert.equal(peutViserEnCombat(cible, archer), false, 'Infiltration masque encore l’archer');
    assert.ok(!cibles(d, adv, cible.id, 'left').cibles.includes(archer.id));
    d.tour = side; d.phase = 'principale';
    const declarer = moba ? m.rpgMobaDeclarerAttaqueIndividuelle : solo.rpgDeclarerAttaqueIndividuelleClassique;
    const resoudre = moba ? m.rpgMobaResoudreAttaqueIndividuelle : solo.rpgResoudreAttaqueIndividuelleClassique;
    assert.ok(declarer(d, side, archer.id, cible.id, 'left').ok);
    assert.equal(archer.infiltration, false);
    assert.ok(resoudre(d, side).ok);
    assert.equal(cible.pv, 6); assert.equal(archer.pv, 1, 'pas de riposte de mêlée sur ce tir');
    assert.equal(peutViserEnCombat(cible, archer), true, 'l’archer a perdu son invisibilité');
    assert.ok(!cibles(d, adv, cible.id, 'left').cibles.includes(archer.id), 'le Chien du guet reste Défenseur : pas d’attaque contre À distance');
    if (moba) assert.ok(m.rpgMobaPlacementCoherent(d));
  });
}
