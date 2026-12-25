/** Une rangée au choix, ou les deux : la règle de tous les effets de rangée. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { estBossTour } from '../src/games/rpgBossTours.js';
import { cardById, RPG_CREATURE_CARDS } from '../src/games/rpgCards.js';
import { texteActivation } from '../src/games/rpgActivationTexte.js';
import { texteSurCarte } from '../src/games/rpgTexteCarte.js';
import { rpgMobaNouveauDuel, rpgMobaJouerCreature, rpgMobaChoixActivation, rpgMobaActiverCapacite } from '../src/games/rpgMobaLocal.js';
import { rpgNouveauDuel, rpgJouerCreature, rpgActiverCapacite, rpgFinDeTour } from '../src/games/rpgDuel.js';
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

test('les deux rangées sont réservées aux trois grandes arrivées et aux boss des tours', () => {
  const doubles = Object.keys(RPG_ZONE_CARTES).filter(id => zoneFormeCarte(id) === 'deux-rangees' && !estBossTour(id)).sort();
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

test('aucune créature ne vise plus un carré, ni dans les règles ni dans son texte', () => {
  for (const carte of RPG_CREATURE_CARDS) {
    assert.notEqual(zoneFormeCarte(carte.id), 'carre', carte.id);
    const { zoneCarteId, sortAssocie } = carte.activation ?? {};
    assert.notEqual(zoneFormeCarte(zoneCarteId ?? sortAssocie), 'carre', carte.id);
    const { activation, regles } = texteSurCarte(carte);
    assert.doesNotMatch(`${carte.text} ${texteActivation(carte)} ${texteActivation({ ...carte, presentationCombatMoba: true })} ${JSON.stringify([activation, regles])}`, /carré|quatre cases/, carte.id);
  }
});

for (const id of ['susanoo', 'valkyrie-des-glaces', 'traqueuse-du-givre-silencieux', 'braisier-du-souk']) for (const ligne of ['front', 'fond']) {
  test(`${id} : l’effet activé couvre toute la rangée choisie (${ligne}) et elle seule`, () => {
    const { d, adv, front, fond, allie } = scene('joueur');
    const source = poser(d, 'joueur', 0, id);
    Object.assign(source, { malInvocation: false, ready: true, tourPose: 0 }); d.tour = 'joueur';
    const refus = rpgActiverCapacite(d, 'joueur', source.id, null, { zone: { forme: 'carre', camp: adv, colonne: 0 } });
    assert.equal(refus.raison, 'zone');
    assert.equal(rpgActiverCapacite(d, 'joueur', source.id, null, { zone: { forme: 'rangee', camp: 'joueur', ligne } }).raison, 'zone');
    const res = rpgActiverCapacite(d, 'joueur', source.id, null, { zone: { forme: 'rangee', camp: adv, ligne } });
    assert.ok(res.ok, JSON.stringify(res));
    const [touchees, epargnees] = ligne === 'front' ? [front, fond] : [fond, front];
    assert.ok(touchees.every(e => e.pv < 10), JSON.stringify(pvs(touchees)));
    assert.deepEqual(pvs([...epargnees, allie]), [10, 10, 10]);
  });
}

for (const [id, ligne] of [['sanguinaire-des-dunes', 'front'], ['sanguinaire-des-dunes', 'fond'], ['tour-des-tenebres', 'front'], ['tour-des-tenebres', 'fond']]) {
  test(`${id} : l’arrivée vise la rangée choisie (${ligne}), en PvP aussi`, () => {
    const { d, adv, front, fond } = scene('joueur');
    assert.equal(arriveeChoisitRangee(cardById(id)), true);
    d.joueur.main.push(id);
    const res = rpgPvpAppliquer(d, 'joueur', { type: 'jouer-carte', carteId: id, emplacement: 0, zone: { forme: 'rangee', camp: adv, ligne } });
    assert.ok(res.ok, JSON.stringify(res));
    const [touchees, epargnees] = ligne === 'front' ? [front, fond] : [fond, front];
    const enJeu = e => d[adv].creatures.some(c => c.id === e.id);
    assert.ok(epargnees.every(e => enJeu(e) && e.pv === 10));
    assert.ok(touchees.every(e => !enJeu(e) || e.pv === 9) && touchees.some(e => !enJeu(e) || e.pv === 9));
  });
}

test('le Cavalier des dunes gelées renforce tout son camp, jamais l’adversaire', () => {
  const d = partie();
  const allies = [0, 2].map(i => poser(d, 'joueur', i, 'chien-du-guet'));
  const adverses = [0, 1].map(i => poser(d, 'sorcier', i, 'chien-du-guet'));
  const cavalier = poser(d, 'joueur', 3, 'le-cavalier-des-dunes-gelees');
  const avant = [...allies, cavalier, ...adverses].map(e => e.atk);
  for (const camp of ['joueur', 'sorcier']) d[camp].deck = Array(5).fill('chien-du-guet');
  d.tour = 'joueur';
  for (let i = 0; i < 4; i++) { rpgFinDeTour(d); d.joueur.manaChoixEnAttente = d.sorcier.manaChoixEnAttente = null; }
  assert.deepEqual([...allies, cavalier, ...adverses].map((e, i) => e.atk - avant[i]), [1, 1, 1, 0, 0]);
});

test('en Conquête, le Braisier couvre toute la rangée adverse', () => {
  const deck = Array(30).fill('chien-du-guet');
  const d = rpgMobaNouveauDuel({ joueurDeck: deck, sorcierDeck: deck, pvp: true, modeMana: 'essai', rng: () => .99 });
  Object.assign(d, { numeroTour: 10, premierTour: false, manaEssaiDemarre: true, phase: 'principale', mulliganFait: { joueur: true, sorcier: true } });
  for (const cote of ['joueur', 'sorcier']) Object.assign(d[cote], { or: 100, main: [], manaChoixEnAttente: false });
  const pose = (cote, id, lane) => {
    d.tour = cote; d[cote].main = [id]; d.moba.creaturesJouees[cote] = false;
    const r = rpgMobaJouerCreature(d, cote, id, lane, 0); assert.ok(r.ok, JSON.stringify(r));
    return Object.assign(r.entite, { pv: 10, pvMax: 10, def: 10, ready: true, malInvocation: false, tourPose: 0 });
  };
  const cibles = ['left', 'right'].map(lane => pose('sorcier', 'chien-du-guet', lane));
  const braisier = pose('joueur', 'braisier-du-souk', 'left');
  const choix = rpgMobaChoixActivation(d, 'joueur', braisier.id);
  assert.deepEqual(choix, [{ cibleId: null, zone: { forme: 'rangee-moba', camp: 'sorcier' } }]);
  const res = rpgMobaActiverCapacite(d, 'joueur', braisier.id, choix[0]);
  assert.ok(res.ok, JSON.stringify(res));
  assert.deepEqual(pvs(cibles), [9, 9]);
});
