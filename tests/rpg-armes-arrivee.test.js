import test from 'node:test';
import assert from 'node:assert/strict';
import { cardById } from '../src/games/rpgCards.js';
import { texteActivation } from '../src/games/rpgActivationTexte.js';
import { rpgNouveauDuel, rpgJouerCreature, rpgJouerArme, rpgActiverArme, rpgPeutActiverArme, rpgModesArme, rpgCiblesArmeLegales, rpgActiverCapacite, rpgBlesserCreature, rpgDefausserCarte } from '../src/games/rpgDuel.js';
import { rpgPvpAppliquer } from '../src/games/rpgPvp.js';
import { rpgMobaNouveauDuel, rpgMobaJouerCreature, rpgMobaJouerArme, rpgMobaActiverArme, rpgMobaPasserSort, rpgMobaPlacementCoherent, rpgMobaDefausser } from '../src/games/rpgMobaLocal.js';
import { rendreEffetsRetires } from './fixtures/effetsRetires.js';

// Mécaniques du moteur vérifiées avec les effets que ces créatures portaient.
rendreEffetsRetires('chercheuse-des-armes-ensevelies', 'dune-marchante');

const autre = cote => cote === 'joueur' ? 'sorcier' : 'joueur';
function partie(mode, cote, creature = 'ashigaru-des-braises') {
  const d = (mode === 'moba' ? rpgMobaNouveauDuel : rpgNouveauDuel)({ joueurDeck: [], sorcierDeck: [], joueurCouleurs: ['sable'], sorcierCouleurs: ['sable'], pvp: true, lignes: false, rng: () => .99 });
  Object.assign(d, { tour: cote, numeroTour: 10, premierTour: false, phase: 'principale', manaEssaiDemarre: true, mulliganFait: { joueur: true, sorcier: true } });
  for (const camp of ['joueur', 'sorcier']) Object.assign(d[camp], { or: 100, main: [], manaChoixEnAttente: false });
  const poser = (id, slot = 0) => {
    d[cote].main.push(id); d[cote].invocationNormaleJouee = false;
    if (d.moba) d.moba.creaturesJouees[cote] = false;
    const r = d.moba ? rpgMobaJouerCreature(d, cote, id, 'left', slot) : rpgJouerCreature(d, cote, id);
    assert.ok(r.ok, JSON.stringify(r));
    Object.assign(r.entite, { pv: 10, def: 10, pvMax: 10, ready: true, malInvocation: false, tourPose: 0 });
    return r.entite;
  };
  const porteur = poser(creature);
  const equiper = (id, cibleId = porteur.id) => {
    d[cote].main.push(id);
    return mode === 'pvp' ? rpgPvpAppliquer(d, cote, { type: 'jouer-carte', carteId: id, cibleId })
      : d.moba ? rpgMobaJouerArme(d, cote, id, cibleId) : rpgJouerArme(d, cote, id, cibleId);
  };
  return { d, porteur, poser, equiper };
}

test('le Javelot conserve uniquement +2/+0, sans effet activé ni arrivée ajoutée', () => {
  const carte = cardById('javelot-du-beffroi');
  assert.deepEqual(carte.bonus, { atk: 2, def: 0 });
  assert.equal(carte.activation, undefined); assert.equal(carte.arrivee, undefined);
  assert.equal(texteActivation(carte), null);
  assert.equal(carte.text, 'Arme (À distance) — Le porteur gagne +2/+0.');
});

test('les deux arrivées et l’effet de mort restent modestes, sans changer coûts ni bonus', () => {
  for (const [id, cost, bonus, arrivee] of [
    ['cuirasse-de-sel', 2, { atk: 0, def: 2 }, { type: 'soin-creatures', cible: 'creature-amie', amount: 1 }],
    ['takouba-de-tin-hinan', 4, { atk: 2, def: 2 }, { type: 'gain-or', amount: 1 }],
    ['lunette-du-guetteur', 2, { atk: 0, def: 1 }, { type: 'pioche-defausse', pioche: 1, defausse: 1 }],
  ]) {
    const carte = cardById(id);
    assert.equal(carte.cost, cost); assert.deepEqual(carte.bonus, bonus);
    if (id === 'takouba-de-tin-hinan') {
      assert.equal(carte.arrivee, undefined); assert.deepEqual(carte.porteurMeurt, arrivee);
      assert.match(carte.text, /À la mort du porteur/);
    } else {
      assert.deepEqual(carte.arrivee, arrivee); assert.match(carte.text, /À l’arrivée/);
    }
  }
});

