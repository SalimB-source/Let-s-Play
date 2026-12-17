import test from 'node:test';
import assert from 'node:assert/strict';
import { cardById } from '../src/games/rpgCards.js';
import { RPG_MODE_MANA_ESSAI } from '../src/games/rpgManaEssai.js';
import { texteActivation } from '../src/games/rpgActivationTexte.js';
import { rpgMobaNotesCarte } from '../src/games/rpgMobaPresentation.js';
import {
  rpgActiverArme,
  rpgArmeCompatible,
  rpgDemarrerManaEssai,
  rpgJouerArme,
  rpgJouerCreature,
  rpgMulligan,
  rpgNouveauDuel,
  rpgPeutActiverArme,
} from '../src/games/rpgDuel.js';
import {
  rpgMobaJouerArme,
  rpgMobaJouerCreature,
  rpgMobaNouveauDuel,
  rpgMobaPlacementCoherent,
} from '../src/games/rpgMobaLocal.js';

function table(moba = false) {
  const deck = Array(30).fill('chien-du-guet');
  const d = (moba ? rpgMobaNouveauDuel : rpgNouveauDuel)({
    joueurDeck: deck,
    sorcierDeck: deck,
    modeMana: RPG_MODE_MANA_ESSAI,
    rng: () => 0.99,
  });
  assert.ok(rpgMulligan(d, 'joueur', []).ok);
  assert.ok(rpgMulligan(d, 'sorcier', []).ok);
  assert.ok(rpgDemarrerManaEssai(d).ok);
  d.numeroTour = 10;
  d.premierTour = false;
  for (const side of ['joueur', 'sorcier']) {
    d[side].or = 100;
    d[side].main = [];
    d[side].manaChoixEnAttente = false;
  }
  return d;
}

function poser(d, side, distance = false) {
  d.tour = side;
  d[side].invocationNormaleJouee = false;
  if (d.moba?.creaturesJouees) d.moba.creaturesJouees[side] = false;
  const id = distance ? 'guetteur-du-beffroi' : 'chien-du-guet';
  d[side].main = [id];
  const r = d.moba
    ? rpgMobaJouerCreature(d, side, id, 'left', 0)
    : rpgJouerCreature(d, side, id, null, { emplacement: distance ? null : 0 });
  assert.ok(r.ok, JSON.stringify(r));
  r.entite.pv = r.entite.pvMax = r.entite.def = 10;
  return r.entite;
}

function equiper(d, side, porteur) {
  d.tour = side;
  d[side].main = ['javelot-du-beffroi'];
  const r = d.moba
    ? rpgMobaJouerArme(d, side, 'javelot-du-beffroi', porteur.id)
    : rpgJouerArme(d, side, 'javelot-du-beffroi', porteur.id);
  assert.ok(r.ok, JSON.stringify(r));
}

test('le Javelot du beffroi est une arme passive À distance, sans activation par tour', () => {
  const c = cardById('javelot-du-beffroi');
  assert.equal(c.kind, 'arme');
  assert.equal(c.cost, 1);
  assert.deepEqual(c.bonus, { atk: 2, def: 0 });
  assert.equal(c.porteeArme, 'distance');
  assert.equal(c.activation, undefined);
  assert.equal(texteActivation(c), null);
  assert.match(c.text, /Arme \(À distance\).*\+2\/\+0/u);
  assert.match(rpgMobaNotesCarte(c).join(' '), /Coûte 1/u);
  assert.equal(rpgArmeCompatible(c, { distance: true }), true);
  assert.equal(rpgArmeCompatible(c, { distance: false }), false);
});

for (const moba of [false, true]) {
  test(`${moba ? 'Conquête' : 'Duel'} : le Javelot équipe le porteur sans effet activable`, () => {
    const d = table(moba);
    const porteur = poser(d, 'joueur', true);
    const attaqueAvant = porteur.atk;
    equiper(d, 'joueur', porteur);

    assert.equal(porteur.arme?.carteId, 'javelot-du-beffroi');
    assert.equal(porteur.atk, attaqueAvant + 2);
    assert.equal(rpgPeutActiverArme(d, 'joueur', porteur.id), false);
    assert.equal(rpgActiverArme(d, 'joueur', porteur.id).raison, 'aucune-activation');
    assert.equal(porteur.atk, attaqueAvant + 2, 'refuser une activation inexistante ne modifie pas l’arme');
    if (moba) assert.ok(rpgMobaPlacementCoherent(d));
  });
}
