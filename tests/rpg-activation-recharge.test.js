import test from 'node:test';
import assert from 'node:assert/strict';

import { RPG_ELEMENTS } from '../src/games/rpgCards.js';
import {
  rpgActiverArme,
  rpgActiverCapacite,
  rpgFinDeTour,
  rpgJouerArme,
  rpgJouerCreature,
  rpgNouveauDuel,
  rpgPeutActiverArme,
  rpgPeutActiverCapacite,
} from '../src/games/rpgDuel.js';
import {
  RPG_ACTIVATION_RECHARGE_TOURS,
  rpgActivationArmeRechargeRestante,
  rpgActivationRechargeRestante,
  rpgAvancerRechargeActivation,
  rpgAvancerRechargeArme,
  rpgMarquerActivationUtilisee,
} from '../src/games/rpgActivationRecharge.js';
import {
  rpgMobaActiverArme,
  rpgMobaActiverCapacite,
  rpgMobaJouerArme,
  rpgMobaJouerCreature,
  rpgMobaNouveauDuel,
  rpgMobaPasserEffetCreature,
  rpgMobaPasserFinDeTour,
  rpgMobaPlacementCoherent,
  rpgMobaTerminerTour,
} from '../src/games/rpgMobaLocal.js';
import { rendreEffetsRetires } from './fixtures/effetsRetires.js';

// Mécaniques du moteur vérifiées avec les effets que ces créatures portaient.
rendreEffetsRetires('scribe-de-la-liste');

function duel() {
  const d = rpgNouveauDuel({ joueurDeck: [], sorcierDeck: [], rng: () => 0.9 });
  d.premierTour = false;
  for (const cote of ['joueur', 'sorcier']) {
    d[cote].or = 100;
    d[cote].mana = Object.fromEntries(RPG_ELEMENTS.map((element) => [element, 20]));
    d[cote].deck = Array(12).fill('chien-du-guet');
  }
  return d;
}

function poser(d, cote, carteId) {
  const tour = d.tour;
  d.tour = cote;
  d[cote].invocationNormaleJouee = false;
  d[cote].main.push(carteId);
  const resultat = rpgJouerCreature(d, cote, carteId);
  assert.ok(resultat.ok, `${carteId}: ${JSON.stringify(resultat)}`);
  resultat.entite.ready = true;
  resultat.entite.malInvocation = false;
  d.tour = tour;
  return resultat.entite;
}

function prochainTourDuJoueur(d) {
  assert.equal(d.tour, 'joueur');
  rpgFinDeTour(d);
  assert.equal(d.tour, 'sorcier');
  rpgFinDeTour(d);
  assert.equal(d.tour, 'joueur');
}

function duelMoba() {
  const deck = Array(30).fill('chien-du-guet');
  const d = rpgMobaNouveauDuel({ joueurDeck: deck, sorcierDeck: deck, modeMana: 'essai', pvp: true, rng: () => 0.9 });
  Object.assign(d, { tour: 'joueur', numeroTour: 10, premierTour: false, phase: 'principale',
    manaEssaiDemarre: true, mulliganFait: { joueur: true, sorcier: true } });
  for (const cote of ['joueur', 'sorcier']) {
    d[cote].or = 100;
    d[cote].main = [];
    d[cote].mana = Object.fromEntries(RPG_ELEMENTS.map((element) => [element, 20]));
    d[cote].manaChoixEnAttente = false;
    d[cote].invocationNormaleJouee = false;
    d.moba.creaturesJouees[cote] = false;
  }
  return d;
}

function poserMoba(d, cote, carteId) {
  d.tour = cote;
  d[cote].main = [carteId];
  d[cote].invocationNormaleJouee = false;
  d.moba.creaturesJouees[cote] = false;
  for (const element of RPG_ELEMENTS) d[cote].mana[element] = 20;
  const resultat = rpgMobaJouerCreature(d, cote, carteId, 'left', 0);
  assert.ok(resultat.ok, `${carteId}: ${JSON.stringify(resultat)}`);
  resultat.entite.ready = true;
  resultat.entite.malInvocation = false;
  return resultat.entite;
}

