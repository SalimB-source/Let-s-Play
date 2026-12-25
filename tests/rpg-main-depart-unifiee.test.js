import test from 'node:test';
import assert from 'node:assert/strict';
import { RPG_MAIN_DEPART, rpgNouveauDuel, rpgMulligan, rpgMulliganSorcier, rpgDemarrerManaEssai, rpgExcesMainFinDeTour, rpgPreparerDefausseFinDeTour } from '../src/games/rpgDuel.js';
import { RPG_MODE_MANA_ESSAI, RPG_MANA_ESSAI_MAIN_DEPART } from '../src/games/rpgManaEssai.js';
import { RPG_ETAL_TAILLE } from '../src/games/rpgEtal.js';
import { rpgMobaNouveauDuel } from '../src/games/rpgMobaLocal.js';
import { etatInitial } from '../src/server/sablierArbitre.js';

const deck = Array(30).fill('chien-du-guet');
const hasard = () => .5;

test('trois cartes piochées pour chaque camp en classique, sans terrains et MOBA, quatre à l’étal en PvP', () => {
  assert.equal(RPG_MAIN_DEPART, 3);
  assert.equal(RPG_MANA_ESSAI_MAIN_DEPART, RPG_MAIN_DEPART);
  const parties = [
    ['classique', rpgNouveauDuel({ joueurDeck: deck, sorcierDeck: deck, rng: hasard })],
    ['sans terrains', rpgNouveauDuel({ joueurDeck: deck, sorcierDeck: deck, modeMana: RPG_MODE_MANA_ESSAI, rng: hasard })],
    ['MOBA', rpgMobaNouveauDuel({ joueurDeck: deck, sorcierDeck: deck, rng: hasard })],
    ['PvP en ligne', etatInitial(deck, deck, 42)],
  ];
  for (const [mode, duel] of parties) {
    const taille = duel.etal ? RPG_ETAL_TAILLE : 3;
    for (const camp of ['joueur', 'sorcier']) {
      assert.equal(duel[camp].main.length, taille, `${mode} : ${camp} commence avec sa main complète`);
      assert.equal(duel[camp].deck.length, 30 - taille, `${mode} : ces cartes quittent son paquet`);
      assert.equal(duel.mainDepart[camp], taille, `${mode} : le mulligan conserve la bonne taille`);
    }
    if (duel.etal) {
      assert.equal(duel.manaEssaiDemarre, true, `${mode} : le premier tour s’ouvre sans mulligan`);
      assert.equal(rpgMulligan(duel, 'joueur', [0, 2], hasard).ok, false);
      continue;
    }
    assert.equal(rpgMulligan(duel, 'joueur', [0, 2], hasard).ok, true, `${mode} : mulligan joueur`);
    assert.equal(rpgMulliganSorcier(duel, hasard).ok, true, `${mode} : mulligan adversaire`);
    assert.equal(duel.joueur.main.length, taille, `${mode} : main conservée après mulligan`);
    if (duel.modeMana === RPG_MODE_MANA_ESSAI) {
      assert.equal(rpgDemarrerManaEssai(duel).ok, true);
      assert.equal(duel.joueur.main.length, taille, `${mode} : pas de carte supplémentaire automatique au premier tour`);
    }
  }
});

for (const modeMana of [undefined, RPG_MODE_MANA_ESSAI]) test(`maximum six cartes en fin de tour (${modeMana ?? 'classique'})`, () => {
  const duel = rpgNouveauDuel({ joueurDeck: deck, sorcierDeck: deck, modeMana, rng: hasard });
  for (const side of ['joueur', 'sorcier']) {
    duel[side].main = deck.slice(0, 6);
    assert.equal(rpgExcesMainFinDeTour(duel, side), 0);
    duel[side].main.push('chien-du-guet', 'chien-du-guet');
    assert.equal(rpgPreparerDefausseFinDeTour(duel, side), 2);
    assert.equal(duel.defausseEnAttente.motif, 'fin-de-tour');
  }
});
