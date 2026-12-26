import test from 'node:test';
import assert from 'node:assert/strict';
import { cardById, cardHasPrintedType, RPG_ELEMENTS } from '../src/games/rpgCards.js';
import { COLLECTION_DEPART } from '../src/games/rpgCollection.js';
import { rpgDeclarerAttaqueIndividuelleClassique, rpgResoudreAttaqueIndividuelleClassique } from '../src/games/rpgCombatIndividuelClassique.js';
import { rpgNouveauDuelAvance as rpgNouveauDuel } from './helpers/rpg-duel-or.js';
import { rpgJouerCreaturePrete as rpgJouerCreature } from './helpers/rpg-scene.js';

test('deux Vikings neige disponibles en collection avec leurs caractéristiques', () => {
  const v = cardById('viking-des-neiges'), a = cardById('archere-viking-du-givre');
  assert.deepEqual([v.cost, v.atk, v.def, v.element, v.text], [1, 2, 1, 'neige', '']);
  assert.deepEqual([a.cost, a.atk, a.def, a.element, a.gelCombatChance, a.coupRapide], [4, 2, 5, 'neige', 0.16, undefined]);
  for (const c of [v, a]) { assert.ok(cardHasPrintedType(c, 'viking')); assert.ok(COLLECTION_DEPART.includes(c.id)); }
  for (const prop of ['arrivee', 'combat', 'destruction', 'rapidite', 'coupRapide', 'gelCombatChance']) assert.equal(v[prop], undefined);
});
function scene(rng, archerSide = 'joueur', bouclier = false) {
  const d = rpgNouveauDuel({ joueurDeck: [], sorcierDeck: [], rng: () => rng });
  for (const side of ['joueur', 'sorcier']) d[side].mana = Object.fromEntries(RPG_ELEMENTS.map(e => [e, 40]));
  const other = archerSide === 'joueur' ? 'sorcier' : 'joueur';
  function pose(side, id) { d[side].main.push(id); const r = rpgJouerCreature(d, side, id); assert.ok(r.ok); return r.entite; }
  const a = pose(archerSide, 'archere-viking-du-givre'), b = pose(other, 'chien-du-guet');
  b.pv = b.pvMax = b.def = 20;
  if (bouclier) b.bouclier = 1;
  d.tour = other; b.ready = true;
  assert.ok(rpgDeclarerAttaqueIndividuelleClassique(d, other, b.id, a.id).ok);
  assert.ok(rpgResoudreAttaqueIndividuelleClassique(d, other).ok);
  return {a,b};
}
test('gel de combat : seuil strict à 16 % pour les deux camps', () => {
  for (const side of ['joueur', 'sorcier']) {
    assert.ok(scene(0.159, side).b.gelToursRestants > 0);
    assert.equal(scene(0.16, side).b.gelToursRestants, 0);
  }
});
test('le bouclier adverse bloque le gel de l’archère', () => {
  const {b} = scene(0, 'joueur', true); assert.equal(b.bouclier, 0); assert.equal(b.gelToursRestants, 0);
});
