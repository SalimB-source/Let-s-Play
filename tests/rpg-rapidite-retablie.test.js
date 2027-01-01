import test from 'node:test';
import assert from 'node:assert/strict';
import { RPG_MODE_MANA_ESSAI } from '../src/games/rpgManaEssai.js';
import { cardById } from '../src/games/rpgCards.js';
import { effetsDetailles } from '../src/games/effetIcons.js';
import { rpgPeutAttaquer, rpgFinDeTour, rpgMulligan, rpgDemarrerManaEssai, rpgPeutActiverCapacite, rpgActiverCapacite, rpgChoisirBloqueurs, rpgEvoluerCreatures, rpgEvoluerCreature } from '../src/games/rpgDuel.js';
import { rpgSouffreMalInvocation, rpgActivationAttendProchainTour } from '../src/games/rpgStatutsCreature.js';
import { rpgPeutBouger } from '../src/games/rpgMouvement.js';
import { rpgPvpAppliquer } from '../src/games/rpgPvp.js';
import { rpgMobaDeclarerAttaqueIndividuelle, rpgMobaActiverCapacite, rpgMobaChoixActivation } from '../src/games/rpgMobaLocal.js';
import { rpgMobaCartePourApercu } from '../src/games/rpgMobaPresentation.js';
import { rpgNouveauDuel, rpgMobaNouveauDuel } from './helpers/rpg-duel-or.js';
import { rpgJouerCreatureEnScene as rpgJouerCreature, rpgMobaJouerCreatureEnScene as rpgMobaJouerCreature } from './helpers/rpg-scene.js';

const rapides = `messagere-des-cendres fennec-des-decombres gerboise-des-ruines bouchra-guerriere-des-cretes ifrit-des-ergs djinn-des-braises-voilees djinn-de-la-flamme-mourante djinn-du-dernier-brasier djinn-de-la-premiere-etincelle djinn-de-la-fleche-ardente djinn-des-ailes-de-cendre djinn-de-foudre danseuse-des-ombres-de-dune le-cavalier-du-bucher chevalier-sacre-des-braises chien-de-sable guepard salem feriel serpent-des-deux-rivages veilleuse-au-corbeau-noir cotre-de-course le-renegat le-chasseur-d-ocracoke cavalier-des-deux-sabres ronin-du-soleil-rouge chacal-du-seuil lionne-du-midi-ardent seigneur-des-machoires lambeau chauve-souris-du-seuil buveur-de-nuits ifrit-d-encre`.split(' ');

function partie({ moba = false, pvp = false, lignes = false } = {}) {
  const deck = Array(30).fill('chien-du-guet');
  const d = moba ? rpgMobaNouveauDuel({ joueurDeck: deck, sorcierDeck: deck, rng: () => .5 }) : rpgNouveauDuel({ joueurDeck: deck, sorcierDeck: deck, modeMana: RPG_MODE_MANA_ESSAI, pvp, lignes, rng: () => .5 });
  rpgMulligan(d, 'joueur', []); rpgMulligan(d, 'sorcier', []); rpgDemarrerManaEssai(d);
  return d;
}
function poser(d, cote, id, slot = 0) {
  d[cote].main = [id];
  const result = d.moba ? rpgMobaJouerCreature(d, cote, id, 'left', slot) : rpgJouerCreature(d, cote, id);
  assert.ok(result.ok, JSON.stringify(result));
  return result.entite;
}
function passer(d) { const t = d.tour; rpgFinDeTour(d); assert.notEqual(d.tour, t); }

test('les créatures et jetons anciennement rapides ont leur mot-clé et leur fiche', () => {
  for (const id of rapides) {
    const c = cardById(id);
    assert.ok(c, id); assert.equal(c.rapidite, true, id);
    assert.match(c.text, /Rapidité/, id);
    assert.ok(effetsDetailles(c).pastilles.some(p => p.cle === 'rapidite'), id);
  }
  for (const id of ['chien-de-sable', 'guepard', 'chacal-du-seuil']) {
    const c = rpgMobaCartePourApercu(cardById(id));
    assert.equal(c.rapidite, true); assert.match(c.text, /Rapidité/);
  }
  assert.equal(cardById('vampire-des-braises').rapidite, undefined, 'retrait antérieur intentionnel conservé');
  assert.equal(cardById('sandales-de-tislit').donne.envol, true, 'révision ultérieure conservée');
  assert.notEqual(cardById('sandales-de-tislit').donne.rapidite, true);
});

