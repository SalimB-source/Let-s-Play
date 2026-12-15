import test from 'node:test';
import assert from 'node:assert/strict';
import { cardById } from '../src/games/rpgCards.js';
import * as e from '../src/games/rpgDuel.js';
import * as m from '../src/games/rpgMobaLocal.js';
import { mobaVoie } from '../src/games/rpgMoba.js';
import { rpgPvpAppliquer } from '../src/games/rpgPvp.js';
import { rpgCiblesIndividuellesClassique } from '../src/games/rpgCombatIndividuelClassique.js';
import { rpgMobaCiblesIndividuelles } from '../src/games/rpgMobaAttaqueIndividuelle.js';
import { rpgMobaCartePourApercu } from '../src/games/rpgMobaPresentation.js';

function partie(mode, cote) {
  const d = (mode === 'conquete' ? m.rpgMobaNouveauDuel : e.rpgNouveauDuel)({ joueurDeck: [], sorcierDeck: [], pvp: mode === 'pvp', joueurCouleurs: ['eau', 'neige'], sorcierCouleurs: ['eau', 'neige'], rng: () => .99 });
  Object.assign(d, { numeroTour: 10, premierTour: false, manaEssaiDemarre: true, phase: 'principale', tour: cote, mulliganFait: { joueur: true, sorcier: true } });
  for (const side of ['joueur', 'sorcier']) Object.assign(d[side], { or: 50, manaChoixEnAttente: false });
  return d;
}
function poser(d, mode, cote, id, slot = 0) {
  d.tour = cote; d.phase = 'principale'; d[cote].main = [id];
  const r = mode === 'conquete' ? m.rpgMobaJouerCreature(d, cote, id, 'left', slot) : mode === 'pvp'
    ? rpgPvpAppliquer(d, cote, { type: 'jouer-carte', carteId: id }) : e.rpgJouerCreature(d, cote, id);
  assert.ok(r.ok, JSON.stringify(r));
  return { ...r, entite: d[cote].creatures.find(c => c.carteId === id) };
}

