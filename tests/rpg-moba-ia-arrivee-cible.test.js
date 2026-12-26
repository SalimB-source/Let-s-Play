import test from 'node:test';
import assert from 'node:assert/strict';
import { rpgFinDeTour } from '../src/games/rpgDuel.js';
import { rpgMobaMulligan, rpgMobaJouerCreature } from '../src/games/rpgMobaLocal.js';
import { rpgMobaChoisirArriveeIA } from '../src/games/rpgMobaAI.js';
import { rpgMobaNouveauDuel } from './helpers/rpg-duel-or.js';

function partie(side, { bouclier = false, autreVoie = false, esquive = false, tenacite = false } = {}) {
  const enemy = side === 'joueur' ? 'sorcier' : 'joueur';
  const deck = Array(30).fill('ashigaru-des-braises');
  const duel = rpgMobaNouveauDuel({ joueurDeck: deck, sorcierDeck: deck, rng: () => .5 });
  assert.equal(rpgMobaMulligan(duel, 'joueur', []).ok, true);
  assert.equal(rpgMobaMulligan(duel, 'sorcier', []).ok, true);
  if (duel.tour !== enemy) rpgFinDeTour(duel);
  duel[enemy].main = ['gardienne-des-portes-de-sable'];
  const gardienne = rpgMobaJouerCreature(duel, enemy, 'gardienne-des-portes-de-sable', 'right', 0).entite;
  assert.ok(gardienne);
  rpgFinDeTour(duel); rpgFinDeTour(duel);
  duel[enemy].main = ['ashigaru-des-braises'];
  const ashigaru = rpgMobaJouerCreature(duel, enemy, 'ashigaru-des-braises', autreVoie ? 'center' : 'right', autreVoie ? 0 : 1).entite;
  assert.ok(ashigaru);
  if (bouclier) ashigaru.bouclier = 1;
  if (esquive) { ashigaru.esquive = true; ashigaru.esquiveChance = .15; }
  if (tenacite) ashigaru.tenaciteDisponible = true;
  rpgFinDeTour(duel);
  assert.equal(duel.tour, side);
  duel[side].main = ['tour-de-braise'];
  const tour = rpgMobaJouerCreature(duel, side, 'tour-de-braise', 'right', 0);
  assert.equal(tour.ok, true, JSON.stringify(tour));
  assert.ok(duel.arriveeEnAttente);
  return { duel, enemy, gardienne, ashigaru };
}

for (const side of ['joueur', 'sorcier']) {

  for (const [raison, description] of [['autreVoie', 'dans une autre voie']]) {
    test(`${side} : la Tour ne considère pas l'Ashigaru ${description} comme une élimination certaine`, () => {
      const { duel, gardienne, ashigaru } = partie(side, { [raison]: true });
      const avant = JSON.stringify(duel);
      assert.equal(rpgMobaChoisirArriveeIA(duel, side), gardienne.id);
      assert.equal(JSON.stringify(duel), avant);
      assert.ok(duel[side === 'joueur' ? 'sorcier' : 'joueur'].creatures.includes(ashigaru));
    });
  }
}