function terminerTourMoba(d) {
  const cote = d.tour;
  const fin = rpgMobaTerminerTour(d, cote);
  assert.ok(fin.ok, JSON.stringify(fin));
  const passage = rpgMobaPasserFinDeTour(d, cote === 'joueur' ? 'sorcier' : 'joueur');
  assert.ok(passage.ok, JSON.stringify(passage));
}

function prochainTourDuJoueurMoba(d) {
  assert.equal(d.tour, 'joueur');
  terminerTourMoba(d);
  assert.equal(d.tour, 'sorcier');
  terminerTourMoba(d);
  assert.equal(d.tour, 'joueur');
}

test('une activation redevient disponible au début du deuxième prochain tour de son camp', () => {
  const d = duel();
  const source = poser(d, 'joueur', 'scribe-de-la-liste');
  d.tour = 'joueur';

  assert.equal(rpgPeutActiverCapacite(d, 'joueur', source.id), true);
  assert.ok(rpgActiverCapacite(d, 'joueur', source.id).ok);
  assert.equal(rpgActivationRechargeRestante(source), RPG_ACTIVATION_RECHARGE_TOURS);
  assert.equal(rpgPeutActiverCapacite(d, 'joueur', source.id), false);

  prochainTourDuJoueur(d);
  assert.equal(rpgActivationRechargeRestante(source), 1);
  assert.equal(rpgPeutActiverCapacite(d, 'joueur', source.id), false,
    'la capacité reste indisponible pendant le premier tour revenu');

  prochainTourDuJoueur(d);
  assert.equal(rpgActivationRechargeRestante(source), 0);
  assert.equal(rpgPeutActiverCapacite(d, 'joueur', source.id), true,
    'elle est prête dès le début du deuxième tour revenu');
});

test('les recharges de créature et d’arme avancent indépendamment', () => {
  const d = duel();
  const porteur = poser(d, 'joueur', 'scribe-de-la-liste');
  const cible = poser(d, 'sorcier', 'chien-du-guet');
  cible.pv = cible.pvMax = cible.def = 20;
  d.tour = 'joueur';
  d.joueur.main.push('marteau-du-tonnerre');
  assert.ok(rpgJouerArme(d, 'joueur', 'marteau-du-tonnerre', porteur.id).ok);

  assert.ok(rpgActiverCapacite(d, 'joueur', porteur.id).ok);
  assert.equal(rpgActivationRechargeRestante(porteur), 2);
  assert.equal(rpgActivationArmeRechargeRestante(porteur), 0);

  prochainTourDuJoueur(d);
  assert.equal(rpgActivationRechargeRestante(porteur), 1);
  assert.equal(rpgActivationArmeRechargeRestante(porteur), 0);
  assert.ok(rpgPeutActiverArme(d, 'joueur', porteur.id));
  assert.ok(rpgActiverArme(d, 'joueur', porteur.id, { cibleId: cible.id }).ok);
  assert.equal(rpgActivationRechargeRestante(porteur), 1);
  assert.equal(rpgActivationArmeRechargeRestante(porteur), 2);

  prochainTourDuJoueur(d);
  assert.equal(rpgActivationRechargeRestante(porteur), 0);
  assert.equal(rpgActivationArmeRechargeRestante(porteur), 1);
  assert.ok(rpgPeutActiverCapacite(d, 'joueur', porteur.id));
  assert.equal(rpgPeutActiverArme(d, 'joueur', porteur.id), false);

  assert.ok(rpgActiverCapacite(d, 'joueur', porteur.id).ok);
  prochainTourDuJoueur(d);
  assert.equal(rpgActivationArmeRechargeRestante(porteur), 0);
  assert.equal(rpgActivationRechargeRestante(porteur), 1);
  assert.ok(rpgPeutActiverArme(d, 'joueur', porteur.id));
});

