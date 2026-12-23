import test from 'node:test';
import assert from 'node:assert/strict';
import { cardById } from '../src/games/rpgCards.js';
import { texteActivation } from '../src/games/rpgActivationTexte.js';
import { rpgNouveauDuel, rpgJouerCreature, rpgActiverCapacite, rpgCiblesActivationLegales, rpgPeutAttaquer, rpgFinDeTour, rpgResoudreEffetCreatureEnAttente, rpgActiverEffetReponse } from '../src/games/rpgDuel.js';
import { rpgPvpAppliquer } from '../src/games/rpgPvp.js';
import { rpgMobaNouveauDuel, rpgMobaJouerCreature, rpgMobaActiverCapacite, rpgMobaChoixActivation, rpgMobaPlacementCoherent } from '../src/games/rpgMobaLocal.js';
import { rendreEffetsRetires } from './fixtures/effetsRetires.js';

// Mécaniques du moteur vérifiées avec les effets que ces créatures portaient.
rendreEffetsRetires('vipere-de-verre');

const ID = 'archere-des-remparts-d-ocre';
const autre = side => side === 'joueur' ? 'sorcier' : 'joueur';
function scene(mode, side) {
  const moba = mode === 'Conquête';
  const d = (moba ? rpgMobaNouveauDuel : rpgNouveauDuel)({ joueurDeck: [], sorcierDeck: [], joueurCouleurs: ['sable'], sorcierCouleurs: ['sable'], lignes: !moba, modeMana: 'essai', pvp: mode === 'PvP', rng: () => .99 });
  Object.assign(d, { numeroTour: 10, premierTour: false, manaEssaiDemarre: true, phase: 'principale', mulliganFait: { joueur: true, sorcier: true } });
  for (const camp of ['joueur', 'sorcier']) Object.assign(d[camp], { main: [], or: 100, manaChoixEnAttente: null });
  const poser = (camp, id, slot) => {
    d.tour = camp; Object.assign(d[camp], { main: [id], invocationNormaleJouee: false });
    if (moba) d.moba.creaturesJouees[camp] = false;
    const r = moba ? rpgMobaJouerCreature(d, camp, id, slot === 4 ? 'left' : 'right', 0) : rpgJouerCreature(d, camp, id, null, { emplacement: slot });
    assert.ok(r.ok, JSON.stringify(r)); Object.assign(r.entite, { ready: true, malInvocation: false }); return r.entite;
  };
  const a = poser(side, ID, 4), b = poser(autre(side), 'sonneur-fele', 6);
  Object.assign(b, { pv: 8, pvMax: 8, def: 8 }); d.tour = side;
  const jouer = (cibleId = b.id) => moba ? rpgMobaActiverCapacite(d, side, a.id, { cibleId })
    : mode === 'PvP' ? rpgPvpAppliquer(d, side, { type: 'activer', capacite: true, entiteId: a.id, cibleId })
      : rpgActiverCapacite(d, side, a.id, cibleId);
  return { d, a, b, jouer };
}

test('Tir des remparts conserve ses 2 dégâts et sa cible À distance, et ajoute l’étourdissement', () => {
  const c = cardById(ID);
  assert.deepEqual([c.cost, c.atk, Boolean(c.defenseur), c.distance], [3, 2, false, true]);
  assert.equal(c.activation.effet.amount, 2); assert.equal(c.activation.effet.distanceSeulement, true);
  assert.equal(c.activation.effet.etourdissement, true);
  assert.match(texteActivation(c), /Recharge pendant deux tours de son camp\./);
  assert.match(texteActivation(c), /2 dégâts.*À distance ciblée.*étourdit.*fin de son prochain tour/);
});
for (const mode of ['Duel', 'PvP', 'Conquête']) for (const side of ['joueur', 'sorcier']) {
  const nom = `${mode} ${side}`;
  test(`${nom} : 2 dégâts puis étourdissement sur un tireur, même dans une autre colonne/voie`, () => {
    const { d, a, b, jouer } = scene(mode, side);
    assert.ok(rpgCiblesActivationLegales(d, side, a.id).includes(b.id));
    if (d.moba) assert.ok(rpgMobaChoixActivation(d, side, a.id).some(c => c.cibleId === b.id));
    assert.ok(jouer().ok); assert.equal(b.pv, 6); assert.equal(b.etourdissementToursRestants, 1);
    assert.equal(rpgPeutAttaquer(b), false); assert.equal(a.activationUtiliseeMatch, true);
    assert.equal(jouer().ok, false);
    if (d.moba) assert.ok(rpgMobaPlacementCoherent(d));
  });
  test(`${nom} : ne permet toujours pas de viser une mêlée`, () => {
    const { d, a, b, jouer } = scene(mode, side); b.distance = false;
    assert.ok(!rpgCiblesActivationLegales(d, side, a.id).includes(b.id));
    assert.equal(jouer().ok, false); assert.equal(b.pv, 8); assert.equal(Boolean(a.activationUtiliseeMatch), false);
  });
  for (const defense of ['bouclier', 'esquive']) test(`${nom} : ${defense} bloque aussi l’étourdissement`, () => {
    const { b, jouer } = scene(mode, side);
    if (defense === 'bouclier') b.bouclier = 1;
    else Object.assign(b, { esquiveChance: 1, esquiveBaseIncluse: true });
    assert.ok(jouer().ok); assert.equal(b.pv, 8); assert.equal(b.etourdissementToursRestants, 0);
  });
  test(`${nom} : un tir fatal retire la cible normalement`, () => {
    const { d, b, jouer } = scene(mode, side); b.pv = 2;
    assert.ok(jouer().ok); assert.equal(d[autre(side)].creatures.includes(b), false);
    if (d.moba) assert.ok(rpgMobaPlacementCoherent(d));
  });
}

test('l’étourdissement prend fin après le prochain tour de la victime', () => {
  const { d, b, jouer } = scene('Duel', 'joueur'); assert.ok(jouer().ok);
  rpgFinDeTour(d); assert.equal(b.etourdissementToursRestants, 1);
  rpgFinDeTour(d); assert.equal(b.etourdissementToursRestants, 0);
});

test('une réponse contre Tir des remparts annule dégâts et étourdissement', () => {
  const { d, a, b } = scene('PvP', 'joueur');
  d.sorcier.creatures.push({ id: 'contre', carteId: 'vipere-de-verre', name: 'Vipère', pv: 4, pvMax: 4, ready: true });
  assert.ok(rpgActiverCapacite(d, 'joueur', a.id, b.id, { attendreReponse: true }).effetEnAttente);
  assert.ok(rpgActiverEffetReponse(d, 'sorcier', 'contre').ok);
  assert.equal(b.pv, 8); assert.equal(b.etourdissementToursRestants, 0);
});

test('l’effet annoncé fonctionne encore si l’Archère disparaît pendant la réponse', () => {
  const { d, a, b } = scene('PvP', 'joueur');
  d.sorcier.creatures.push({ id: 'contre', carteId: 'vipere-de-verre', name: 'Vipère', pv: 4, pvMax: 4, ready: true });
  assert.ok(rpgActiverCapacite(d, 'joueur', a.id, b.id, { attendreReponse: true }).effetEnAttente);
  d.joueur.creatures = [];
  assert.ok(rpgResoudreEffetCreatureEnAttente(d, 'sorcier').ok);
  assert.equal(b.pv, 6); assert.equal(b.etourdissementToursRestants, 1);
});