for (const mode of ['duel', 'pvp', 'moba']) for (const cote of ['joueur', 'sorcier']) {
  test(`${mode} ${cote} : le Javelot ne peut plus être activé, même avec un ancien état`, () => {
    const { d, porteur, equiper } = partie(mode, cote);
    const atk = porteur.atk;
    assert.ok(equiper('javelot-du-beffroi').ok); assert.equal(porteur.atk, atk + 2);
    porteur.activationArmeUtilisee = false;
    assert.equal(rpgPeutActiverArme(d, cote, porteur.id), false);
    assert.deepEqual(rpgModesArme(d, cote, porteur.id), []);
    assert.deepEqual(rpgCiblesArmeLegales(d, cote, porteur.id), []);
    const avant = JSON.stringify(d);
    const r = mode === 'pvp' ? rpgPvpAppliquer(d, cote, { type: 'activer', arme: true, entiteId: porteur.id, options: {} })
      : mode === 'moba' ? rpgMobaActiverArme(d, cote, porteur.id) : rpgActiverArme(d, cote, porteur.id);
    assert.equal(r.ok, false); assert.equal(JSON.stringify(d), avant);
  });
  for (const etat of ['blesse', 'plein', 'brule']) test(`${mode} ${cote} : la Cuirasse soigne seulement son porteur de 1 PV (${etat})`, () => {
    const { d, porteur, poser, equiper } = partie(mode, cote);
    const allie = poser('chien-du-guet', 1); allie.pv = 4;
    porteur.pv = etat === 'plein' ? 10 : 6;
    if (etat === 'brule') porteur.brulure = true;
    assert.ok(equiper('cuirasse-de-sel').ok);
    assert.equal(porteur.pvMax, 12);
    assert.equal(porteur.pv, etat === 'plein' ? 12 : etat === 'brule' ? 8 : 9);
    assert.equal(allie.pv, 4);
    assert.equal(porteur.esquive, true);
    if (d.moba) assert.ok(rpgMobaPlacementCoherent(d));
  });
  test(`${mode} ${cote} : la Takouba coûte 4 et rapporte 1 or seulement à la mort du porteur`, () => {
    const { d, porteur, poser, equiper } = partie(mode, cote, 'chien-du-guet');
    const allie = poser('chien-du-guet', 1);
    const or = d[cote].or, gains = d.gainsOr ?? 0;
    assert.ok(equiper('takouba-de-tin-hinan').ok);
    assert.equal(d[cote].or, or - 4); assert.equal(d.gainsOr ?? 0, gains);
    rpgBlesserCreature(d, cote, allie.id, 999);
    assert.equal(d[cote].or, or - 4, 'la mort d’un autre allié ne déclenche rien');
    rpgBlesserCreature(d, cote, porteur.id, 1);
    assert.equal(d[cote].or, or - 4, 'une blessure non mortelle ne déclenche rien');
    rpgBlesserCreature(d, cote, porteur.id, 999);
    assert.equal(d[cote].or, or - 3); assert.equal(d.gainsOr, gains + 1);
    assert.ok(d[cote].cimetiere.includes('takouba-de-tin-hinan'));
    rpgBlesserCreature(d, cote, porteur.id, 999);
    assert.equal(d[cote].or, or - 3, 'le gain ne se répète pas');
  });
  test(`${mode} ${cote} : remplacer la Takouba ne déclenche pas l’effet de mort`, () => {
    const { d, porteur, equiper } = partie(mode, cote, 'chien-du-guet');
    assert.ok(equiper('takouba-de-tin-hinan').ok);
    const or = d[cote].or, gains = d.gainsOr ?? 0;
    assert.ok(equiper('marteau-du-tonnerre').ok);
    assert.equal(d[cote].or, or - cardById('marteau-du-tonnerre').cost);
    assert.equal(d.gainsOr ?? 0, gains);
    const apres = d[cote].or;
    rpgBlesserCreature(d, cote, porteur.id, 999);
    assert.equal(d[cote].or, apres, 'l’ancienne arme ne suit plus le porteur');
  });
  test(`${mode} ${cote} : la Lunette fait piocher puis défausser, sans avantage en cartes`, () => {
    const { d, porteur, equiper } = partie(mode, cote);
    d[cote].main = ['chien-du-guet']; d[cote].deck = ['dune-marchante'];
    assert.ok(equiper('lunette-du-guetteur').ok);
    assert.equal(d[cote].deck.length, 0);
    assert.equal(porteur.clairvoyance, true);
    if (!(mode === 'moba' && cote === 'sorcier')) {
      assert.equal(d[cote].main.length, 2); assert.equal(d.defausseEnAttente?.cote, cote);
      const r = d.moba ? rpgMobaDefausser(d, cote, 0) : rpgDefausserCarte(d, cote, 0);
      assert.ok(r.ok, JSON.stringify(r));
    }
    assert.equal(d[cote].main.length, 1);
    assert.equal(d[cote].cimetiere.length, 1);
    assert.ok(!d.defausseEnAttente);
    if (d.moba) assert.ok(rpgMobaPlacementCoherent(d));
  });
  for (const id of ['cuirasse-de-sel', 'takouba-de-tin-hinan', 'lunette-du-guetteur']) test(`${mode} ${cote} : aucun effet d’arrivée si ${id} ne peut pas s’attacher`, () => {
    const { d, equiper } = partie(mode, cote);
    d[cote].main.push(id);
    const avant = JSON.stringify(d);
    const r = mode === 'pvp' ? rpgPvpAppliquer(d, cote, { type: 'jouer-carte', carteId: id, cibleId: 'absent' })
      : d.moba ? rpgMobaJouerArme(d, cote, id, 'absent') : rpgJouerArme(d, cote, id, 'absent');
    assert.equal(r.ok, false); assert.equal(JSON.stringify(d), avant);
  });
}

