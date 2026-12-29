import test from 'node:test';
import assert from 'node:assert/strict';
import { partieTransfert } from './helpers/rpgTransferts.js';
import { cardById } from '../src/games/rpgCards.js';
import { rpgActiverCapacite, rpgBlesserCreature, rpgDefausserCarte, rpgFinDeTour, rpgJouerCreature,
  rpgPeutActiverCapacite, rpgResoudreEffetCreatureEnAttente, rpgCartesRenfortChoisi, rpgResoudreRenfortChoisi } from '../src/games/rpgDuel.js';
import { rpgPvpAppliquer } from '../src/games/rpgPvp.js';
import { rpgMobaActiverCapacite, rpgMobaChoixActivation, rpgMobaJouerCreature, rpgMobaTerminerTour,
  rpgMobaPasserFinDeTour, rpgMobaPlacementCoherent } from '../src/games/rpgMobaLocal.js';
import { mobaPlacer, mobaRetirer } from '../src/games/rpgMoba.js';
import { retirerCarteCimetiere } from '../src/games/rpgMortsDuTour.js';
import { texteActivation } from '../src/games/rpgActivationTexte.js';

const autre = s => s === 'joueur' ? 'sorcier' : 'joueur';
let seq = 0;
function scene(mode, side, id) { return partieTransfert(mode === 'moba' ? 'moba' : 'classique', side, id); }
function ajouter(d, side, carteId, emplacement = 3) {
  const c = cardById(carteId), e = { ...structuredClone(c), carteId, id: `seuil-${++seq}`, pv: c.def, pvMax: c.def,
    emplacement, caseChoisie: true, ready: true, malInvocation: false, tourPose: 0, campPose: side };
  d[side].creatures.push(e);
  if (d.moba) { e.mobaLane = 'right'; assert.ok(mobaPlacer(d.moba, side, 'right', emplacement - 3, e.id).ok); }
  return e;
}
function tuer(d, side, e) {
  assert.ok(rpgBlesserCreature(d, side, e.id, 100).ok);
  if (d.moba) mobaRetirer(d.moba, side, e.id);
}
function activer(d, mode, side, sourceId) {
  const r = mode === 'moba' ? rpgMobaActiverCapacite(d, side, sourceId, rpgMobaChoixActivation(d, side, sourceId)[0])
    : mode === 'pvp' ? rpgPvpAppliquer(d, side, { type: 'activer', entiteId: sourceId })
      : rpgActiverCapacite(d, side, sourceId);
  assert.ok(r.ok, JSON.stringify(r));
  if (d.effetCreatureEnAttente) assert.ok(rpgResoudreEffetCreatureEnAttente(d, autre(side)).ok);
}
function suivant(d) {
  for (const s of ['joueur', 'sorcier']) d[s].main = [];
  if (d.moba) { const s = d.tour; assert.ok(rpgMobaTerminerTour(d, s).ok); assert.ok(rpgMobaPasserFinDeTour(d, autre(s)).ok); }
  else rpgFinDeTour(d);
}

test('les cinq fiches affichent leurs nouveaux effets sans arrivée ni ancien coût de PV', () => {
  for (const id of ['celle-qui-pese', 'la-devoreuse', 'passeur-au-masque-de-chacal', 'maitre-des-hieroglyphes']) {
    const c = cardById(id); assert.equal(c.arrivee, undefined); assert.doesNotMatch(c.text, /arriv/);
  }
  assert.match(texteActivation(cardById('ureus-du-seuil')), /Empoisonne toutes les créatures adverses/);
  assert.match(texteActivation(cardById('maitre-des-hieroglyphes')), /coût 2 ou moins mortes pendant ce tour/);
  assert.match(texteActivation(cardById('passeur-au-masque-de-chacal')), /Réanimez une créature choisie/);
  assert.equal(cardById('passeur-au-masque-de-chacal').activation.prixPv, 0);
});

