import test from 'node:test';
import assert from 'node:assert/strict';
import { cardById } from '../src/games/rpgCards.js';
import { arriveeACibleLegale, rpgDemarrerManaEssai, rpgFinDeTour, rpgMulligan } from '../src/games/rpgDuel.js';
import { rpgMobaJouerCreature, rpgMobaResoudreArrivee } from '../src/games/rpgMobaLocal.js';
import { rpgMobaNouveauDuel } from './helpers/rpg-duel-or.js';

function partie() {
  const deck = Array(30).fill('ashigaru-des-braises');
  const duel = rpgMobaNouveauDuel({ joueurDeck: deck, sorcierDeck: deck, rng: () => .5 });
  assert.ok(rpgMulligan(duel, 'joueur', []).ok && rpgMulligan(duel, 'sorcier', []).ok);
  assert.ok(rpgDemarrerManaEssai(duel).ok);
  for (const side of ['joueur', 'sorcier']) Object.assign(duel[side].mana, { sable: 30, braise: 30, eau: 30, neige: 30, tenebres: 30 });
  return duel;
}

test('une arrivée hostile ne gagne pas la portée inter-voies des soutiens alliés', () => {
  const d = partie();
  rpgFinDeTour(d);
  d.sorcier.main = ['ashigaru-des-braises'];
  const ennemi = rpgMobaJouerCreature(d, 'sorcier', 'ashigaru-des-braises', 'left', 0).entite;
  assert.ok(ennemi);
  d.moba.creaturesJouees.sorcier = false;
  d.sorcier.main.push('ashigaru-des-braises');
  assert.ok(rpgMobaJouerCreature(d, 'sorcier', 'ashigaru-des-braises', 'right', 0).entite);
  rpgFinDeTour(d);
  d.joueur.main = ['vipere-de-verre'];
  const hostile = rpgMobaJouerCreature(d, 'joueur', 'vipere-de-verre', 'right', 0);
  assert.equal(hostile.arriveeEnAttente, true, JSON.stringify(hostile));
  assert.equal(arriveeACibleLegale(d, 'joueur', cardById('vipere-de-verre'), hostile.entite.id), true);
  assert.equal(rpgMobaResoudreArrivee(d, 'joueur', ennemi.id).raison, 'cible');
});
