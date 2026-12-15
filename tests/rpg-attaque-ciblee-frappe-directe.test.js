import test from 'node:test';
import { EFFET_DEFINITIONS } from '../src/games/effetIcons.js';
import assert from 'node:assert/strict';
import { rpgNouveauDuel, rpgJouerCreature } from '../src/games/rpgDuel.js';
import { rpgCiblesIndividuellesClassique, rpgDeclarerAttaqueIndividuelleClassique, rpgResoudreAttaqueIndividuelleClassique, rpgChoisirAttaqueIndividuelleClassiqueIA } from '../src/games/rpgCombatIndividuelClassique.js';
import { rpgMobaNouveauDuel, rpgMobaJouerCreature, rpgMobaDeclarerAttaqueIndividuelle, rpgMobaResoudreAttaqueIndividuelle } from '../src/games/rpgMobaLocal.js';
import { rpgMobaCiblesIndividuelles } from '../src/games/rpgMobaAttaqueIndividuelle.js';
import { rpgMobaChoisirAttaqueIndividuelleIA } from '../src/games/rpgMobaAI.js';
import { rpgPvpAppliquer, rpgPvpVue } from '../src/games/rpgPvp.js';
import { attaqueDirecteSurLesLignes } from '../src/games/rpgLignes.js';
import { attaqueDirectePermise } from '../src/games/rpgDefenseur.js';

const autre = side => side === 'joueur' ? 'sorcier' : 'joueur';
function scene(mode, side, enFace = true, fond = false) {
  const moba = mode === 'Conquête';
  const d = (moba ? rpgMobaNouveauDuel : rpgNouveauDuel)({ joueurDeck: [], sorcierDeck: [],
    joueurCouleurs: ['sable'], sorcierCouleurs: ['sable'], modeMana: 'essai', lignes: !moba, pvp: mode === 'PvP', rng: () => .99 });
  Object.assign(d, { tour: side, numeroTour: 10, premierTour: false, phase: 'principale', manaEssaiDemarre: true, mulliganFait: { joueur: true, sorcier: true } });
  for (const camp of ['joueur', 'sorcier']) Object.assign(d[camp], { or: 100, main: [], manaChoixEnAttente: null });
  function poser(camp, slot, lane = 'left') {
    d.tour = camp; d[camp].main.push('chien-du-guet'); d[camp].invocationNormaleJouee = false;
    if (moba) d.moba.creaturesJouees[camp] = false;
    const res = moba ? rpgMobaJouerCreature(d, camp, 'chien-du-guet', lane, slot)
      : rpgJouerCreature(d, camp, 'chien-du-guet', null, { emplacement: slot });
    assert.ok(res.ok, JSON.stringify(res));
    Object.assign(res.entite, { ready: true, malInvocation: false, tourPose: 0, atk: 3, def: 8, pv: 8, pvMax: 8 });
    return res.entite;
  }
  const a = poser(side, 0);
  a.coupRapide = true;
  const c = poser(autre(side), moba ? (fond ? 1 : 0) : (enFace ? 0 : 3), enFace ? 'left' : 'right');
  if (!moba && fond) c.emplacement = enFace ? 4 : 7;
  d.tour = side;
  const choix = () => moba ? rpgMobaCiblesIndividuelles(d, side, a.id, 'left') : rpgCiblesIndividuellesClassique(d, side, a.id);
  const declarer = cibleId => moba ? rpgMobaDeclarerAttaqueIndividuelle(d, side, a.id, cibleId, 'left')
    : mode === 'PvP' ? rpgPvpAppliquer(d, side, { type: 'attaquer', declarer: true, attaquants: [a.id], cibleId })
      : rpgDeclarerAttaqueIndividuelleClassique(d, side, a.id, cibleId);
  const resoudre = () => moba ? rpgMobaResoudreAttaqueIndividuelle(d, side)
    : mode === 'PvP' ? rpgPvpAppliquer(d, autre(side), { type: 'bloquer', blocages: {} })
      : rpgResoudreAttaqueIndividuelleClassique(d, side);
  return { d, a, c, choix, declarer, resoudre };
}

