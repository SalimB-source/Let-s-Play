/** Le ninja samouraï des toits — le combattant de mêlée du set.
 *
 *  2/1 pour 2, « Mêlée », Braise, Harakiri 1. Il s'invoque **sans
 *  consommer l'invocation normale** (Invocation spéciale) dès que l'adversaire
 *  tient la table — `conditionEmbuscade: 'adversaire-a-une-creature'`, registre
 *  `MOBA_EMBUSCADES_IMPRIMEES`. Sans créature en face, il s'invoque
 *  normalement, pendant son propre tour.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { rpgNouveauDuelRiche as rpgNouveauDuel } from './helpers/rpg-duel-or.js';
import { RPG_SOLEIL_ROUGE_CARDS, RPG_SOLEIL_ROUGE_SET_ID } from '../src/games/rpgSoleilRouge.js';
import { RPG_DUEL_CARDS, RPG_ELEMENTS, cardById, cardColors, cardArtId } from '../src/games/rpgCards.js';
import { COLLECTION_DEPART } from '../src/games/rpgCollection.js';
import { rpgJouerCreature } from '../src/games/rpgDuel.js';

const ID = 'ninja-samourai-des-toits';

/** Un duel prêt à poser : mana plein, phase principale, tour du joueur. */
function partie({ creatureAdverse = false, invocationJouee = false } = {}) {
  const duel = rpgNouveauDuel({ joueurDeck: [], sorcierDeck: [], rng: () => 0.9 });
  for (const cote of ['joueur', 'sorcier']) {
    duel[cote].mana = Object.fromEntries(RPG_ELEMENTS.map((element) => [element, 40]));
  }
  duel.moba = false;
  duel.lignes = false;
  duel.tour = 'joueur';
  duel.phase = 'principale';
  duel.joueur.invocationNormaleJouee = invocationJouee;
  if (creatureAdverse) {
    duel.tour = 'sorcier';
    duel.sorcier.main.push('viking-des-neiges');
    assert.equal(rpgJouerCreature(duel, 'sorcier', 'viking-des-neiges').ok, true);
    duel.tour = 'joueur';
  }
  duel.joueur.main.push(ID);
  return duel;
}

test('la carte appartient au Serment du Soleil rouge, en Braise seule', () => {
  const carte = cardById(ID);
  assert.equal(carte.set, RPG_SOLEIL_ROUGE_SET_ID);
  assert.deepEqual(cardColors(ID), ['braise']);
  assert.ok(RPG_SOLEIL_ROUGE_CARDS.some((candidate) => candidate.id === ID));
  assert.ok(RPG_DUEL_CARDS.some((candidate) => candidate.id === ID));
  assert.ok(COLLECTION_DEPART.includes(ID), 'inhabituelle : offerte dans la dotation');
  assert.equal(cardArtId(carte), ID);
});

test('avec une créature en face, il entre sans consommer l’invocation normale', () => {
  const duel = partie({ creatureAdverse: true, invocationJouee: true });
  const res = rpgJouerCreature(duel, 'joueur', ID);
  assert.equal(res.ok, true, res.raison);
  assert.deepEqual([res.entite.atk, res.entite.pv, res.entite.distance], [2, 1, false]);
});
