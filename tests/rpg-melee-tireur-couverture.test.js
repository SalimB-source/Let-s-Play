import test from 'node:test';
import assert from 'node:assert/strict';
import { rpgNouveauDuel, rpgJouerCreature, rpgAttaquerSorcier, rpgBlesserCreature } from '../src/games/rpgDuel.js';
import { rpgCiblesIndividuellesClassique, rpgDeclarerAttaqueIndividuelleClassique, rpgResoudreAttaqueIndividuelleClassique, rpgChoisirAttaqueIndividuelleClassiqueIA } from '../src/games/rpgCombatIndividuelClassique.js';
import { rpgMobaNouveauDuel, rpgMobaJouerCreature, rpgMobaDeclarerAttaqueIndividuelle, rpgMobaResoudreAttaqueIndividuelle } from '../src/games/rpgMobaLocal.js';
import { rpgMobaCiblesIndividuelles } from '../src/games/rpgMobaAttaqueIndividuelle.js';
import { rpgPvpAppliquer } from '../src/games/rpgPvp.js';

import { mobaRetirer, mobaPlacer } from '../src/games/rpgMoba.js';

const autre = s => s === 'joueur' ? 'sorcier' : 'joueur';
function partie(mode, side) {
  const d = (mode === 'Conquête' ? rpgMobaNouveauDuel : rpgNouveauDuel)({
    joueurDeck: [], sorcierDeck: [], joueurCouleurs: ['braise'], sorcierCouleurs: ['braise'],
    modeMana: 'essai', lignes: mode !== 'Conquête', pvp: mode !== 'Duel', rng: () => .99,
  });
  Object.assign(d, { tour: side, numeroTour: 10, premierTour: false, phase: 'principale', manaEssaiDemarre: true, mulliganFait: { joueur: true, sorcier: true } });
  for (const s of ['joueur', 'sorcier']) Object.assign(d[s], { main: [], deck: Array(20).fill('chien-du-guet'), or: 100, manaChoixEnAttente: false });
  return d;
}
function poser(d, s, id, emplacement, lane = 'left') {
  const tour = d.tour; d.tour = s; d[s].main.push(id); d[s].or = 100;
  const r = d.moba ? rpgMobaJouerCreature(d, s, id, lane, emplacement)
    : rpgJouerCreature(d, s, id, null, { emplacement });
  d.tour = tour;
  assert.ok(r.ok, JSON.stringify(r));
  Object.assign(r.entite, { ready: true, malInvocation: false });
  return r.entite;
}
const choix = (d, s, a) => d.moba ? rpgMobaCiblesIndividuelles(d, s, a.id, 'left') : rpgCiblesIndividuellesClassique(d, s, a.id);
function declarer(d, mode, s, a, cibleId = null) {
  return d.moba ? rpgMobaDeclarerAttaqueIndividuelle(d, s, a.id, cibleId, 'left')
    : mode === 'PvP' ? rpgPvpAppliquer(d, s, { type: 'attaquer', declarer: true, attaquants: [a.id], cibleId })
      : rpgDeclarerAttaqueIndividuelleClassique(d, s, a.id, cibleId);
}
function resoudre(d, mode, s) {
  return d.moba ? rpgMobaResoudreAttaqueIndividuelle(d, s)
    : mode === 'PvP' ? rpgPvpAppliquer(d, autre(s), { type: 'bloquer', blocages: {} })
      : rpgResoudreAttaqueIndividuelleClassique(d, s);
}
for (const mode of ['Duel', 'PvP', 'Conquête']) for (const s of ['joueur', 'sorcier']) {
  for (const etat of ['normal', 'infiltré', 'protégé', 'gelé']) {
    test(`${mode} ${s} : une mêlée ne frappe pas le sorcier avec un tireur ${etat} en face`, () => {
      const d = partie(mode, s), adv = autre(s);
      const a = poser(d, s, 'chien-du-guet', 0);
      const tireur = poser(d, adv, 'ashigaru-des-braises', d.moba ? 0 : 4);
      if (etat === 'infiltré') tireur.infiltration = true;
      if (etat === 'protégé') tireur.protection = { contre: 'braise', toursRestants: Infinity };
      if (etat === 'gelé') tireur.gelToursRestants = 1;
      assert.equal(choix(d, s, a).directe, false);
      const avant = JSON.stringify(d);
      assert.equal(declarer(d, mode, s, a).ok, false);
      assert.equal(JSON.stringify(d), avant, 'refus sans engagement ni dégâts');
      if (!d.moba) {
        assert.equal(rpgAttaquerSorcier(d, s, a.id).ok, false, 'le raccourci ne contourne pas la couverture');
        assert.equal(JSON.stringify(d), avant);
      }
      if (etat === 'normal') assert.ok(declarer(d, mode, s, a, tireur.id).ok, 'la mêlée peut toujours attaquer le tireur');
    });
  }
  for (const role of ['tireuse', 'Défenseur']) {
    test(`${mode} ${s} : une volante ${role} ne protège pas le sorcier d'une mêlée au sol`, () => {
      const d = partie(mode, s), adv = autre(s), a = poser(d, s, 'chien-du-guet', 0);
      const volante = role === 'tireuse'
        ? poser(d, adv, 'ashigaru-des-braises', d.moba ? 0 : 4)
        : poser(d, adv, 'chien-du-guet', 0);
      volante.envol = true;
      if (role === 'Défenseur') volante.defenseurAccorde = true;
      assert.deepEqual(choix(d, s, a), { cibles: [], directe: true });
      a.envol = true;
      assert.deepEqual(choix(d, s, a), { cibles: [volante.id], directe: false }, 'une attaquante volante doit la combattre');
      a.envol = false;
      const pv = () => d.moba ? d.moba.lanes.find(l => l.id === 'left').hp[adv] : d[adv].pv;
      const avant = pv();
      assert.ok(declarer(d, mode, s, a).ok);
      assert.ok(resoudre(d, mode, s).ok);
      assert.equal(pv(), avant - a.atk);
    });
  }
  test(`${mode} ${s} : une volante devant un tireur ne le couvre pas contre une mêlée au sol`, () => {
    const d = partie(mode, s), adv = autre(s), a = poser(d, s, 'chien-du-guet', 0);
    const tireur = poser(d, adv, 'ashigaru-des-braises', d.moba ? 0 : 4);
    const devant = poser(d, adv, 'chien-du-guet', d.moba ? 1 : 0);
    tireur.distance = true;
    assert.deepEqual(choix(d, s, a), { cibles: [devant.id], directe: false }, 'une mêlée au sol couvre toujours le tireur');
    devant.envol = true;
    assert.deepEqual(choix(d, s, a), { cibles: [tireur.id], directe: false });
    const pv = tireur.pv;
    assert.ok(declarer(d, mode, s, a, tireur.id).ok);
    assert.ok(resoudre(d, mode, s).ok);
    const apres = d[adv].creatures.find(e => e.id === tireur.id);
    assert.ok(!apres || apres.pv < pv, 'le tireur est blessé');
  });
  test(`${mode} ${s} : Envol sur la mêlée ne contourne pas le tireur`, () => {
    const d = partie(mode, s), a = poser(d, s, 'chien-du-guet', 0);
    a.envol = true;
    poser(d, autre(s), 'ashigaru-des-braises', d.moba ? 0 : 4);
    assert.equal(choix(d, s, a).directe, false);
    assert.equal(declarer(d, mode, s, a).ok, false);
  });
  test(`${mode} ${s} : le départ du dernier tireur libère l'attaque directe`, () => {
    const d = partie(mode, s), adv = autre(s), a = poser(d, s, 'chien-du-guet', 0);
    const tireur = poser(d, adv, 'ashigaru-des-braises', d.moba ? 0 : 4);
    assert.equal(choix(d, s, a).directe, false);
    assert.ok(rpgBlesserCreature(d, adv, tireur.id, 100).ok);
    if (d.moba) mobaRetirer(d.moba, adv, tireur.id);
    assert.equal(choix(d, s, a).directe, true);
    assert.ok(declarer(d, mode, s, a).ok);
  });
  test(`${mode} ${s} : un tireur arrivé avant la résolution annule la frappe au sorcier`, () => {
    const d = partie(mode, s), adv = autre(s), a = poser(d, s, 'chien-du-guet', 0);
    // Simuler une entrée pendant la fenêtre de réponse, sans dépendre
    // d'une carte particulière d'Embuscade ni déplacer une affectation de voie.
    const tireur = poser(d, adv, 'ashigaru-des-braises', d.moba ? 0 : 4);
    d[adv].creatures = [];
    if (d.moba) assert.ok(mobaRetirer(d.moba, adv, tireur.id).ok);
    assert.ok(declarer(d, mode, s, a).ok);
    d[adv].creatures.push(tireur);
    if (d.moba) assert.ok(mobaPlacer(d.moba, adv, 'left', 0, tireur.id).ok);
    const pv = d.moba ? d.moba.lanes.find(l => l.id === 'left').hp[adv] : d[adv].pv;
    const r = resoudre(d, mode, s);
    assert.ok(r.ok, JSON.stringify(r));
    assert.equal(d.moba ? d.moba.lanes.find(l => l.id === 'left').hp[adv] : d[adv].pv, pv);
  });
}
for (const s of ['joueur', 'sorcier']) test(`Duel ${s} : un tireur d'une autre colonne couvre aussi le sorcier et l'IA le respecte`, () => {
  const d = partie('Duel', s), a = poser(d, s, 'chien-du-guet', 0);
  const cible = poser(d, autre(s), 'ashigaru-des-braises', 7);
  assert.ok(choix(d, s, a).cibles.includes(cible.id));
  assert.equal(choix(d, s, a).directe, false);
  d[autre(s)].pv = 1;
  const coup = rpgChoisirAttaqueIndividuelleClassiqueIA(d, s, a.id);
  assert.ok(!coup || coup.cibleId !== null, 'l’IA ne propose pas un létal direct illégal');
});

for (const s of ['joueur', 'sorcier']) test(`Conquête ${s} : un tireur d'une autre voie ne couvre pas une voie vide`, () => {
  const d = partie('Conquête', s), a = poser(d, s, 'chien-du-guet', 0);
  poser(d, autre(s), 'ashigaru-des-braises', 0, 'right');
  assert.equal(choix(d, s, a).directe, true);
  assert.ok(declarer(d, 'Conquête', s, a).ok);
});
