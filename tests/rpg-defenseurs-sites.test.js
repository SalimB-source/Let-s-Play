import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { cardById } from '../src/games/rpgCards.js';
import { RPG_SITES_LEGENDAIRES } from '../src/games/rpgSitesLegendaires.js';
import { cibleAttaquePermiseDefenseur, choixAttaque } from '../src/games/rpgDefenseur.js';
import { rpgNouveauDuel, rpgJouerCreature, rpgReglerHasard, rpgPeutAttaquer } from '../src/games/rpgDuel.js';
import { rpgCiblesIndividuellesClassique, rpgDeclarerAttaqueIndividuelleClassique, rpgResoudreAttaqueIndividuelleClassique } from '../src/games/rpgCombatIndividuelClassique.js';
import { rpgPvpAppliquer } from '../src/games/rpgPvp.js';
import { rpgMobaNouveauDuel, rpgMobaJouerCreature, rpgMobaDeclarerAttaqueIndividuelle, rpgMobaResoudreAttaqueIndividuelle, rpgMobaPlacementCoherent } from '../src/games/rpgMobaLocal.js';
import { rpgMobaCiblesIndividuelles } from '../src/games/rpgMobaAttaqueIndividuelle.js';

const autre = side => side === 'joueur' ? 'sorcier' : 'joueur';
function scene(mode, side, carteId = 'gardien-viking-du-fjord', lignes = false) {
  const moba = mode === 'conquete';
  const d = (moba ? rpgMobaNouveauDuel : rpgNouveauDuel)({ joueurDeck: [], sorcierDeck: [], pvp: mode === 'pvp', modeMana: 'essai', lignes, joueurCouleurs: ['sable', 'neige'], sorcierCouleurs: ['sable', 'neige'], rng: () => .99 });
  Object.assign(d, { numeroTour: 20, premierTour: false, manaEssaiDemarre: true, mulliganFait: { joueur: true, sorcier: true } });
  for (const camp of [d.joueur, d.sorcier]) Object.assign(camp, { or: 50, manaChoixEnAttente: false });
  const poser = (camp, id, slot = 0) => {
    d.tour = camp; d.phase = 'principale'; d[camp].main = [id];
    d[camp].invocationNormaleJouee = false;
    if (moba) d.moba.creaturesJouees[camp] = false;
    const r = moba ? rpgMobaJouerCreature(d, camp, id, 'left', slot) : rpgJouerCreature(d, camp, id, null, { emplacement: slot });
    assert.ok(r.ok, JSON.stringify(r));
    return r.entite;
  };
  const a = poser(side, carteId);
  const site = poser(autre(side), 'caravansarail-des-dinars');
  Object.assign(site, { siteEveille: true, heures: { restants: 0 }, pv: 8, pvMax: 8, def: 8 });
  Object.assign(a, { ready: true, malInvocation: false, interditePremierTour: false });
  d.tour = side; d.phase = 'principale';
  const choix = () => moba ? rpgMobaCiblesIndividuelles(d, side, a.id, 'left') : rpgCiblesIndividuellesClassique(d, side, a.id);
  const declarer = cibleId => moba ? rpgMobaDeclarerAttaqueIndividuelle(d, side, a.id, cibleId, 'left') : mode === 'pvp'
    ? rpgPvpAppliquer(d, side, { type: 'attaquer', declarer: true, attaquants: [a.id], cibleId })
    : rpgDeclarerAttaqueIndividuelleClassique(d, side, a.id, cibleId);
  const resoudre = () => moba ? rpgMobaResoudreAttaqueIndividuelle(d, side) : mode === 'pvp'
    ? rpgPvpAppliquer(d, autre(side), { type: 'bloquer', blocages: {} }) : rpgResoudreAttaqueIndividuelleClassique(d, side);
  return { d, a, site, choix, declarer, resoudre, poser };
}

test('tous les sites légendaires sont admis par le filtre Défenseur, pas les créatures À distance', () => {
  for (const marqueur of [{ defenseur: true }, { defenseurAccorde: true }, { provocation: true }, { carteId: 'gardien-viking-du-fjord' }]) {
    for (const carte of RPG_SITES_LEGENDAIRES) assert.equal(cibleAttaquePermiseDefenseur(marqueur, { carteId: carte.id, siteEveille: true }), true, carte.id);
    assert.equal(cibleAttaquePermiseDefenseur(marqueur, { carteId: 'chien-du-guet' }), true);
    assert.equal(cibleAttaquePermiseDefenseur(marqueur, { carteId: 'archere-viking-du-givre', distance: true }), false);
    assert.equal(choixAttaque(marqueur, []).directe, false);
  }
});

