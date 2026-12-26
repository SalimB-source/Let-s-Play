import test from 'node:test';
import assert from 'node:assert/strict';
import { rpgNouveauDuelRiche as rpgNouveauDuel } from './helpers/rpg-duel-or.js';
import { rpgJouerCreature, rpgJouerArme, rpgFinDeTour } from '../src/games/rpgDuel.js';
import { armeById } from '../src/games/rpgCards.js';

/** Scène préparée : la règle n'autorise qu'une invocation normale par camp et
 * par tour, mais un test qui installe un plateau en pose plusieurs. */
function quotaLibre(duel, cote) {
  if (duel?.moba) duel.moba.creaturesJouees[cote] = false;
  else if (duel?.[cote]) duel[cote].invocationNormaleJouee = false;
}

const mana = (d, side) => { d[side].mana = { sable: 20, eau: 20, neige: 20, braise: 20, tenebres: 20 }; };
function poser(d, side, id) { mana(d, side); d[side].main.push(id); quotaLibre(d, side); const r = rpgJouerCreature(d, side, id); assert.equal(r.ok, true); return r.entite; }
function equiper(d, side, unit, id) { mana(d, side); d[side].main.push(id); assert.equal(rpgJouerArme(d, side, id, unit.id).ok, true); }
test('le Bâton ne crée aucun jeton si les cinq places sont occupées', () => {
  const d = rpgNouveauDuel({ joueurDeck: [], sorcierDeck: [] });
  const units = Array.from({ length: 5 }, () => poser(d, 'joueur', 'chien-du-guet'));
  equiper(d, 'joueur', units[0], 'baton-des-citernes');
  assert.equal(d.joueur.creatures.length, 5);
  assert.equal(armeById('baton-des-citernes').activation, undefined);
  rpgFinDeTour(d);
  assert.equal(d.joueur.creatures.length, 5);
});

test('le Javelot conserve son bonus, sans gel ni Attaque ciblée, sans effet activé', () => {
  const carte = armeById('javelot-du-beffroi');
  assert.deepEqual(carte.bonus, { atk: 2, def: 0 });
  assert.equal(carte.donne?.coupRapide, undefined);
  assert.equal(carte.porteurAvantDegats, undefined);
  assert.doesNotMatch(carte.text, /gel/i);
  assert.equal(carte.activation, undefined);
});
