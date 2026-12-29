import test from 'node:test';
import assert from 'node:assert/strict';
import { cardById } from '../src/games/rpgCards.js';
import { rpgNouveauDuel, rpgJouerCreature, rpgFinDeTour, rpgActiverCapacite, rpgPeutActiverCapacite } from '../src/games/rpgDuel.js';
import { rpgPvpAppliquer } from '../src/games/rpgPvp.js';
import { rpgMobaNouveauDuel, rpgMobaJouerCreature, rpgMobaTerminerTour, rpgMobaPasserFinDeTour, rpgMobaActiverCapacite, rpgMobaChoixActivation, rpgMobaPlacementCoherent } from '../src/games/rpgMobaLocal.js';

const id = 'guetteur-du-beffroi';
const autre = side => side === 'joueur' ? 'sorcier' : 'joueur';
function partie(mode, side) {
  const d = (mode === 'conquete' ? rpgMobaNouveauDuel : rpgNouveauDuel)({ joueurDeck: [], sorcierDeck: [], modeMana: 'essai', pvp: mode === 'pvp', joueurCouleurs: ['sable'], sorcierCouleurs: ['sable'], rng: () => .99 });
  Object.assign(d, { tour: side, phase: 'principale', numeroTour: 10, premierTour: false, manaEssaiDemarre: true, mulliganFait: { joueur: true, sorcier: true } });
  for (const camp of [d.joueur, d.sorcier]) Object.assign(camp, { or: 10, toursRevenuOr: 0, manaChoixEnAttente: false, main: [], deck: Array(20).fill('chien-du-guet') });
  d[side].main = [id];
  const r = mode === 'conquete' ? rpgMobaJouerCreature(d, side, id, 'left', 0) : mode === 'pvp'
    ? rpgPvpAppliquer(d, side, { type: 'jouer-carte', carteId: id }) : rpgJouerCreature(d, side, id);
  assert.ok(r.ok, JSON.stringify(r));
  return d;
}
function suivant(d, mode) {
  const side = d.tour;
  if (mode === 'conquete') {
    assert.ok(rpgMobaTerminerTour(d, side).ok);
    assert.ok(rpgMobaPasserFinDeTour(d, autre(side)).ok);
    assert.ok(rpgMobaPlacementCoherent(d));
  } else if (mode === 'pvp') {
    const r = rpgPvpAppliquer(d, side, { type: 'fin-de-tour' });
    assert.ok(r.ok, JSON.stringify(r));
    if (r.reponseEnAttente) assert.ok(rpgPvpAppliquer(d, autre(side), { type: 'passer-fin-de-tour' }).ok);
  } else rpgFinDeTour(d);
  assert.equal(d.tour, autre(side));
}
const gainsEffet = (d, side) => (d.animationsOr ?? []).filter(a => a.cote === side && a.cause === 'effet');

test('Guetteur : mêmes statistiques, sans Heures, activation de pioche unique', () => {
  const c = cardById(id);
  assert.deepEqual([c.cost, c.atk, c.def, c.distance], [3, 1, 3, true]);
  assert.equal(c.arrivee, undefined);
  assert.deepEqual(c.activation.effet, { type: 'pioche', amount: 1 });
  assert.match(c.text, /piochez une carte/);
  assert.doesNotMatch(c.text, /Heures|compteurs|or/);
});

for (const mode of ['duel', 'pvp', 'conquete']) for (const side of ['joueur', 'sorcier']) {
  test(`${mode} ${side} : sans marqueurs ni récompense automatique après plusieurs tours`, () => {
    let d = partie(mode, side);
    assert.equal(d[side].creatures[0].heures, null);
    assert.equal(d[side].main.length, 0);
    for (let i = 0; i < 3; i++) {
      suivant(d, mode); suivant(d, mode);
      d = JSON.parse(JSON.stringify(d));
      assert.equal(d[side].creatures[0].heures, null);
      assert.equal(d[side].main.length, i + 1, 'uniquement la pioche normale');
      assert.equal(gainsEffet(d, side).length, 0);
    }
  });
  test(`${mode} ${side} : pioche une seule carte, puis recharge normale de trois tours`, () => {
    const d = partie(mode, side), source = d[side].creatures[0];
    assert.equal(rpgPeutActiverCapacite(d, side, source.id), false, 'pas au tour d’arrivée');
    suivant(d, mode); suivant(d, mode);
    assert.equal(rpgPeutActiverCapacite(d, side, source.id), true);
    if (d.moba) assert.deepEqual(rpgMobaChoixActivation(d, side, source.id), [{ cibleId: null }]);
    const avant = d[side].main.length, deckAvant = d[side].deck.length, orAvant = d[side].or;
    const r = d.moba ? rpgMobaActiverCapacite(d, side, source.id, { cibleId: null }) : mode === 'pvp'
      ? rpgPvpAppliquer(d, side, { type: 'activer', entiteId: source.id }) : rpgActiverCapacite(d, side, source.id);
    assert.ok(r.ok, JSON.stringify(r));
    assert.equal(d[side].main.length, avant + 1);
    assert.equal(d[side].deck.length, deckAvant - 1);
    assert.equal(d[side].or, orAvant);
    assert.equal(source.activationRechargeToursRestants, 3);
    assert.equal(rpgPeutActiverCapacite(d, side, source.id), false);
    for (let tour = 0; tour < 2; tour += 1) {
      suivant(d, mode); suivant(d, mode);
      assert.equal(rpgPeutActiverCapacite(d, side, source.id), false);
    }
    suivant(d, mode); suivant(d, mode);
    assert.equal(rpgPeutActiverCapacite(d, side, source.id), true);
  });
  for (const effet of [
    [{ type: 'gain-or', amount: 1 }, { type: 'pioche', amount: 1 }],
    [{ type: 'degats', amount: 2, cible: 'sorcier' }, { type: 'pioche', amount: 1 }],
  ]) test(`${mode} ${side} : anciens marqueurs sauvegardés ignorés (${effet[0].type})`, () => {
    let d = partie(mode, side);
    d[side].creatures[0].heures = { restants: 1, effet };
    d = JSON.parse(JSON.stringify(d));
    const voiesAvant = d.moba?.lanes.map(l => ({ ...l.hp }));
    suivant(d, mode); suivant(d, mode);
    assert.equal(d[side].creatures[0].heures, null);
    assert.equal(d[side].main.length, 1, 'pioche normale seulement');
    assert.equal(gainsEffet(d, side).length, 0);
    assert.equal(d[autre(side)].pv, 25);
    if (d.moba) assert.deepEqual(d.moba.lanes.map(l => l.hp), voiesAvant);
  });
}