for (const mode of ['classique', 'pvp', 'moba']) for (const side of ['joueur', 'sorcier']) {
  const label = `${mode}/${side}`;
  for (const id of ['celle-qui-pese', 'la-devoreuse', 'passeur-au-masque-de-chacal', 'maitre-des-hieroglyphes']) {
    test(`${label} : ${id} entre sans déclencher son ancien effet`, () => {
      const f = scene(mode, side, 'guetteur-du-beffroi'), { d } = f;
      d[side].main = [id];
      const mainAdverse = [...d[autre(side)].main], cimetiere = [...d[side].cimetiere], deck = [...d[side].deck];
      const r = mode === 'moba' ? rpgMobaJouerCreature(d, side, id, 'right', 0)
        : rpgJouerCreature(d, side, id);
      assert.ok(r.ok, JSON.stringify(r));
      assert.deepEqual(d[autre(side)].main, mainAdverse);
      assert.deepEqual(d[side].cimetiere, cimetiere); assert.deepEqual(d[side].deck, deck);
      assert.equal(d[side].main.length, 0);
      assert.equal(d[autre(side)].creatures.length, 2);
      assert.ok(!d.arriveeEnAttente && !d.renfortChoixEnAttente && !d.mobaRechercheEnAttente && !d.effetCreatureEnAttente);
    });
  }
  test(`${label} : Uræus empoisonne tout le camp adverse, toutes voies, pendant deux tours`, () => {
    const { d, source, allie, faible, fort } = scene(mode, side, 'ureus-du-seuil');
    for (const e of [faible, fort]) Object.assign(e, { pv: 10, pvMax: 10, def: 10 });
    fort.infiltration = true;
    if (d.moba) { mobaRetirer(d.moba, autre(side), fort.id); d.moba.assignments = d.moba.assignments.filter(a => a.entityId !== fort.id);
      assert.ok(mobaPlacer(d.moba, autre(side), 'right', 1, fort.id).ok); fort.mobaLane = 'right'; fort.emplacement = 4; }
    const structure = ajouter(d, autre(side), 'echoppe-des-dinars', 3);
    activer(d, mode, side, source.id);
    for (const e of [faible, fort]) { assert.equal(e.poison.toursRestants, 2); assert.equal(e.pv, 10); }
    assert.ok(!allie.poison?.toursRestants && !source.poison?.toursRestants && !structure.poison?.toursRestants);
    suivant(d); for (const e of [faible, fort]) assert.equal(e.pv, 9);
    suivant(d); for (const e of [faible, fort]) assert.equal(e.pv, 9);
    suivant(d); for (const e of [faible, fort]) { assert.equal(e.pv, 8); assert.equal(e.poison, null); }
    suivant(d); suivant(d); for (const e of [faible, fort]) assert.equal(e.pv, 8);
    if (d.moba) assert.ok(rpgMobaPlacementCoherent(d));
  });
  test(`${label} : le Passeur réanime une créature choisie sans ponction de PV ni pioche`, () => {
    let { d, source } = scene(mode, side, 'passeur-au-masque-de-chacal');
    const pv = d[side].pv, main = [...d[side].main], hp = d.moba?.lanes.map(l => ({ ...l.hp }));
    activer(d, mode, side, source.id);
    d = JSON.parse(JSON.stringify(d));
    const cible = rpgCartesRenfortChoisi(d, side).find(c => c.id === 'chien-du-guet' && c.admissible);
    assert.ok(cible);
    assert.ok(rpgResoudreRenfortChoisi(d, side, cible.index).ok);
    assert.ok(d[side].creatures.some(e => e.carteId === 'chien-du-guet'));
    assert.equal(d[side].pv, pv); assert.deepEqual(d[side].main, main);
    if (hp) { assert.deepEqual(d.moba.lanes.map(l => l.hp), hp); assert.ok(rpgMobaPlacementCoherent(d)); }
  });
  test(`${label} : le Maître réanime tous les petits morts de ce tour, pas les anciennes copies ni la défausse`, () => {
    let { d, source, allie } = scene(mode, side, 'maitre-des-hieroglyphes');
    const chien = ajouter(d, side, 'chien-du-guet');
    tuer(d, side, allie); tuer(d, side, chien);
    const tropCher = ajouter(d, side, 'guetteur-du-beffroi'); tuer(d, side, tropCher);
    const ennemi = ajouter(d, autre(side), 'viking-des-neiges'); tuer(d, autre(side), ennemi);
    d[side].main.push('chien-du-guet'); assert.ok(rpgDefausserCarte(d, side, 'chien-du-guet').ok);
    d = JSON.parse(JSON.stringify(d));
    assert.ok(rpgPeutActiverCapacite(d, side, source.id));
    activer(d, mode, side, source.id);
    assert.equal(d[side].creatures.filter(e => e.carteId === 'viking-des-neiges').length, 1);
    assert.equal(d[side].creatures.filter(e => e.carteId === 'chien-du-guet').length, 1);
    assert.equal(d[side].cimetiere.filter(id => id === 'chien-du-guet').length, 2, 'ancien exemplaire + carte défaussée');
    assert.ok(d[side].cimetiere.includes('guetteur-du-beffroi'));
    assert.ok(d[autre(side)].cimetiere.includes('viking-des-neiges'));
    assert.ok(!d.renfortChoixEnAttente && !d.mobaRechercheEnAttente);
    if (d.moba) assert.ok(rpgMobaPlacementCoherent(d));
  });
  test(`${label} : un mort du tour précédent n’est plus réanimable par le Maître`, () => {
    const { d, source, allie } = scene(mode, side, 'maitre-des-hieroglyphes');
    tuer(d, side, allie); suivant(d); suivant(d);
    assert.equal(rpgPeutActiverCapacite(d, side, source.id), false);
    const avant = JSON.stringify(d);
    assert.equal(rpgActiverCapacite(d, side, source.id).ok, false);
    assert.equal(JSON.stringify(d), avant);
  });
}

test('un retrait de cimetière décale les morts du tour sans confondre les doublons', () => {
  const camp = { cimetiere: ['chien-du-guet', 'chien-du-guet', 'viking-des-neiges'], mortsCeTour: [
    { entiteId: 'mort-1', carteId: 'chien-du-guet', index: 1 }, { entiteId: 'mort-2', carteId: 'viking-des-neiges', index: 2 } ] };
  retirerCarteCimetiere(camp, 0);
  assert.deepEqual(camp.mortsCeTour.map(m => m.index), [0, 1]);
  retirerCarteCimetiere(camp, 0);
  assert.deepEqual(camp.mortsCeTour, [{ entiteId: 'mort-2', carteId: 'viking-des-neiges', index: 0 }]);
});
