import test from 'node:test';
import assert from 'node:assert/strict';
import { cardById } from '../src/games/rpgCards.js';
import { rpgNouveauDuel, rpgJouerCreature, rpgFinDeTour, rpgActiverCapacite, rpgPeutActiverCapacite, rpgSacrifierCreature } from '../src/games/rpgDuel.js';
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

test('Guetteur : mêmes coût et statistiques, sans activation, récompense d’Heures en or et pioche', () => {
  const c = cardById(id);
  assert.equal(c.activation, undefined);
  assert.deepEqual([c.cost, c.atk, c.def, c.distance], [3, 1, 3, true]);
  assert.equal(c.arrivee.compteurs, 2);
  assert.deepEqual(c.arrivee.effetFinal, [{ type: 'gain-or', amount: 1 }, { type: 'pioche', amount: 1 }]);
  assert.match(c.text, /quand le dernier est retiré, vous gagnez 1 pièce d’or et piochez une carte/);
  assert.doesNotMatch(c.text, /inflige|Rapport du greffier/);
});

for (const mode of ['duel', 'pvp', 'conquete']) for (const side of ['joueur', 'sorcier']) {
  test(`${mode} ${side} : une récompense seulement, après deux débuts de tour du contrôleur`, () => {
    let d = partie(mode, side);
    const presence = d[side].creatures[0].id;
    const orPose = d[side].or;
    const voie = d.moba ? d.moba.lanes.map(l => ({ ...l.hp })) : null;
    assert.equal(d[side].creatures[0].heures.restants, 2);
    assert.equal(d[side].main.length, 0, 'pas de pioche à l’arrivée');
    assert.equal(gainsEffet(d, side).length, 0, 'pas d’or à l’arrivée');
    suivant(d, mode);
    assert.equal(d[side].creatures[0].heures.restants, 2, 'pas de décompte au tour adverse');
    suivant(d, mode);
    assert.equal(d[side].creatures[0].heures.restants, 1);
    assert.equal(d[side].or, orPose + 1, 'revenu normal uniquement');
    assert.equal(d[side].main.length, 1, 'pioche normale uniquement');
    assert.equal(gainsEffet(d, side).length, 0);
    d = JSON.parse(JSON.stringify(d));
    suivant(d, mode); suivant(d, mode);
    assert.equal(d[side].creatures.find(e => e.id === presence).heures, null);
    assert.equal(d[side].or, orPose + 1 + 2 + 1, 'revenus des tours + une pièce de sonnerie');
    assert.equal(d[side].main.length, 3, 'deux pioches normales + une carte de sonnerie');
    assert.deepEqual(gainsEffet(d, side).map(a => a.montant), [1]);
    assert.equal(d[side].pv, 25); assert.equal(d[autre(side)].pv, 25);
    if (d.moba) assert.deepEqual(d.moba.lanes.map(l => l.hp), voie, 'aucun dégât aux voies');
    suivant(d, mode); suivant(d, mode);
    assert.equal(d[side].or, orPose + 1 + 2 + 1 + 1);
    assert.equal(d[side].main.length, 4, 'pas de nouveau bonus au tour suivant');
    assert.equal(gainsEffet(d, side).length, 1);
  });
  test(`${mode} ${side} : l’ancienne activation est refusée sans mutation`, () => {
    const d = partie(mode, side), source = d[side].creatures[0];
    assert.equal(rpgPeutActiverCapacite(d, side, source.id), false);
    if (d.moba) assert.deepEqual(rpgMobaChoixActivation(d, side, source.id), []);
    const avant = JSON.stringify(d);
    const r = d.moba ? rpgMobaActiverCapacite(d, side, source.id, { cibleId: null }) : mode === 'pvp'
      ? rpgPvpAppliquer(d, side, { type: 'activer', entiteId: source.id }) : rpgActiverCapacite(d, side, source.id);
    assert.equal(r.ok, false);
    assert.equal(JSON.stringify(d), avant);
  });
  test(`${mode} ${side} : une sauvegarde avec l’ancien effet de dégâts utilise la nouvelle sonnerie`, () => {
    let d = partie(mode, side);
    d[side].creatures[0].heures = { restants: 1, effet: [{ type: 'degats', amount: 2, cible: 'sorcier' }, { type: 'pioche', amount: 1 }] };
    d = JSON.parse(JSON.stringify(d));
    const voiesAvant = d.moba?.lanes.map(l => ({ ...l.hp }));
    suivant(d, mode); suivant(d, mode);
    assert.equal(d[side].main.length, 2);
    assert.deepEqual(gainsEffet(d, side).map(a => a.montant), [1]);
    assert.equal(d[autre(side)].pv, 25);
    assert.equal(d.moba?.winner ?? null, null);
    if (d.moba) assert.deepEqual(d.moba.lanes.map(l => l.hp), voiesAvant);
  });
  test(`${mode} ${side} : quitter le jeu avant la dernière Heure ne donne pas la récompense`, () => {
    const d = partie(mode, side);
    const source = d[side].creatures[0]; source.heures.restants = 1;
    assert.ok(rpgSacrifierCreature(d, side, source.id).ok);
    suivant(d, mode); suivant(d, mode);
    assert.equal(d[side].main.length, 1, 'pioche normale seulement');
    assert.equal(gainsEffet(d, side).length, 0);
  });
}