for (const mode of ['duel', 'pvp', 'conquete']) for (const side of ['joueur', 'sorcier']) {
  for (const id of ['gardien-viking-du-fjord', 'archere-des-remparts-d-ocre']) test(`${mode} ${side} ${id} : attaque un site éveillé sans riposte ni dégâts au sorcier`, () => {
    const { d, a, site, choix, declarer, resoudre } = scene(mode, side, id);
    assert.ok(choix().cibles.includes(site.id));
    assert.equal(choix().directe, true, 'un site ne protège pas le sorcier');
    const pv = a.pv;
    const lanes = d.moba ? d.moba.lanes.map(l => ({ ...l.hp })) : null;
    assert.ok(declarer(site.id).ok);
    assert.ok(resoudre().ok);
    const cible = d[autre(side)].creatures.find(e => e.id === site.id);
    assert.equal(cible.pv, 8 - a.atk);
    assert.equal(d[side].creatures.find(e => e.id === a.id).pv, pv, 'un site ne riposte pas');
    assert.equal(d[side].pv, 25);
    assert.equal(d[autre(side)].pv, 25);
    assert.equal(d[side].creatures.find(e => e.id === a.id).attaquee, true);
    assert.equal(rpgPeutAttaquer(cible), false, 'un site ne devient pas une créature attaquante');
    if (d.moba) {
      assert.deepEqual(d.moba.lanes.map(l => l.hp), lanes);
      assert.ok(rpgMobaPlacementCoherent(d));
    }
  });
  test(`${mode} ${side} : site endormi et attaque directe toujours refusés sans mutation`, () => {
    const { d, site, choix, declarer } = scene(mode, side);
    site.siteEveille = false; site.heures.restants = 1;
    assert.ok(!choix().cibles.includes(site.id));
    for (const cibleId of [site.id, null]) {
      const avant = JSON.stringify(d);
      assert.equal(declarer(cibleId).ok, false);
      assert.equal(JSON.stringify(d), avant);
    }
  });
  test(`${mode} ${side} : un Défenseur adverse accessible reste prioritaire sur le site`, () => {
    const { d, site, choix, poser } = scene(mode, side);
    const garde = poser(autre(side), 'gardien-viking-du-fjord', 1);
    d.tour = side;
    assert.ok(choix().cibles.includes(garde.id));
    assert.ok(!choix().cibles.includes(site.id));
  });
  test(`${mode} ${side} : devenir Défenseur après la déclaration n’annule pas la frappe sur le site`, () => {
    const { d, a, site, declarer, resoudre } = scene(mode, side, 'chien-du-guet');
    assert.ok(declarer(site.id).ok);
    d[side].creatures.find(e => e.id === a.id).defenseurAccorde = true;
    rpgReglerHasard(d, () => .99);
    assert.ok(resoudre().ok);
    assert.equal(d[autre(side)].creatures.find(e => e.id === site.id).pv, 8 - a.atk);
  });
}

for (const side of ['joueur', 'sorcier']) test(`Duel à lignes ${side} : le front continue de protéger le site au fond`, () => {
  const { d, a, site, poser, choix } = scene('duel', side, 'gardien-viking-du-fjord', true);
  site.emplacement = 4;
  assert.ok(choix().cibles.includes(site.id));
  const ecran = poser(autre(side), 'chien-du-guet', 0);
  d.tour = side;
  assert.ok(choix().cibles.includes(ecran.id));
  assert.ok(!choix().cibles.includes(site.id));
  a.coupRapide = true;
  assert.ok(choix().cibles.includes(site.id), 'Attaque ciblée conserve son exception habituelle');
});

test('les aides et descriptions des Défenseurs mentionnent les sites éveillés', () => {
  for (const file of ['effetIcons.js', 'rpgMobaPresentation.js', 'RpgDuelPage.jsx', 'RpgMobaBoard.jsx']) {
    const s = readFileSync(new URL(`../src/games/${file}`, import.meta.url), 'utf8');
    assert.ok(s.includes('les créatures de mêlée et les sites légendaires éveillés'), file);
    assert.ok(!s.includes('peut attaquer uniquement les créatures de mêlée'), file);
  }
  for (const id of ['archere-des-remparts-d-ocre', 'vigie-des-glaces', 'harponneur-des-digues']) assert.ok(cardById(id).text.includes('sites légendaires éveillés'), id);
});
