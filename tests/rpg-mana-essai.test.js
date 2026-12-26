import test from 'node:test';
import assert from 'node:assert/strict';
import { RPG_MODE_MANA_ESSAI } from '../src/games/rpgManaEssai.js';
import {
  rpgDemarrerManaEssai,
  rpgFinDeTour,
  rpgMulligan,
  rpgMulliganSorcier,
  rpgNouveauDuel,
  rpgVainqueur,
} from '../src/games/rpgDuel.js';
import { DECKS_ESSAI_HISTORIQUES as RPG_MANA_ESSAI_DECKS } from './fixtures/legacyManaEssaiDecks.js';
const adversaireManaEssai = (deck) => RPG_MANA_ESSAI_DECKS[(RPG_MANA_ESSAI_DECKS.indexOf(deck) + 1) % RPG_MANA_ESSAI_DECKS.length];

const rng = () => 0.5;
const [mono, bi, deux] = RPG_MANA_ESSAI_DECKS;
const nouveau = (joueur = mono, sorcier = adversaireManaEssai(joueur)) => rpgNouveauDuel({
  joueurDeck: joueur.cardIds, sorcierDeck: sorcier.cardIds,
  joueurCouleurs: joueur.elements, sorcierCouleurs: sorcier.elements,
  modeMana: RPG_MODE_MANA_ESSAI, rng,
});
const mulligans = (duel, indices = []) => {
  assert.equal(rpgMulligan(duel, 'joueur', indices, rng).ok, true);
  assert.equal(rpgMulliganSorcier(duel, rng).ok, true);
};

test('paquet vide : fatigue croissante seulement pour la pioche de tour de l’essai', () => {
  const mini = { ...mono, cardIds: Array(3).fill('chien-du-guet') };
  const duel = nouveau(mini, mini);
  mulligans(duel);
  rpgDemarrerManaEssai(duel);
  assert.equal(duel.joueur.deck.length, 0);
  assert.equal(duel.joueur.pv, 25);
  rpgFinDeTour(duel);
  assert.equal(duel.sorcier.fatigue, 1);
  assert.equal(duel.sorcier.pv, 24);
  rpgFinDeTour(duel);
  assert.equal(duel.joueur.fatigue, 1);
  assert.equal(duel.joueur.pv, 24);
  rpgFinDeTour(duel);
  rpgFinDeTour(duel);
  assert.equal(duel.sorcier.fatigue, 2);
  assert.equal(duel.joueur.fatigue, 2);
  assert.equal(duel.joueur.pv, 22);
  assert.equal(rpgVainqueur(duel), null);

  const classique = rpgNouveauDuel({ joueurDeck: mini.cardIds, sorcierDeck: mini.cardIds, rng });
  assert.equal(classique.modeMana, undefined);
  assert.equal(classique.joueur.manaMax, undefined);
  assert.equal(classique.joueur.manaSources, undefined, 'aucun changement des duels classiques');
  rpgFinDeTour(classique);
  rpgFinDeTour(classique);
  assert.equal(classique.joueur.pv, 25);
  assert.equal(classique.sorcier.pv, 25);
});