test('remplacer une arme n’hérite pas de la recharge de sa source précédente', () => {
  const d = duel();
  const porteur = poser(d, 'joueur', 'scribe-de-la-liste');
  const cible = poser(d, 'sorcier', 'chien-du-guet');
  cible.pv = cible.pvMax = cible.def = 20;
  d.tour = 'joueur';
  d.joueur.main.push('marteau-du-tonnerre');
  assert.ok(rpgJouerArme(d, 'joueur', 'marteau-du-tonnerre', porteur.id).ok);
  assert.ok(rpgActiverArme(d, 'joueur', porteur.id, { cibleId: cible.id }).ok);
  assert.equal(rpgActivationArmeRechargeRestante(porteur), 2);

  d.joueur.main.push('cape-de-soin');
  assert.ok(rpgJouerArme(d, 'joueur', 'cape-de-soin', porteur.id).ok);
  assert.equal(rpgActivationArmeRechargeRestante(porteur), 0);
  assert.ok(rpgPeutActiverArme(d, 'joueur', porteur.id));
  assert.ok(rpgActiverArme(d, 'joueur', porteur.id, { cibleId: porteur.id }).ok);
  assert.equal(rpgActivationArmeRechargeRestante(porteur), 2);
  assert.equal(rpgActivationRechargeRestante(porteur), 0);
});

test('Conquête fait avancer séparément la capacité et l’arme aux débuts des tours du camp', () => {
  const d = duelMoba();
  const porteur = poserMoba(d, 'joueur', 'scribe-de-la-liste');
  const cible = poserMoba(d, 'sorcier', 'chien-du-guet');
  cible.pv = cible.pvMax = cible.def = 20;
  d.tour = 'joueur'; d.phase = 'principale';
  d.joueur.main = ['marteau-du-tonnerre'];
  assert.ok(rpgMobaJouerArme(d, 'joueur', 'marteau-du-tonnerre', porteur.id).ok);

  function activerCapacite() {
    const r = rpgMobaActiverCapacite(d, 'joueur', porteur.id, { cibleId: null });
    assert.ok(r.ok, JSON.stringify(r));
    if (d.effetCreatureEnAttente) assert.ok(rpgMobaPasserEffetCreature(d, 'sorcier').ok);
  }
  function activerMarteau() {
    const r = rpgMobaActiverArme(d, 'joueur', porteur.id, cible.id);
    assert.ok(r.ok, JSON.stringify(r));
  }

  activerCapacite();
  assert.deepEqual([rpgActivationRechargeRestante(porteur), rpgActivationArmeRechargeRestante(porteur)], [2, 0]);
  prochainTourDuJoueurMoba(d);
  assert.deepEqual([rpgActivationRechargeRestante(porteur), rpgActivationArmeRechargeRestante(porteur)], [1, 0]);
  assert.equal(rpgPeutActiverCapacite(d, 'joueur', porteur.id), false);
  assert.ok(rpgPeutActiverArme(d, 'joueur', porteur.id));
  activerMarteau();

  prochainTourDuJoueurMoba(d);
  assert.deepEqual([rpgActivationRechargeRestante(porteur), rpgActivationArmeRechargeRestante(porteur)], [0, 1]);
  assert.ok(rpgPeutActiverCapacite(d, 'joueur', porteur.id));
  assert.equal(rpgPeutActiverArme(d, 'joueur', porteur.id), false);
  activerCapacite();

  prochainTourDuJoueurMoba(d);
  assert.deepEqual([rpgActivationRechargeRestante(porteur), rpgActivationArmeRechargeRestante(porteur)], [1, 0]);
  assert.ok(rpgPeutActiverArme(d, 'joueur', porteur.id));
  activerMarteau();
  assert.equal(cible.pv, 14);
  assert.ok(rpgMobaPlacementCoherent(d));
});

