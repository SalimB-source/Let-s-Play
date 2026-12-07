import test from 'node:test';
import assert from 'node:assert/strict';
import { rpgProchainRevenuOr } from '../src/games/rpgRevenuOr.js';
import { rpgNouveauDuel, rpgFinDeTour, rpgJouerCreature, rpgEnvoyerCreatureCimetiere } from '../src/games/rpgDuel.js';
import { rpgPvpVue } from '../src/games/rpgPvp.js';
import { rpgMobaNouveauDuel, rpgMobaJouerCreature } from '../src/games/rpgMobaLocal.js';

function verifierProchainTour(d, cote) {
  const prevision = rpgProchainRevenuOr(d, cote);
  const avant = d[cote].or;
  if (d.tour === cote) rpgFinDeTour(d);
  rpgFinDeTour(d);
  assert.equal(d[cote].or - avant, prevision);
}

function pret(d) {
  d.mulliganFait = { joueur: true, sorcier: true };
  d.manaEssaiDemarre = true;
  return d;
}

test('prévision du revenu personnel à chaque étape et en Conquête', () => {
  for (const d of [pret(rpgNouveauDuel({ joueurDeck: [], sorcierDeck: [], pvp: true })),
    pret(rpgMobaNouveauDuel({ joueurDeck: Array(30).fill('ashigaru-des-braises'), sorcierDeck: Array(30).fill('ashigaru-des-braises') }))]) {
    assert.equal(rpgProchainRevenuOr(d, 'joueur'), 1);
    assert.equal(rpgProchainRevenuOr(d, 'sorcier'), 1);
    for (let i = 0; i < 4; i++) {
      const suivant = d.tour === 'joueur' ? 'sorcier' : 'joueur';
      verifierProchainTour(d, suivant);
    }
    verifierProchainTour(d, d.tour);
  }
});

test('anciennes sauvegardes : repli identique au moteur, dans les deux vues PvP', () => {
  for (let n = 1; n <= 6; n++) for (const cote of ['joueur', 'sorcier']) {
    const d = pret(rpgNouveauDuel({ joueurDeck: [], sorcierDeck: [], pvp: true }));
    d.numeroTour = n; d.tour = n % 2 ? 'joueur' : 'sorcier'; d.premierTour = n === 1;
    delete d.joueur.toursRevenuOr; delete d.sorcier.toursRevenuOr;
    const vue = rpgPvpVue(d, 'sorcier');
    assert.equal(rpgProchainRevenuOr(vue, cote === 'joueur' ? 'sorcier' : 'joueur'), rpgProchainRevenuOr(d, cote));
    verifierProchainTour(d, cote);
  }
});