for (const mode of ['duel', 'pvp', 'conquete']) for (const cote of ['joueur', 'sorcier']) {
  const adv = cote === 'joueur' ? 'sorcier' : 'joueur';
  test(`${mode} ${cote} : Archère — coût 3 payé puis 1 or gagné, sans gain adverse ni répétition`, () => {
    const d = partie(mode, cote);
    const r = poser(d, mode, cote, 'archere-des-remparts-d-ocre');
    assert.equal(d[cote].or, 48);
    assert.equal(d[adv].or, 50);
    assert.equal(e.rpgChanceBlocage(r.entite), 0);
    e.rpgPeutAttaquer(r.entite); e.rpgPeutAttaquer(r.entite);
    assert.equal(d[cote].or, 48, 'pas de nouveau gain en consultant la carte');
  });
  test(`${mode} ${cote} : Archère — il faut disposer des 3 ors avant le gain d’arrivée`, () => {
    const d = partie(mode, cote); d[cote].or = 2; d[cote].main = ['archere-des-remparts-d-ocre'];
    const r = mode === 'conquete' ? m.rpgMobaJouerCreature(d, cote, 'archere-des-remparts-d-ocre', 'left', 0) : mode === 'pvp'
      ? rpgPvpAppliquer(d, cote, { type: 'jouer-carte', carteId: 'archere-des-remparts-d-ocre' }) : e.rpgJouerCreature(d, cote, 'archere-des-remparts-d-ocre');
    assert.equal(r.ok, false);
    assert.equal(d[cote].or, 2);
    assert.deepEqual(d[cote].main, ['archere-des-remparts-d-ocre']);
    assert.equal(d[cote].creatures.length, 0);
  });
  test(`${mode} ${cote} : Harponneur — soin de 2 PV sur son seul camp ou sa seule voie`, () => {
    const d = partie(mode, cote); d[cote].pv = 16;
    if (d.moba) { mobaVoie(d.moba, 'left').hp[cote] = 6; mobaVoie(d.moba, 'right').hp[cote] = 5; }
    const r = poser(d, mode, cote, 'harponneur-des-digues');
    assert.equal(d[cote].or, 47);
    assert.equal(d[adv].pv, 25);
    if (d.moba) {
      assert.equal(d[cote].pv, 16, 'aucun soin sur les anciens PV de sorcier');
      assert.equal(mobaVoie(d.moba, 'left').hp[cote], 8);
      assert.equal(mobaVoie(d.moba, 'right').hp[cote], 5);
      assert.equal(mobaVoie(d.moba, 'left').hp[adv], 20);
      assert.ok(r.healingEvents.some(evt => evt.side === cote && evt.laneId === 'left' && evt.healing === 2));
    } else assert.equal(d[cote].pv, 18);
    assert.equal(e.rpgChanceBlocage(r.entite), 0);
  });
  test(`${mode} ${cote} : la Vigie voit les infiltrés et peut attaquer les tireurs`, () => {
    const d = partie(mode, cote);
    const a = poser(d, mode, cote, 'vigie-des-glaces').entite;
    const c = poser(d, mode, adv, 'chien-du-guet').entite;
    Object.assign(a, { ready: true, malInvocation: false, interditePremierTour: false });
    c.infiltration = true; d.tour = cote;
    const choix = () => mode === 'conquete' ? rpgMobaCiblesIndividuelles(d, cote, a.id, 'left') : rpgCiblesIndividuellesClassique(d, cote, a.id);
    assert.equal(a.clairvoyance, true);
    assert.equal(Boolean(a.defenseur), false);
    assert.ok(choix().cibles.includes(c.id), 'la mêlée infiltrée est visible grâce à Clairvoyance');
    assert.equal(choix().directe, false);
    c.distance = true;
    assert.ok(choix().cibles.includes(c.id), 'sans Défenseur, la Vigie peut attaquer une créature À distance');
    assert.equal(e.rpgChanceBlocage(a), 0);
  });
}

for (const cote of ['joueur', 'sorcier']) test(`Conquête ${cote} : le soin du Harponneur reprend après une réponse et une sérialisation`, () => {
  const adv = cote === 'joueur' ? 'sorcier' : 'joueur';
  let d = partie('conquete', adv);
  const contre = poser(d, 'conquete', adv, 'vipere-de-verre').entite;
  Object.assign(contre, { malInvocation: false, ready: true, tourPose: 0 });
  assert.ok(e.rpgPreparerContre(d, adv, contre.id).ok);
  mobaVoie(d.moba, 'left').hp[cote] = 6;
  poser(d, 'conquete', cote, 'harponneur-des-digues');
  assert.ok(d.effetCreatureEnAttente);
  assert.equal(mobaVoie(d.moba, 'left').hp[cote], 6, 'le soin attend le passage');
  d = JSON.parse(JSON.stringify(d));
  const r = m.rpgMobaPasserEffetCreature(d, adv);
  assert.ok(r.ok, JSON.stringify(r));
  assert.equal(mobaVoie(d.moba, 'left').hp[cote], 8);
  assert.equal(d[cote].pv, 25);
  assert.ok(r.healingEvents.some(evt => evt.side === cote && evt.laneId === 'left' && evt.healing === 2));
  assert.equal(d.effetCreatureEnAttente, null);
});

test('les aperçus précisent les petits effets et adaptent le soin à la voie', () => {
  assert.deepEqual(cardById('archere-des-remparts-d-ocre').arrivee, { type: 'gain-or', amount: 1 });
  assert.equal(cardById('vigie-des-glaces').clairvoyance, true);
  assert.match(rpgMobaCartePourApercu(cardById('harponneur-des-digues')).text, /votre voie récupère 2 PV/);
  assert.match(cardById('harponneur-des-digues').text, /vous récupérez 2 PV/);
});
