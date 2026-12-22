/** Une rangée au choix, ou les deux : la règle de tous les effets de rangée. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { cardById } from '../src/games/rpgCards.js';
import { rpgNouveauDuel, rpgJouerCreature, rpgActiverCapacite } from '../src/games/rpgDuel.js';
import { rpgPvpAppliquer } from '../src/games/rpgPvp.js';
import { RPG_ZONE_CARTES, arriveeChoisitRangee, campDeZoneImpose, zoneFormeCarte } from '../src/games/rpgZoneCartes.js';
import { RPG_ZONES_FORMES, casesDeZone, zoneValide, zonesPossibles } from '../src/games/rpgZones.js';

const autre = cote => cote === 'joueur' ? 'sorcier' : 'joueur';
function partie() {
  const d = rpgNouveauDuel({ joueurDeck: Array(30).fill('chien-du-guet'), sorcierDeck: Array(30).fill('chien-du-guet'), pvp: true, lignes: true, modeMana: 'essai', rng: () => .99 });
  Object.assign(d, { numeroTour: 10, premierTour: false, manaEssaiDemarre: true, mulliganFait: { joueur: true, sorcier: true } });
  for (const cote of ['joueur', 'sorcier']) Object.assign(d[cote], { main: [], deck: [], or: 100, manaChoixEnAttente: false });
  return d;
}
function poser(d, cote, emplacement, carteId, options = {}) {
  d.tour = cote; d[cote].main.push(carteId); d[cote].invocationNormaleJouee = false;
  const r = rpgJouerCreature(d, cote, carteId, null, { emplacement, ...options });
  assert.ok(r.ok, JSON.stringify(r));
  return r.entite;
}
/** Deux créatures par rangée adverse et une alliée, toutes à 10 PV. */
function scene(cote) {
  const d = partie(), adv = autre(cote);
  const front = [0, 3].map(i => poser(d, adv, i, 'chien-du-guet'));
  const fond = [4, 7].map(i => poser(d, adv, i, 'ashigaru-des-braises'));
  const allie = poser(d, cote, 1, 'chien-du-guet');
  for (const e of [...front, ...fond, allie]) e.pv = e.pvMax = e.def = 10;
  d.tour = cote; d[cote].invocationNormaleJouee = false;
  return { d, adv, front, fond, allie };
}
const pvs = liste => liste.map(e => e.pv);

test('plus aucune carte ne vise une colonne ni trois cases', () => {
  assert.deepEqual([...RPG_ZONES_FORMES], ['rangee', 'deux-rangees', 'carre']);
  assert.equal(zoneValide({ forme: 'colonne', colonne: 0 }), false);
  assert.equal(zoneValide({ forme: 'rangee3', camp: 'sorcier', ligne: 'front', colonne: 0 }), false);
  assert.equal(casesDeZone({ forme: 'deux-rangees', camp: 'sorcier' }).length, 8);
  for (const id of Object.keys(RPG_ZONE_CARTES)) assert.doesNotMatch(cardById(id).text, /colonne|3 cases/, id);
});

test('les deux rangées sont réservées aux trois grandes arrivées', () => {
  const doubles = Object.keys(RPG_ZONE_CARTES).filter(id => zoneFormeCarte(id) === 'deux-rangees').sort();
  assert.deepEqual(doubles, ['le-cavalier-du-ressac-gele', 'leviathan', 'polypheme-le-cyclope']);
  for (const id of doubles) assert.match(cardById(id).text, /deux rangées adverses/, id);
  assert.deepEqual(zonesPossibles('deux-rangees', 'joueur'), [{ forme: 'deux-rangees', camp: 'sorcier' }]);
});

test('le camp visable suit l’effet', () => {
  assert.equal(campDeZoneImpose({ type: 'degats', cible: 'toutes-creatures' }), 'sorcier');
  assert.equal(campDeZoneImpose({ type: 'soin-creatures' }), 'joueur');
  assert.equal(campDeZoneImpose({ type: 'degats', cible: 'toutes-autres' }), null);
});

for (const cote of ['joueur', 'sorcier']) {
  test(`${cote} : Polyphème frappe les deux rangées adverses à son arrivée`, () => {
    const { d, front, fond, allie } = scene(cote);
    const res = rpgPvpAppliquer(d, cote, (d[cote].main.push('polypheme-le-cyclope'), { type: 'jouer-carte', carteId: 'polypheme-le-cyclope', emplacement: 0 }));
    assert.ok(res.ok, JSON.stringify(res));
    assert.deepEqual(pvs([...front, ...fond, allie]), [7, 7, 7, 7, 10]);
  });
  test(`${cote} : le Léviathan vide les deux rangées adverses et garde nos créatures`, () => {
    const { d, adv, allie } = scene(cote);
    const leviathan = poser(d, cote, 0, 'leviathan');
    assert.equal(d[adv].creatures.length, 0);
    assert.deepEqual(new Set(d[cote].creatures.map(e => e.id)), new Set([allie.id, leviathan.id]));
  });
  for (const ligne of ['front', 'fond']) test(`${cote} : le Géant des banquises gèle la rangée choisie (${ligne}), en PvP aussi`, () => {
    const { d, adv, front, fond } = scene(cote);
    assert.equal(arriveeChoisitRangee(cardById('geant-des-banquises')), true);
    d[cote].main.push('geant-des-banquises');
    const res = rpgPvpAppliquer(d, cote, { type: 'jouer-carte', carteId: 'geant-des-banquises', emplacement: 0, zone: { forme: 'rangee', camp: adv, ligne } });
    assert.ok(res.ok, JSON.stringify(res));
    assert.deepEqual(pvs(front), ligne === 'front' ? [9, 9] : [10, 10]);
    assert.deepEqual(pvs(fond), ligne === 'fond' ? [9, 9] : [10, 10]);
    for (const e of front) assert.equal(e.gelToursRestants > 0, ligne === 'front');
  });
  test(`${cote} : une rangée alliée est refusée à la pose du Géant, sans rien payer`, () => {
    const { d } = scene(cote);
    d[cote].main.push('geant-des-banquises');
    const avant = JSON.stringify(d);
    const res = rpgJouerCreature(d, cote, 'geant-des-banquises', null, { emplacement: 0, zone: { forme: 'rangee', camp: cote, ligne: 'front' } });
    assert.equal(res.raison, 'zone');
    assert.equal(JSON.stringify(d), avant);
  });
  test(`${cote} : le Dragon du brasier brûle la rangée du fond, ou la sienne en s’épargnant`, () => {
    for (const camp of [autre(cote), cote]) {
      const { d, front, fond, allie } = scene(cote);
      const dragon = poser(d, cote, 0, 'dragon-du-brasier');
      Object.assign(dragon, { ready: true, malInvocation: false, tourPose: 0 });
      const pv = dragon.pv;
      const ligne = camp === cote ? 'front' : 'fond';
      const res = rpgActiverCapacite(d, cote, dragon.id, null, { zone: { forme: 'rangee', camp, ligne } });
      assert.ok(res.ok, JSON.stringify(res));
      assert.deepEqual(pvs(front), [10, 10]);
      assert.deepEqual(pvs(fond), camp === cote ? [10, 10] : [7, 7]);
      assert.equal(allie.pv, camp === cote ? 7 : 10);
      assert.equal(dragon.pv, pv);
    }
  });
}
