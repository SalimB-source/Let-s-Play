import test from 'node:test';
import assert from 'node:assert/strict';
import { cardById } from '../src/games/rpgCards.js';
import { rpgNouveauDuel, rpgJouerCreature, rpgBlesserCreature } from '../src/games/rpgDuel.js';
import { rpgMobaNouveauDuel, rpgMobaJouerCreature } from '../src/games/rpgMobaLocal.js';

function partie(mode) {
  const d = (mode === 'conquete' ? rpgMobaNouveauDuel : rpgNouveauDuel)({ joueurDeck: [], sorcierDeck: [], joueurCouleurs: ['sable', 'tenebres'], sorcierCouleurs: ['sable', 'tenebres'], pvp: true, modeMana: 'essai', rng: () => .99 });
  Object.assign(d, { phase: 'principale', numeroTour: 10, premierTour: false, manaEssaiDemarre: true, mulliganFait: { joueur: true, sorcier: true } });
  for (const side of ['joueur', 'sorcier']) Object.assign(d[side], { or: 100, main: [], deck: [], manaChoixEnAttente: false });
  return d;
}
function poser(d, side, id) {
  d.tour = side; d[side].main.push(id);
  const r = d.moba ? rpgMobaJouerCreature(d, side, id, 'left', 0) : rpgJouerCreature(d, side, id);
  assert.ok(r.ok, JSON.stringify(r)); return r.entite;
}

test('les douze sorts de zone coûtent un or supplémentaire, sans augmenter les destructions ciblées', () => {
  const couts = { 'tempete-de-sable': 5, 'nuage-de-cendres': 5, 'vent-rouge': 4, 'brume-du-fjord': 3,
    'hurlement-du-blizzard': 5, verglas: 6, embuscade: 4, 'grand-hiver': 3,
    'tempete-de-foudre-et-de-givre': 6, 'neige-noire': 5, 'ressac-de-la-lune-noire': 7, 'la-derniere-pesee': 8,
    'chute-des-cieux': 2, 'effacement-des-faibles': 3, 'le-jugement-des-colosses': 5 };
  for (const [id, cout] of Object.entries(couts)) assert.equal(cardById(id).cost, cout, id);
});

test('les dégâts mortels ne remboursent pas, même infligés par une magie', () => {
  const d = partie('duel'), cible = poser(d, 'sorcier', 'chien-du-guet'), avant = d.sorcier.or;
  rpgBlesserCreature(d, 'sorcier', cible.id, 99, 'braise', null, 'magie', 'feux-de-kitsune', null, 'joueur');
  assert.ok(!d.sorcier.creatures.includes(cible)); assert.equal(d.sorcier.or, avant);
});