for (const mode of ['Duel', 'PvP', 'Conquête']) for (const side of ['joueur', 'sorcier']) {
  for (const fond of [false, true]) for (const capacite of ['normale', 'distance', 'envol', 'infiltration']) {
    test(`${mode} ${side} : cible au ${fond ? 'fond' : 'front'}, attaquant ${capacite} : pas de tir sur le sorcier`, () => {
      const { d, a, c, choix, declarer } = scene(mode, side, true, fond);
      if (capacite !== 'normale') a[capacite] = true;
      assert.deepEqual(choix(), { cibles: [c.id], directe: false });
      const avant = JSON.stringify(d);
      assert.equal(declarer(null).ok, false);
      assert.equal(JSON.stringify(d), avant, 'refus sans consommer ni modifier la partie');
      assert.ok(declarer(c.id).ok, 'la créature reste ciblable');
    });
  }
  for (const protection of ['infiltration', 'bouclier']) {
    test(`${mode} ${side} : une créature ${protection} en face ne peut être contournée`, () => {
      const { d, a, c, choix, declarer } = scene(mode, side);
      if (protection === 'infiltration') c.infiltration = true;
      else c.bouclier = 1;
      assert.equal(choix().directe, false);
      const avant = JSON.stringify(d);
      assert.equal(declarer(null).ok, false); assert.equal(JSON.stringify(d), avant);
      // La restriction ne modifie pas les autres attaques : testée séparément.
      assert.equal(a.coupRapide, true);
    });
  }
  test(`${mode} ${side} : aucune créature adverse, frappe directe autorisée`, () => {
    const { d, choix, declarer } = scene(mode, side);
    d[autre(side)].creatures = [];
    if (d.moba) d.moba.lanes.find(l => l.id === 'left').slots[autre(side)][0] = null;
    assert.deepEqual(choix(), { cibles: [], directe: true });
    assert.ok(declarer(null).ok);
  });
  test(`${mode} ${side} : colonne / voie vide en face, malgré une créature ailleurs`, () => {
    const { d, a, c, choix, declarer, resoudre } = scene(mode, side, false);
    assert.deepEqual(choix(), { cibles: [c.id], directe: true });
    if (mode === 'PvP') assert.equal(rpgCiblesIndividuellesClassique(rpgPvpVue(d, side), 'joueur', a.id).directe, true);
    assert.ok(declarer(null).ok);
    const pv = d.moba ? d.moba.lanes.find(l => l.id === 'left').hp[autre(side)] : d[autre(side)].pv;
    assert.ok(resoudre().ok);
    const apres = d.moba ? d.moba.lanes.find(l => l.id === 'left').hp[autre(side)] : d[autre(side)].pv;
    assert.equal(apres, pv - a.atk);
  });
  test(`${mode} ${side} : une créature arrive en face pendant la réponse : frappe directe annulée`, () => {
    const { d, a, c, declarer, resoudre } = scene(mode, side, false);
    assert.ok(declarer(null).ok);
    if (d.moba) {
      const left = d.moba.lanes.find(l => l.id === 'left'), right = d.moba.lanes.find(l => l.id === 'right');
      right.slots[autre(side)][0] = null; left.slots[autre(side)][0] = c.id; c.mobaLane = 'left'; c.emplacement = 0;
    } else c.emplacement = 0;
    const pv = d.moba ? d.moba.lanes.find(l => l.id === 'left').hp[autre(side)] : d[autre(side)].pv;
    const res = resoudre(); assert.ok(res.ok, JSON.stringify(res));
    const apres = d.moba ? d.moba.lanes.find(l => l.id === 'left').hp[autre(side)] : d[autre(side)].pv;
    assert.equal(apres, pv, 'aucun dégât direct');
  });
  test(`${mode} ${side} : l’IA ne contourne pas la créature même pour un létal direct`, () => {
    const { d, a, c } = scene(mode, side);
    d[autre(side)].pv = 1;
    c.pv = 1; c.def = 0; c.atk = 0;
    if (d.moba) d.moba.lanes.find(l => l.id === 'left').hp[autre(side)] = 1;
    const choixIA = d.moba ? rpgMobaChoisirAttaqueIndividuelleIA(d, side) : rpgChoisirAttaqueIndividuelleClassiqueIA(d, side);
    assert.ok(choixIA); assert.equal(choixIA.attaquantId, a.id); assert.equal(choixIA.cibleId, c.id);
  });
}

test('les attaques ordinaires gardent leurs passages existants ; les ciblées ne contournent pas une créature inaccessible', () => {
  const inaccessible = { carteId: 'chien-du-guet', infiltration: true, pv: 2 };
  assert.equal(attaqueDirectePermise({}, [inaccessible], []), true);
  assert.equal(attaqueDirectePermise({ coupRapide: true }, [inaccessible], []), false);
  assert.equal(attaqueDirecteSurLesLignes({ lignes: true }, { coupRapide: true }, [inaccessible], []), false);
  assert.equal(attaqueDirecteSurLesLignes({ lignes: true }, { coupRapide: true }, [], []), true);
});

test('la bulle Attaque ciblée explique la condition de colonne / voie vide', () => {
  assert.match(EFFET_DEFINITIONS.coupRapide, /sans créature adverse dans sa colonne/);
  assert.match(EFFET_DEFINITIONS.coupRapide, /sa voie en Conquête/);
});
