/**
 * **Le tour de l'arrivée.** Une créature posée frappe tout de suite, de la
 * case où elle arrive : le mal d'invocation ne lui ferme plus que le pas.
 * Elle se déplace au tour suivant de son camp — sauf Rapidité, imprimée ou
 * accordée, qui lui rend la case immédiatement.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { RPG_MODE_MANA_ESSAI } from '../src/games/rpgManaEssai.js';
import { rpgDemarrerManaEssai, rpgFinDeTour, rpgMulligan, rpgJouerCreature, rpgPeutAttaquer } from '../src/games/rpgDuel.js';
import { rpgSouffreMalInvocation } from '../src/games/rpgStatutsCreature.js';
import { rpgMobaJouerCreature, rpgMobaTerminerTour, rpgMobaPasserFinDeTour, rpgMobaPeutEmbuscade } from '../src/games/rpgMobaLocal.js';
import { rpgNouveauDuel, rpgMobaNouveauDuel } from './helpers/rpg-duel-or.js';

function commencer(moba = false, pvp = false, lignes = false) {
  const deck = Array(30).fill('chien-du-guet');
  const options = { joueurDeck: deck, sorcierDeck: deck, modeMana: RPG_MODE_MANA_ESSAI, pvp, rng: () => .5 };
  if (lignes) options.lignes = true;
  const d = moba ? rpgMobaNouveauDuel(options) : rpgNouveauDuel(options);
  assert.ok(rpgMulligan(d, 'joueur', []).ok && rpgMulligan(d, 'sorcier', []).ok && rpgDemarrerManaEssai(d).ok);
  return d;
}
function poser(d, side, id, slot = 0) {
  d[side].main = [id];
  const r = d.moba ? rpgMobaJouerCreature(d, side, id, 'left', slot) : rpgJouerCreature(d, side, id);
  assert.ok(r.ok, JSON.stringify(r)); return r.entite;
}
function passer(d) { const avant = d.tour; rpgFinDeTour(d); assert.notEqual(d.tour, avant); }

for (const side of ['joueur', 'sorcier']) test(`MOBA : Invocation spéciale de ${side} avec Rapidité à son tour`, () => {
  const d = commencer(true); const actif = side === 'joueur' ? 'sorcier' : 'joueur';
  if (actif === 'sorcier') passer(d);
  const adversaire = poser(d, actif, 'chien-du-guet'); adversaire.pv--;
  d[side].main = ['fennec-des-decombres'];
  assert.ok(rpgMobaTerminerTour(d, actif).ok);
  assert.equal(rpgMobaPeutEmbuscade(d, side, 'fennec-des-decombres'), false);
  assert.equal(rpgMobaJouerCreature(d, side, 'fennec-des-decombres', 'left', 0).raison, 'pas-votre-tour');
  assert.ok(rpgMobaPasserFinDeTour(d, side).ok); assert.equal(d.tour, side);
  const r = rpgMobaJouerCreature(d, side, 'fennec-des-decombres', 'left', 0); assert.ok(r.ok, JSON.stringify(r));
  assert.equal(r.entite.rapidite, true); assert.equal(rpgSouffreMalInvocation(r.entite), false);
  assert.equal(rpgPeutAttaquer(r.entite), true);
});
