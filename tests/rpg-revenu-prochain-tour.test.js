import test from 'node:test';
import assert from 'node:assert/strict';
import { rpgProchainRevenuOr, rpgRevenuBaseOr } from '../src/games/rpgRevenuOr.js';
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

const base = (d, cote = 'joueur') => rpgRevenuBaseOr(d[cote].toursRevenuOr + 1);

function pret(d) {
  d.mulliganFait = { joueur: true, sorcier: true };
  d.manaEssaiDemarre = true;
  return d;
}

test('prévision du revenu personnel à chaque étape et en Conquête', () => {
  for (const d of [pret(rpgNouveauDuel({ joueurDeck: [], sorcierDeck: [], pvp: true })),
    pret(rpgMobaNouveauDuel({ joueurDeck: Array(30).fill('ashigaru-des-braises'), sorcierDeck: Array(30).fill('ashigaru-des-braises') }))]) {
    assert.equal(rpgProchainRevenuOr(d, 'joueur'), 3, 'deuxième tour : 2 + secours');
    assert.equal(rpgProchainRevenuOr(d, 'sorcier'), 2, 'premier tour : 1 + secours');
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
    assert.equal(rpgProchainRevenuOr(d, cote), base(d, cote) + 3);
    assert.equal(JSON.stringify(d), avant, 'calcul sans mutation');
    for (let i = 0; i < 3; i++) verifierProchainTour(d, cote);
    assert.ok(rpgEnvoyerCreatureCimetiere(d, cote, a.id).ok);
    assert.equal(rpgProchainRevenuOr(d, cote), base(d, cote) + 2);
    verifierProchainTour(d, cote);
    if (!d.moba) {
      const vue = JSON.parse(JSON.stringify(rpgPvpVue(d, 'sorcier')));
      assert.equal(rpgProchainRevenuOr(vue, cote === 'joueur' ? 'sorcier' : 'joueur'), base(d, cote) + 2);
    }
  });
  for (const id of sitesOr) test(`${mode} ${cote} : ${id} donne 1 or chaque tour après l’éveil, jamais pendant la fouille`, () => {
    const d = partie(mode, cote);
    const site = poser(d, cote, id);
    while (!site.siteEveille) {
      assert.equal(rpgProchainRevenuOr(d, cote), base(d, cote) + 1, 'y compris le tour du dernier compteur d’Heures');
      verifierProchainTour(d, cote);
    }
    for (let i = 0; i < 3; i++) {
      assert.equal(rpgProchainRevenuOr(d, cote), base(d, cote) + 2);
      verifierProchainTour(d, cote);
    }
    const copie = JSON.parse(JSON.stringify(d));
    assert.equal(rpgProchainRevenuOr(copie, cote), base(d, cote) + 2, 'sauvegarde conservée');
    site.pv = 0;
    assert.equal(rpgProchainRevenuOr(d, cote), base(d, cote) + 1, 'un site détruit ne produit plus');
  });
}

test('le revenu de base grandit : 1, puis 2 dès le 2e tour, 3 dès le 4e, 4 à partir du 7e', () => {
  assert.deepEqual([1, 2, 3, 4, 5, 6, 7, 8, 30].map(rpgRevenuBaseOr), [1, 2, 2, 3, 3, 3, 4, 4, 4]);
  for (const creer of [rpgNouveauDuel, rpgMobaNouveauDuel]) {
    const deck = creer === rpgNouveauDuel ? [] : Array(30).fill('ashigaru-des-braises');
    const d = pret(creer({ joueurDeck: deck, sorcierDeck: deck, pvp: true }));
    const verses = { joueur: [d.joueur.or], sorcier: [] };
    for (let i = 0; i < 15; i++) {
      const suivant = d.tour === 'joueur' ? 'sorcier' : 'joueur', avant = d[suivant].or;
      const prevision = rpgProchainRevenuOr(d, suivant);
      rpgFinDeTour(d);
      assert.equal(d.tour, suivant);
      verses[suivant].push(d[suivant].or - avant);
      assert.equal(verses[suivant].at(-1), prevision);
    }
    // Plateau vide : chaque versement comprend 1 or de reconstruction.
    for (const cote of ['joueur', 'sorcier']) assert.deepEqual(verses[cote], [2, 3, 3, 4, 4, 4, 5, 5]);
  }
});

for (const mode of ['Duel', 'Conquête']) test(`${mode} : le Guetteur ne donne plus de prime d’Heures`, () => {
  const d = partie(mode, 'joueur');
  const guetteur = poser(d, 'joueur', 'guetteur-du-beffroi');
  poser(d, 'joueur', 'echoppe-des-dinars', 1);
  assert.equal(guetteur.heures, null);
  guetteur.heures = { restants: 1, effet: [{ type: 'gain-or', amount: 1 }] };
  assert.equal(rpgProchainRevenuOr(d), base(d) + 1, 'base + Structure, sans ancienne prime');
  verifierProchainTour(d, 'joueur');
  assert.equal(guetteur.heures, null);
  assert.equal(rpgProchainRevenuOr(d), base(d) + 1);
});

for (const mode of ['Duel', 'Conquête']) test(`${mode} : le total cumule un Site éveillé et une Structure, sans compter l’adversaire`, () => {
  const d = partie(mode, 'joueur');
  const site = poser(d, 'joueur', 'epave-des-tributs-engloutis');
  while (!site.siteEveille) verifierProchainTour(d, 'joueur');
  poser(d, 'joueur', 'echoppe-des-dinars', 1);
  assert.equal(rpgProchainRevenuOr(d), base(d) + 3);
  assert.equal(rpgProchainRevenuOr(d, 'sorcier'), base(d, 'sorcier') + 1);
  verifierProchainTour(d, 'joueur');
  if (!d.moba) {
    const vue = rpgPvpVue(d, 'sorcier');
    assert.equal(rpgProchainRevenuOr(vue, 'sorcier'), base(d) + 3);
    assert.equal(rpgProchainRevenuOr(vue), base(d, 'sorcier') + 1);
  }
});
