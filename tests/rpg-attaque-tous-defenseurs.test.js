import test from 'node:test';
import assert from 'node:assert/strict';
import { rpgNouveauDuel, rpgJouerCreature, rpgReglerHasard, rpgBlesserCreature } from '../src/games/rpgDuel.js';
import { rpgDeclarerAttaqueIndividuelleClassique, rpgResoudreAttaqueIndividuelleClassique } from '../src/games/rpgCombatIndividuelClassique.js';
import { rpgMobaNouveauDuel, rpgMobaJouerCreature, rpgMobaDeclarerAttaqueIndividuelle, rpgMobaResoudreAttaqueIndividuelle } from '../src/games/rpgMobaLocal.js';
import { rpgPvpAppliquer } from '../src/games/rpgPvp.js';
import { rpgPlanAttaqueTousClassique, rpgPlanAttaqueTousMoba, rpgProchaineAttaqueTous, rpgAttaqueTousDisponible, rpgAttaqueTousMobaDisponible } from '../src/games/rpgAttaqueTous.js';

const autre = cote => cote === 'joueur' ? 'sorcier' : 'joueur';
function partie(mode, cote) {
  const d = (mode === 'moba' ? rpgMobaNouveauDuel : rpgNouveauDuel)({ joueurDeck: [], sorcierDeck: [], joueurCouleurs: ['sable'], sorcierCouleurs: ['sable'], modeMana: 'essai', lignes: mode !== 'moba', pvp: true, rng: () => .99 });
  Object.assign(d, { tour: cote, numeroTour: 10, premierTour: false, phase: 'principale', manaEssaiDemarre: true, mulliganFait: { joueur: true, sorcier: true } });
  for (const camp of ['joueur', 'sorcier']) Object.assign(d[camp], { main: [], or: 100, manaChoixEnAttente: false });
  const poser = (camp, slot, attrs = {}, lane = 'left') => {
    d.tour = camp; d[camp].main.push('chien-du-guet'); d[camp].invocationNormaleJouee = false;
    if (d.moba) d.moba.creaturesJouees[camp] = false;
    const r = d.moba ? rpgMobaJouerCreature(d, camp, 'chien-du-guet', lane, slot)
      : rpgJouerCreature(d, camp, 'chien-du-guet', null, { emplacement: slot });
    assert.ok(r.ok, JSON.stringify(r));
    Object.assign(r.entite, { ready: true, malInvocation: false, tourPose: 0, atk: 2, pv: 20, def: 20, pvMax: 20, esquive: false, ...attrs });
    d.tour = cote;
    return r.entite;
  };
  rpgReglerHasard(d, () => .99);
  const plan = () => d.moba ? rpgPlanAttaqueTousMoba(d, cote) : rpgPlanAttaqueTousClassique(d, cote);
  const disponible = () => d.moba ? rpgAttaqueTousMobaDisponible(d, cote) : rpgAttaqueTousDisponible(d, cote);
  const resoudre = (attaque) => {
    const r = mode === 'pvp' ? rpgPvpAppliquer(d, cote, { type: 'attaquer', declarer: true, attaquants: [attaque.id], cibleId: attaque.cibleId })
      : d.moba ? rpgMobaDeclarerAttaqueIndividuelle(d, cote, attaque.id, attaque.cibleId, attaque.voie)
        : rpgDeclarerAttaqueIndividuelleClassique(d, cote, attaque.id, attaque.cibleId);
    assert.ok(r.ok, JSON.stringify(r));
    assert.equal(d.combatDeclare.attaquants.length, 1, 'chaque frappe ouvre sa propre réponse');
    const resultat = mode === 'pvp' ? rpgPvpAppliquer(d, autre(cote), { type: 'bloquer', blocages: {} })
      : d.moba ? rpgMobaResoudreAttaqueIndividuelle(d, cote) : rpgResoudreAttaqueIndividuelleClassique(d, cote);
    assert.ok(resultat.ok, JSON.stringify(resultat));
  };
  return { d, poser, plan, disponible, resoudre };
}

