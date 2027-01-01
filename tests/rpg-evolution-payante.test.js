import test from 'node:test';
import assert from 'node:assert/strict';
import { cardById } from '../src/games/rpgCards.js';
import { rpgCarteEvolution, rpgPrixEvolution, RPG_PRIX_EVOLUTION } from '../src/games/rpgEvolution.js';
import {
  rpgNouveauDuel, rpgJouerCreature, rpgFinDeTour, rpgEvoluerCreature, rpgRefusEvoluerCreature,
  rpgEvoluerCreatureIA, rpgEvoluerCreatures,
} from '../src/games/rpgDuel.js';
import { rpgPvpAppliquer } from '../src/games/rpgPvp.js';

const ID = 'salem';
const autre = (s) => (s === 'joueur' ? 'sorcier' : 'joueur');

function partie({ pvp = false, or = 10 } = {}) {
  const deck = Array(30).fill(ID);
  const d = rpgNouveauDuel({ joueurDeck: deck, sorcierDeck: deck, joueurCouleurs: ['sable'], sorcierCouleurs: ['sable'], modeMana: 'essai', pvp, rng: () => 0.99 });
  Object.assign(d, { premierTour: false, numeroTour: 10, phase: 'principale', manaEssaiDemarre: true, mulliganFait: { joueur: true, sorcier: true } });
  for (const s of ['joueur', 'sorcier']) Object.assign(d[s], { main: [], or, manaChoixEnAttente: false });
  return d;
}
function poser(d, side, id = ID) {
  d.tour = side; d.phase = 'principale';
  d[side].main.push(id); d[side].invocationNormaleJouee = false;
  const r = rpgJouerCreature(d, side, id, null, { emplacement: 0 });
  assert.ok(r.ok, JSON.stringify(r));
  return r.entite;
}
function cycle(d, side) {
  d.tour = side; d.phase = 'principale';
  rpgFinDeTour(d); rpgFinDeTour(d);
  assert.equal(d.tour, side);
}

test('le prix est 1 or pour le niveau 2 puis 2 or pour le niveau 3', () => {
  assert.deepEqual(RPG_PRIX_EVOLUTION, { 2: 1, 3: 2 });
  const carte = cardById(ID);
  assert.equal(rpgPrixEvolution(carte, { niveauEvolution: 1 }), 1);
  assert.equal(rpgPrixEvolution(carte, { niveauEvolution: 2 }), 2);
  assert.equal(rpgPrixEvolution(carte, { niveauEvolution: 3 }), null);
  assert.equal(rpgPrixEvolution(cardById('chien-du-guet'), { niveauEvolution: 1 }), null, 'sans évolution, pas de prix');
});

test('monter de niveau n’est plus automatique : il faut payer', () => {
  const d = partie(); const n = poser(d, 'joueur');
  cycle(d, 'joueur'); cycle(d, 'joueur');
  assert.equal(n.niveauEvolution, 1, 'aucune montée sans paiement');
  d.joueur.or = 0;
  assert.equal(rpgRefusEvoluerCreature(d, 'joueur', n.id), 'or');
  assert.equal(rpgEvoluerCreature(d, 'joueur', n.id).raison, 'or');
  assert.equal(n.niveauEvolution, 1);
  d.joueur.or = 1;
  const res = rpgEvoluerCreature(d, 'joueur', n.id);
  assert.deepEqual(res, { ok: true, niveau: 2, prix: 1 });
  assert.equal(d.joueur.or, 0, '1 pièce payée pour le niveau 2');
  assert.equal(n.niveauEvolution, 2);
  d.joueur.or = 1;
  assert.equal(rpgRefusEvoluerCreature(d, 'joueur', n.id), 'or', 'le niveau 3 coûte 2 or');
  d.joueur.or = 2;
  const res3 = rpgEvoluerCreature(d, 'joueur', n.id);
  assert.deepEqual(res3, { ok: true, niveau: 3, prix: 2 });
  assert.equal(d.joueur.or, 0, '2 pièces payées pour le niveau 3');
  assert.equal(rpgRefusEvoluerCreature(d, 'joueur', n.id), 'niveau-max');
});