function partie(mode, cote) {
  const deck = Array(40).fill('chien-du-guet');
  const d = pret((mode === 'Conquête' ? rpgMobaNouveauDuel : rpgNouveauDuel)({ joueurDeck: deck, sorcierDeck: deck, modeMana: 'essai', pvp: true, rng: () => .99 }));
  Object.assign(d, { tour: cote, numeroTour: 10, premierTour: false, phase: 'principale' });
  for (const side of ['joueur', 'sorcier']) Object.assign(d[side], { main: [], or: 100, manaChoixEnAttente: false });
  return d;
}
function poser(d, cote, carteId, slot = 0) {
  d[cote].main.push(carteId);
  const res = d.moba ? rpgMobaJouerCreature(d, cote, carteId, 'left', slot) : rpgJouerCreature(d, cote, carteId, null, { emplacement: slot });
  assert.ok(res.ok, JSON.stringify(res));
  return d[cote].creatures.find(e => e.carteId === carteId);
}
const sitesOr = ['forge-des-monnaies-ardentes', 'epave-des-tributs-engloutis', 'caravansarail-des-dinars', 'mine-du-roi-sous-la-glace'];
for (const mode of ['Duel', 'Conquête']) for (const cote of ['joueur', 'sorcier']) {
  test(`${mode} ${cote} : les Structures s’additionnent au revenu prévu et disparaissent au sacrifice`, () => {
    const d = partie(mode, cote);
    const a = poser(d, cote, 'echoppe-des-dinars');
    poser(d, cote, 'comptoir-des-marees', 1);
    const avant = JSON.stringify(d);
    assert.equal(rpgProchainRevenuOr(d, cote), 3);
    assert.equal(JSON.stringify(d), avant, 'calcul sans mutation');
    for (let i = 0; i < 3; i++) verifierProchainTour(d, cote);
    assert.ok(rpgEnvoyerCreatureCimetiere(d, cote, a.id).ok);
    assert.equal(rpgProchainRevenuOr(d, cote), 2);
    verifierProchainTour(d, cote);
    if (!d.moba) {
      const vue = JSON.parse(JSON.stringify(rpgPvpVue(d, 'sorcier')));
      assert.equal(rpgProchainRevenuOr(vue, cote === 'joueur' ? 'sorcier' : 'joueur'), 2);
    }
  });
  for (const id of sitesOr) test(`${mode} ${cote} : ${id} donne 1 or chaque tour après l’éveil, jamais pendant la fouille`, () => {
    const d = partie(mode, cote);
    const site = poser(d, cote, id);
    while (!site.siteEveille) {
      assert.equal(rpgProchainRevenuOr(d, cote), 1, 'y compris le tour du dernier compteur d’Heures');
      verifierProchainTour(d, cote);
    }
    for (let i = 0; i < 3; i++) {
      assert.equal(rpgProchainRevenuOr(d, cote), 2);
      verifierProchainTour(d, cote);
    }
    const copie = JSON.parse(JSON.stringify(d));
    assert.equal(rpgProchainRevenuOr(copie, cote), 2, 'sauvegarde conservée');
    site.pv = 0;
    assert.equal(rpgProchainRevenuOr(d, cote), 1, 'un site détruit ne produit plus');
  });
}

test('revenu de base constant même avec les anciens compteurs pairs ou impairs', () => {
  for (const n of [0, 1, 2, 3, 8, 9]) {
    const d = pret(rpgNouveauDuel({ joueurDeck: [], sorcierDeck: [], pvp: true }));
    d.joueur.toursRevenuOr = n; d.sorcier.toursRevenuOr = n;
    assert.equal(rpgProchainRevenuOr(d), 1);
    verifierProchainTour(d, 'joueur');
    verifierProchainTour(d, 'sorcier');
  }
});

for (const mode of ['Duel', 'Conquête']) test(`${mode} : la prime du Guetteur prévue à la dernière Heure s’ajoute à la Structure`, () => {
  const d = partie(mode, 'joueur');
  const guetteur = poser(d, 'joueur', 'guetteur-du-beffroi');
  poser(d, 'joueur', 'echoppe-des-dinars', 1);
  assert.equal(rpgProchainRevenuOr(d), 2, 'la sonnerie n’arrive pas encore au prochain tour');
  verifierProchainTour(d, 'joueur');
  assert.equal(guetteur.heures.restants, 1);
  assert.equal(rpgProchainRevenuOr(d), 3, 'base + Structure + prime finale');
  verifierProchainTour(d, 'joueur');
  assert.equal(rpgProchainRevenuOr(d), 2, 'la prime ne se répète pas');
});

for (const mode of ['Duel', 'Conquête']) test(`${mode} : le total cumule un Site éveillé et une Structure, sans compter l’adversaire`, () => {
  const d = partie(mode, 'joueur');
  const site = poser(d, 'joueur', 'epave-des-tributs-engloutis');
  while (!site.siteEveille) verifierProchainTour(d, 'joueur');
  poser(d, 'joueur', 'echoppe-des-dinars', 1);
  assert.equal(rpgProchainRevenuOr(d), 3);
  assert.equal(rpgProchainRevenuOr(d, 'sorcier'), 1);
  verifierProchainTour(d, 'joueur');
  if (!d.moba) {
    const vue = rpgPvpVue(d, 'sorcier');
    assert.equal(rpgProchainRevenuOr(vue, 'sorcier'), 3);
    assert.equal(rpgProchainRevenuOr(vue), 1);
  }
});