for (const moba of [false, true]) for (const side of ['joueur', 'sorcier']) {
  test(`${moba ? 'Conquête' : 'duel'} ${side} : Rapidité seule permet de frapper en arrivant`, () => {
    const d = partie({ moba });
    if (side === 'joueur') { passer(d); passer(d); } else passer(d);
    const lent = poser(d, side, 'chien-du-guet');
    assert.equal(lent.malInvocation, true); assert.equal(rpgPeutAttaquer(lent), false);
    d[side].invocationNormaleJouee = false;
    if (moba) d.moba.creaturesJouees[side] = false;
    const rapide = poser(d, side, 'messagere-des-cendres', 1);
    assert.equal(rapide.malInvocation, true); assert.equal(rapide.rapidite, true);
    assert.equal(rpgPeutAttaquer(rapide), true);
    assert.equal(rpgActivationAttendProchainTour(lent), true); assert.equal(rpgActivationAttendProchainTour(rapide), false);
    passer(d); passer(d);
    assert.equal(lent.malInvocation, false); assert.equal(rpgPeutAttaquer(lent), true);
  });
}

test('PvP refuse une attaque de créature fraîche sans Rapidité, accepte une rapide', () => {
  for (const [id, ok] of [['chien-du-guet', false], ['messagere-des-cendres', true]]) {
    const d = partie({ pvp: true }); passer(d); passer(d);
    const e = poser(d, 'joueur', id);
    const r = rpgPvpAppliquer(d, 'joueur', { type: 'attaquer', declarer: true, attaquants: [e.id] });
    assert.equal(r.ok, ok, JSON.stringify(r));
  }
});

test('Conquête refuse une attaque de créature fraîche sans Rapidité, accepte une rapide', () => {
  for (const [id, ok] of [['chien-du-guet', false], ['messagere-des-cendres', true]]) {
    const d = partie({ moba: true }); passer(d);
    const e = poser(d, 'sorcier', id);
    const r = rpgMobaDeclarerAttaqueIndividuelle(d, 'sorcier', e.id, null, 'left');
    assert.equal(r.ok, ok, JSON.stringify(r));
  }
});

test('l’interdiction du premier tour prime sur Rapidité et l’activation attend quand même', () => {
  const d = partie();
  const e = poser(d, 'joueur', 'messagere-des-cendres');
  assert.equal(rpgPeutAttaquer(e), false);
  e.carteId = 'lionne-du-midi-ardent';
  assert.equal(rpgPeutActiverCapacite(d, 'joueur', e.id), false);
  passer(d); passer(d);
  assert.equal(rpgPeutAttaquer(e), true);
  assert.equal(rpgActivationAttendProchainTour(e), false);
});

test('Rapidité acquise ou perdue et anciennes sauvegardes', () => {
  const e = { carteId: 'chien-du-guet', ready: true, malInvocation: true };
  assert.equal(rpgPeutAttaquer(e), false);
  e.rapiditeAccordee = true; assert.equal(rpgPeutAttaquer(e), true);
  e.rapiditeAccordee = false; assert.equal(rpgPeutAttaquer(e), false);
  e.carteId = 'messagere-des-cendres';
  assert.equal(rpgPeutAttaquer(e), true, 'sauvegarde antérieure sans champ rapidite');
  e.rapidite = false; assert.equal(rpgPeutAttaquer(e), false, 'perte explicite');
  assert.equal(rpgActivationAttendProchainTour(e), true); assert.equal(rpgActivationAttendProchainTour({ ...e, rapidite: true }), false);
});

test('le mal empêche l’attaque, le blocage reste permis sans déplacement', () => {
  const d = partie({ lignes: true }); passer(d); passer(d);
  const e = poser(d, 'joueur', 'chien-du-guet');
  assert.equal(rpgSouffreMalInvocation(e), true);
  assert.equal(rpgPeutBouger(d, 'joueur', e), false);
  assert.equal(rpgPeutAttaquer(e), false);
  const fake = { id: 'attaquant', carteId: 'chien-du-guet', ready: true, atk: 1, pv: 2, emplacement: 0 };
  d.sorcier.creatures.push(fake);
  assert.deepEqual(rpgChoisirBloqueurs(d, 'sorcier', [fake.id]), { [fake.id]: [e.id] });
});

for (const moba of [false, true]) for (const [id, rapidite] of [['chien-du-guet', false], ['messagere-des-cendres', true]]) {
  test(`${moba ? 'Conquête' : 'duel'} : retour programmé ${id} est une nouvelle arrivée`, () => {
    const d = partie({ moba }); passer(d);
    d.joueur.cimetiere = [id];
    d.joueur.retoursProgrammes.push({ carteId: id, toursRestants: 1, ...(moba ? { mobaLane: 'left' } : {}) });
    passer(d);
    const e = d.joueur.creatures.find(c => c.carteId === id); assert.ok(e);
    assert.equal(e.malInvocation, true); assert.equal(rpgPeutAttaquer(e), rapidite);
    passer(d); passer(d); assert.equal(rpgPeutAttaquer(e), true);
  });
}

