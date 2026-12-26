import test from 'node:test';
import assert from 'node:assert/strict';
import { rpgMobaNouveauDuelRiche as rpgMobaNouveauDuel } from './helpers/rpg-duel-or.js';
import { rpgMulligan, rpgDemarrerManaEssai } from '../src/games/rpgDuel.js';
import { rpgMobaJouerCreature } from '../src/games/rpgMobaLocal.js';

function partie() {
  const deck = Array(12).fill('ashigaru-des-braises');
  const duel = rpgMobaNouveauDuel({ joueurDeck: deck, sorcierDeck: deck, rng: () => 0.5 });
  for (const lane of duel.moba.lanes) if (lane.id !== 'center') lane.hp = { joueur: 10, sorcier: 10 };
  assert.equal(rpgMulligan(duel, 'joueur', []).ok, true);
  assert.equal(rpgMulligan(duel, 'sorcier', []).ok, true);
  assert.equal(rpgDemarrerManaEssai(duel).ok, true);
  duel.joueur.mana.braise = 20;
  duel.joueur.mana.neige = 20;
  duel.joueur.mana.sable = 20;
  return duel;
}

/** Scène préparée : plusieurs créatures d'un même camp sur le plateau, alors
 * que la règle n'autorise qu'une invocation normale par camp et par tour. */
function quotaLibre(duel, cote) {
  if (duel.moba) duel.moba.creaturesJouees[cote] = false; else duel[cote].invocationNormaleJouee = false;
}

test('la Compagnie d’une créature ne compte que ses alliés de sa voie', () => {
  const duel = partie();
  duel.joueur.main.push('eirik-du-premier-serment', 'viking-des-neiges', 'viking-des-neiges');
  const result = rpgMobaJouerCreature(duel, 'joueur', 'eirik-du-premier-serment', 'left', 0);
  assert.equal(result.ok, true, JSON.stringify(result));
  const source = result.entite;
  const baseAtk = source.atk;
  quotaLibre(duel, 'joueur');
  assert.equal(rpgMobaJouerCreature(duel, 'joueur', 'viking-des-neiges', 'right', 0).ok, true);
  assert.equal(source.atk, baseAtk);
  quotaLibre(duel, 'joueur');
  assert.equal(rpgMobaJouerCreature(duel, 'joueur', 'viking-des-neiges', 'left', 1).ok, true);
  assert.equal(source.atk, baseAtk + 1);
});