for (const mode of ['duel', 'pvp', 'moba']) for (const cote of ['joueur', 'sorcier']) {
  const nom = `${mode} ${cote}`;
  test(`${nom} : tous peuvent attaquer un Défenseur, sans toucher le sorcier`, () => {
    const { d, poser, plan, disponible, resoudre } = partie(mode, cote);
    const a = poser(cote, 0), b = poser(cote, 1);
    const garde = poser(autre(cote), 0, { defenseurAccorde: true, atk: 0 });
    poser(autre(cote), 1);
    assert.ok(disponible());
    assert.deepEqual(plan().map(x => [x.id, x.cibleId]), [[a.id, garde.id], [b.id, garde.id]]);
    const pv = d[autre(cote)].pv;
    const ids = plan().map(x => x.id);
    for (const id of ids) resoudre(rpgProchaineAttaqueTous(d, cote, [id]));
    assert.equal(garde.pv, 16);
    assert.equal(d[autre(cote)].pv, pv);
    assert.ok(a.attaquee && b.attaquee);
  });
  test(`${nom} : un Défenseur allié participe et ne vise jamais le sorcier`, () => {
    const { poser, plan, disponible } = partie(mode, cote);
    const garde = poser(cote, 0, { defenseurAccorde: true });
    const autreAttaquant = poser(cote, 1);
    assert.ok(disponible(), 'le Défenseur sans cible ne bloque pas son allié');
    assert.deepEqual(plan().map(x => [x.id, x.cibleId]), [[autreAttaquant.id, null]]);
    const cible = poser(autre(cote), 0);
    assert.ok(plan().some(x => x.id === garde.id && x.cibleId === cible.id));
  });
  test(`${nom} : après la mort du Défenseur, la prochaine attaque est recalculée`, () => {
    const { d, poser, plan, resoudre } = partie(mode, cote);
    const a = poser(cote, 0), b = poser(cote, 1);
    const garde = poser(autre(cote), 0, { defenseurAccorde: true, atk: 0, pv: 1, def: 1, pvMax: 1 });
    const ids = plan().map(x => x.id);
    resoudre(rpgProchaineAttaqueTous(d, cote, ids));
    assert.ok(!d[autre(cote)].creatures.some(e => e.id === garde.id));
    const suite = rpgProchaineAttaqueTous(d, cote, ids.slice(1));
    assert.equal(suite.id, b.id); assert.equal(suite.cibleId, null);
    const reserve = d.moba ? d.moba.lanes.find(l => l.id === suite.voie).hp : null;
    const pv = reserve ? reserve[autre(cote)] : d[autre(cote)].pv;
    resoudre(suite);
    assert.equal(reserve ? reserve[autre(cote)] : d[autre(cote)].pv, pv - b.atk);
    assert.ok(a.attaquee);
  });
  test(`${nom} : une nouvelle priorité en réponse remplace la cible prévue`, () => {
    const { d, poser } = partie(mode, cote);
    const a = poser(cote, 0), garde = poser(autre(cote), 0, { defenseurAccorde: true });
    const cible = poser(autre(cote), 1);
    assert.equal(rpgProchaineAttaqueTous(d, cote, [a.id]).cibleId, garde.id);
    garde.defenseurAccorde = false; cible.defenseurAccorde = true;
    assert.equal(rpgProchaineAttaqueTous(d, cote, [a.id]).cibleId, cible.id);
  });
  test(`${nom} : sauter les attaquants gelés, engagés ou morts sans bloquer les suivants`, () => {
    const { d, poser, plan } = partie(mode, cote);
    const a = poser(cote, 0), b = poser(cote, 1);
    const ids = plan().map(x => x.id);
    for (const attrs of [{ gelToursRestants: 1 }, { attaquee: true }, { etourdissementToursRestants: 1 }]) {
      const sauvegarde = structuredClone(a);
      Object.assign(a, attrs);
      assert.equal(rpgProchaineAttaqueTous(d, cote, ids).id, b.id);
      for (const cle of Object.keys(attrs)) delete a[cle];
      Object.assign(a, sauvegarde);
    }
    rpgBlesserCreature(d, cote, a.id, 999);
    assert.equal(rpgProchaineAttaqueTous(d, cote, ids).id, b.id);
    assert.equal(rpgProchaineAttaqueTous(d, cote, []), null);
  });
  test(`${nom} : ne pas contourner Infiltration, les cibles interdites ou ajouter des renforts à la file`, () => {
    const { d, poser, plan } = partie(mode, cote);
    const garde = poser(cote, 0, { defenseurAccorde: true });
    const furtif = poser(autre(cote), 0, { infiltration: true });
    assert.deepEqual(plan(), [], 'un Défenseur sans cible visible reste au repos');
    const ids = [garde.id];
    poser(cote, 1);
    assert.equal(rpgProchaineAttaqueTous(d, cote, ids), null, 'le renfort ne rejoint pas la file initiale');
    furtif.infiltration = false; furtif.distance = true;
    assert.equal(rpgProchaineAttaqueTous(d, cote, ids), null, 'un Défenseur ne frappe pas une créature À distance');
  });
}
