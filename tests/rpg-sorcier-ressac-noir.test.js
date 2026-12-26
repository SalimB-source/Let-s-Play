import test from 'node:test';
import assert from 'node:assert/strict';
import { rpgNouveauDuelRiche as rpgNouveauDuel } from './helpers/rpg-duel-or.js';
import { RPG_ELEMENTS, cardById } from '../src/games/rpgCards.js';
import { rpgConditionEmbuscadeRemplie, rpgJouerCreature } from '../src/games/rpgDuel.js';

const id = 'sorcier-du-ressac-noir';
const carte = cardById(id);
function duel() {
  const d = rpgNouveauDuel({ joueurDeck: [], sorcierDeck: [], rng: () => 0.9 });
  for (const cote of ['joueur', 'sorcier']) d[cote].mana = Object.fromEntries(RPG_ELEMENTS.map((element) => [element, 10]));
  return d;
}

test('pendant son propre tour, le Vampire peut être joué normalement sans contrer une créature déjà posée', () => {
  const d = duel(); d.joueur.main.push(id);
  assert.equal(rpgConditionEmbuscadeRemplie(d, 'joueur', carte), true);
  const res = rpgJouerCreature(d, 'joueur', id);
  assert.equal(res.ok, true, res.raison);
  assert.equal(res.contre, undefined);
  assert.equal(d.joueur.creatures[0].carteId, id);
});