for (const moba of [false, true]) for (const [source, token] of [['tarek', 'chien-de-sable'], ['kusayla-roi-des-imazighen', 'guepard']]) {
  test(`${moba ? 'Conquête' : 'duel'} : ${source} crée un jeton rapide capable d’attaquer`, () => {
    const d = partie({ moba }); passer(d); passer(d);
    d.numeroTour = 20; d.joueur.or = 10;
    const parent = poser(d, 'joueur', source);
    if (source === 'tarek') {
      assert.equal(d.joueur.creatures.some(c => c.carteId === token), false);
      passer(d); passer(d);
      d.numeroTour = 20; d.joueur.or = 10;
      d.tour = 'joueur'; d.phase = 'principale';
      assert.ok(rpgEvoluerCreature(d, 'joueur', parent.id).ok, 'N2 payé 1 or');
      passer(d); passer(d);
      d.numeroTour = 20; d.joueur.or = 10;
      d.tour = 'joueur'; d.phase = 'principale';
      assert.ok(rpgEvoluerCreature(d, 'joueur', parent.id).ok, 'N3 payé 2 or');
    }
    const e = d.joueur.creatures.find(c => c.carteId === token);
    assert.ok(e, token); assert.equal(e.malInvocation, true);
    assert.equal(rpgPeutAttaquer(e), true);
    assert.equal(rpgPeutAttaquer(parent), source === 'tarek');
  });
}

for (const mode of ['Duel', 'PvP', 'Conquête']) for (const cote of ['joueur', 'sorcier']) {
  test(`${mode} ${cote} : la Lionne avec Rapidité utilise son effet activé le tour de son arrivée`, () => {
    const moba = mode === 'Conquête';
    const d = partie({ moba, pvp: mode === 'PvP' }); passer(d); passer(d);
    if (d.tour !== cote) passer(d);
    d.numeroTour = 20;
    const cible = poser(d, cote === 'joueur' ? 'sorcier' : 'joueur', 'chien-du-guet');
    Object.assign(cible, { pv: 20, pvMax: 20, def: 20 });
    const e = poser(d, cote, 'lionne-du-midi-ardent');
    assert.equal(e.malInvocation, true);
    assert.equal(rpgActivationAttendProchainTour(e), false);
    assert.equal(rpgPeutActiverCapacite(d, cote, e.id), true);
    const r = moba ? rpgMobaActiverCapacite(d, cote, e.id, rpgMobaChoixActivation(d, cote, e.id)[0])
      : mode === 'PvP' ? rpgPvpAppliquer(d, cote, { type: 'activer', capacite: true, entiteId: e.id, cibleId: cible.id })
        : rpgActiverCapacite(d, cote, e.id, cible.id);
    assert.ok(r.ok, JSON.stringify(r));
    const source = d[cote].creatures.find(c => c.id === e.id);
    assert.equal(rpgPeutAttaquer(source), false, 'l’effet remplace toujours l’attaque');
    assert.equal(rpgPeutActiverCapacite(d, cote, source.id), false, 'une seule utilisation, puis recharge');
  });
}

test('sans Rapidité, ou au premier tour de la partie, l’effet activé attend', () => {
  const d = partie(); passer(d); passer(d); d.numeroTour = 20;
  poser(d, 'sorcier', 'chien-du-guet');
  const e = poser(d, 'joueur', 'lionne-du-midi-ardent');
  d.premierTour = true;
  assert.equal(rpgPeutActiverCapacite(d, 'joueur', e.id), false, 'premier tour');
  d.premierTour = false;
  e.rapidite = false;
  assert.equal(rpgPeutActiverCapacite(d, 'joueur', e.id), false, 'Rapidité perdue');
  e.rapiditeAccordee = true;
  assert.equal(rpgPeutActiverCapacite(d, 'joueur', e.id), true, 'Rapidité accordée pour le tour');
  e.rapiditeAccordee = false;
  passer(d); passer(d);
  assert.equal(rpgPeutActiverCapacite(d, 'joueur', e.id), true, 'tour suivant');
});

for (const moba of [false, true]) {
  test(`${moba ? 'Conquête' : 'PvP'} : perdre Rapidité après déclaration ne retire pas l’attaque`, async () => {
    const d = partie({ moba, pvp: !moba }); passer(d); passer(d);
    const e = poser(d, 'joueur', 'messagere-des-cendres');
    const declare = moba
      ? rpgMobaDeclarerAttaqueIndividuelle(d, 'joueur', e.id, null, 'left')
      : rpgPvpAppliquer(d, 'joueur', { type: 'attaquer', declarer: true, attaquants: [e.id] });
    assert.ok(declare.ok, JSON.stringify(declare));
    e.rapidite = false;
    const res = moba
      ? (await import('../src/games/rpgMobaLocal.js')).rpgMobaResoudreAttaqueIndividuelle(d, 'joueur')
      : rpgPvpAppliquer(d, 'sorcier', { type: 'bloquer', blocages: {} });
    assert.ok(res.ok, JSON.stringify(res));
    assert.notEqual(res.annule, true);
  });
}
