import test from 'node:test';
import assert from 'node:assert/strict';
import { rpgProchainRevenuOr } from '../src/games/rpgRevenuOr.js';
import { rpgNouveauDuel, rpgFinDeTour } from '../src/games/rpgDuel.js';
import { rpgPvpVue } from '../src/games/rpgPvp.js';
import { rpgMobaNouveauDuel } from '../src/games/rpgMobaLocal.js';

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
    assert.equal(rpgProchainRevenuOr(d, 'joueur'), 2);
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