test('avec 3 pièces, la créature atteint le niveau 3 dans le même tour', () => {
  const d = partie(); const n = poser(d, 'joueur'); d.joueur.or = 3;
  assert.ok(rpgEvoluerCreature(d, 'joueur', n.id).ok);
  assert.equal(d.joueur.or, 2);
  assert.ok(rpgEvoluerCreature(d, 'joueur', n.id).ok);
  assert.equal(d.joueur.or, 0);
  assert.equal(n.niveauEvolution, 3);
  assert.equal(rpgRefusEvoluerCreature(d, 'joueur', n.id), 'niveau-max');
});

test('la montée payée applique les stats et l’effet du niveau, une seule fois', () => {
  const d = partie(); const n = poser(d, 'joueur'); d.joueur.or = 10;
  assert.deepEqual([n.atk, n.pv, n.pvMax], [1, 2, 2]);
  rpgEvoluerCreature(d, 'joueur', n.id);
  assert.deepEqual([n.atk, n.pv, n.pvMax], [2, 3, 3]);
  // Le Rempart : Bouclier personnel au N2, Bouclier collectif au N3.
  const r = partie(); const rempart = poser(r, 'joueur', 'rempart-des-sables-eternels');
  const allie = poser(r, 'joueur', 'chien-du-guet');
  r.joueur.or = 10;
  rpgEvoluerCreature(r, 'joueur', rempart.id);
  assert.equal(rempart.bouclier, 1, 'Bouclier personnel au N2');
  assert.equal(allie.bouclier, 0);
  cycle(r, 'joueur'); r.joueur.or = 10;
  rpgEvoluerCreature(r, 'joueur', rempart.id);
  assert.equal(rempart.bouclier, 1); assert.equal(allie.bouclier, 1, 'Bouclier collectif au N3');
});

test('le silence bloque l’évolution payante', () => {
  const d = partie(); const n = poser(d, 'joueur'); d.joueur.or = 10; n.silence = true;
  assert.equal(rpgRefusEvoluerCreature(d, 'joueur', n.id), 'silence');
  assert.equal(rpgEvoluerCreature(d, 'joueur', n.id).raison, 'silence');
});

test('PvP : l’intention « evoluer » paie et fait monter la créature', () => {
  const d = partie({ pvp: true }); const n = poser(d, 'joueur'); d.joueur.or = 3;
  d.tour = 'joueur'; d.phase = 'principale';
  const avant = d.joueur.or;
  const res = rpgPvpAppliquer(d, 'joueur', { type: 'evoluer', entiteId: n.id });
  assert.ok(res.ok, JSON.stringify(res));
  assert.equal(n.niveauEvolution, 2);
  assert.equal(d.joueur.or, avant - 1);
});

test('l’IA du sorcier paie elle aussi ses montées', () => {
  const d = partie(); const n = poser(d, 'sorcier');
  d.tour = 'sorcier'; d.phase = 'principale'; d.sorcier.or = 3;
  const res = rpgEvoluerCreatureIA(d, 'sorcier');
  assert.ok(res.ok, JSON.stringify(res));
  assert.equal(n.niveauEvolution, 2);
  assert.equal(d.sorcier.or, 2);
  d.sorcier.or = 0;
  assert.equal(rpgEvoluerCreatureIA(d, 'sorcier').ok, false, 'sans or, l’IA n’évolue pas');
});

test('rpgEvoluerCreatures paie chaque créature qui peut encore monter', () => {
  const d = partie(); const a = poser(d, 'joueur'); d.joueur.main.push(ID);
  const b = rpgJouerCreature(d, 'joueur', ID, null, { emplacement: 1 }).entite;
  d.joueur.or = 10;
  assert.equal(rpgEvoluerCreatures(d, 'joueur'), 4, 'deux créatures, deux niveaux chacune');
  assert.deepEqual([a.niveauEvolution, b.niveauEvolution], [3, 3]);
  assert.equal(d.joueur.or, 4, '6 pièces dépensées : 1 + 2 par créature');
});

test('la carte écrite annonce 1 or puis 2 or, et plus la montée automatique', () => {
  for (const id of ['salem', 'rempart-des-sables-eternels', 'sentinelle-des-sables', 'mousse-des-galiotes']) {
    const carte = cardById(id);
    assert.match(carte.text, /1 or pour le niveau 2, 2 or pour le niveau 3/u, id);
    assert.doesNotMatch(carte.text, /Au début de chacun de vos tours, gagne un niveau/u, id);
  }
});