test('Conquête : la Takouba annoncée puis attachée ne rembourse aucun or avant la mort', () => {
  const { d, porteur } = partie('moba', 'joueur', 'chien-du-guet');
  d.joueur.main = ['takouba-de-tin-hinan']; const or = d.joueur.or;
  assert.equal(rpgMobaJouerArme(d, 'joueur', 'takouba-de-tin-hinan', porteur.id, { ouvrirReponse: true }).sortEnAttente, true);
  assert.equal(d.joueur.or, or - 4);
  assert.ok(rpgMobaPasserSort(d, 'sorcier').ok); assert.equal(d.joueur.or, or - 4);
  assert.equal(rpgMobaPasserSort(d, 'sorcier').ok, false); assert.equal(d.joueur.or, or - 4);
  rpgBlesserCreature(d, 'joueur', porteur.id, 999); assert.equal(d.joueur.or, or - 3);
});

test('Conquête : une arme annoncée sans porteur à la résolution ne rapporte pas d’or', () => {
  const { d, porteur } = partie('moba', 'joueur', 'chien-du-guet');
  d.joueur.main = ['takouba-de-tin-hinan'];
  assert.equal(rpgMobaJouerArme(d, 'joueur', 'takouba-de-tin-hinan', porteur.id, { ouvrirReponse: true }).sortEnAttente, true);
  rpgBlesserCreature(d, 'joueur', porteur.id, 999);
  // Reproduire la synchronisation des sorties du champ vers les cases Conquête.
  for (const lane of d.moba.lanes) lane.slots.joueur = lane.slots.joueur.map(id => id === porteur.id ? null : id);
  assert.ok(rpgMobaPlacementCoherent(d));
  const or = d.joueur.or;
  const resultat = rpgMobaPasserSort(d, 'sorcier'); assert.equal(resultat.dissipe, true, JSON.stringify(resultat));
  assert.equal(d.joueur.or, or); assert.ok(d.joueur.cimetiere.includes('takouba-de-tin-hinan'));
});

test('la Takouba équipée depuis le cimetière attend aussi la mort du porteur', () => {
  const { d, porteur } = partie('duel', 'joueur', 'chercheuse-des-armes-ensevelies');
  d.joueur.cimetiere = ['takouba-de-tin-hinan']; const or = d.joueur.or;
  assert.ok(rpgActiverCapacite(d, 'joueur', porteur.id, porteur.id, { armeCarteId: 'takouba-de-tin-hinan' }).ok);
  assert.equal(porteur.arme?.carteId, 'takouba-de-tin-hinan');
  assert.equal(d.joueur.or, or);
  rpgBlesserCreature(d, 'joueur', porteur.id, 999);
  assert.equal(d.joueur.or, or + 1);
});