test('la recharge de l’arme équipée persiste après sérialisation et ne bloque pas le porteur', () => {
  const d = duel();
  const porteur = poser(d, 'joueur', 'scribe-de-la-liste');
  const cible = poser(d, 'sorcier', 'chien-du-guet');
  cible.pv = cible.pvMax = cible.def = 30;
  d.tour = 'joueur';
  d.joueur.main.push('marteau-du-tonnerre');
  assert.ok(rpgJouerArme(d, 'joueur', 'marteau-du-tonnerre', porteur.id).ok);
  assert.ok(rpgActiverArme(d, 'joueur', porteur.id, { cibleId: cible.id }).ok);

  const sauvegarde = JSON.parse(JSON.stringify(d));
  const restaure = sauvegarde.joueur.creatures.find((e) => e.id === porteur.id);
  assert.equal(rpgActivationArmeRechargeRestante(restaure), 2);
  assert.equal(restaure.arme.activationRechargeToursRestants, 2);
  assert.equal(rpgActivationRechargeRestante(restaure), 0);
  assert.equal(rpgPeutActiverArme(sauvegarde, 'joueur', restaure.id), false);
  assert.equal(rpgPeutActiverCapacite(sauvegarde, 'joueur', restaure.id), true);

  prochainTourDuJoueur(sauvegarde);
  assert.equal(rpgActivationArmeRechargeRestante(restaure), 1);
  assert.equal(rpgPeutActiverArme(sauvegarde, 'joueur', restaure.id), false);
  prochainTourDuJoueur(sauvegarde);
  assert.equal(rpgActivationArmeRechargeRestante(restaure), 0);
  assert.equal(rpgPeutActiverArme(sauvegarde, 'joueur', restaure.id), true);
  assert.equal(rpgPeutActiverCapacite(sauvegarde, 'joueur', restaure.id), true);
});

test('les sauvegardes historiques migrent sans qu’un marqueur vrai masque un compteur à zéro', () => {
  const ancien = { activationUtiliseeMatch: true, activationUtiliseeCeTour: true };
  assert.equal(rpgActivationRechargeRestante(ancien), 2);
  assert.equal(rpgAvancerRechargeActivation(ancien), false);
  assert.equal(rpgActivationRechargeRestante(JSON.parse(JSON.stringify(ancien))), 1);
  assert.equal(rpgAvancerRechargeActivation(ancien), true);
  assert.equal(rpgActivationRechargeRestante(ancien), 0);
  assert.equal(ancien.activationUtiliseeMatch, false);

  const explicite = { activationUtiliseeMatch: true, activationRechargeToursRestants: 0 };
  assert.equal(rpgActivationRechargeRestante(explicite), 0);
});

test('la recharge historique migre sur l’arme sans contaminer la capacité', () => {
  const porteur = { arme: { carteId: 'marteau-du-tonnerre' }, activationUtiliseeMatch: true, activationArmeUtilisee: true };
  assert.equal(rpgActivationRechargeRestante(porteur), 2);
  assert.equal(rpgActivationArmeRechargeRestante(porteur), 2);
  assert.equal(rpgAvancerRechargeActivation(porteur), false);
  assert.equal(rpgAvancerRechargeArme(porteur), false);
  assert.equal(rpgActivationRechargeRestante(porteur), 1);
  assert.equal(rpgActivationArmeRechargeRestante(porteur), 1);
  assert.equal(porteur.arme.activationRechargeToursRestants, 1);
});

test('une capacité consommée pendant le tour adverse ne compte qu’au début du tour de son contrôleur', () => {
  const d = duel();
  const source = poser(d, 'joueur', 'scribe-de-la-liste');
  d.tour = 'sorcier';
  rpgMarquerActivationUtilisee(source);
  assert.equal(rpgActivationRechargeRestante(source), 2);

  rpgFinDeTour(d);
  assert.equal(d.tour, 'joueur');
  assert.equal(rpgActivationRechargeRestante(source), 1);
  rpgFinDeTour(d);
  rpgFinDeTour(d);
  assert.equal(d.tour, 'joueur');
  assert.equal(rpgActivationRechargeRestante(source), 0);
});
