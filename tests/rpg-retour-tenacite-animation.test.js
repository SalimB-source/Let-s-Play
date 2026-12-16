import { placerRetoursEnAttente } from './helpers/rpgPlacementRetour.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { rpgNouveauDuel, rpgJouerCreature, rpgBlesserCreature, rpgFinDeTour as finirMoteur, rpgMulligan, rpgDemarrerManaEssai } from '../src/games/rpgDuel.js';
import { rpgMobaNouveauDuel, rpgMobaJouerCreature, rpgMobaPlacementCoherent } from '../src/games/rpgMobaLocal.js';
import { rpgPvpVue } from '../src/games/rpgPvp.js';
import { mobaRetirer } from '../src/games/rpgMoba.js';
import { instantaneRetoursTenacite, nouveauxRetoursTenacite, retourTenacitePourPile } from '../src/games/rpgRetourTenacite.js';

function rpgFinDeTour(duel) {
  const r = finirMoteur(duel); placerRetoursEnAttente(duel); return r;
}

function partie(moba = false) {
  const deck = Array(30).fill('chien-du-guet');
  const duel = moba ? rpgMobaNouveauDuel({ joueurDeck: deck, sorcierDeck: deck, rng: () => .5 }) : rpgNouveauDuel({ joueurDeck: deck, sorcierDeck: deck, modeMana: 'essai', lignes: true, rng: () => .5 });
  assert.ok(rpgMulligan(duel, 'joueur', []).ok && rpgMulligan(duel, 'sorcier', []).ok && rpgDemarrerManaEssai(duel).ok);
  Object.assign(duel.joueur, { or: 30 });
  Object.assign(duel.joueur.mana, { sable: 30, braise: 30, eau: 30, neige: 30, tenebres: 30 });
  duel.joueur.main = ['chien-du-guet'];
  const pose = moba ? rpgMobaJouerCreature(duel, 'joueur', 'chien-du-guet', 'left', 0) : rpgJouerCreature(duel, 'joueur', 'chien-du-guet');
  assert.ok(pose.ok, JSON.stringify(pose));
  pose.entite.tenaciteDisponible = true;
  return { duel, entite: pose.entite };
}

for (const moba of [false, true]) test(`${moba ? 'Conquête' : 'Duel'} : signal uniquement au retour effectif, une seule fois`, () => {
  const { duel, entite } = partie(moba);
  const avant = instantaneRetoursTenacite(duel);
  rpgBlesserCreature(duel, 'joueur', entite.id, 99);
  assert.deepEqual(nouveauxRetoursTenacite(duel, avant), [], 'la mort ne déclenche pas le retour');
  rpgFinDeTour(duel);
  assert.deepEqual(nouveauxRetoursTenacite(duel, avant), []);
  rpgFinDeTour(duel);
  const revenu = duel.joueur.creatures.find((e) => e.carteId === entite.carteId);
  assert.ok(revenu); assert.notEqual(revenu.id, entite.id);
  assert.equal(revenu.pv, 1); assert.equal(revenu.tenaciteDisponible, false);
  assert.equal(revenu.emplacement, 0, 'le retour prend automatiquement la première case libre');
  assert.equal(duel.renfortChoixEnAttente?.placementRetour, undefined, 'aucun choix de case ne reste ouvert');
  assert.deepEqual(nouveauxRetoursTenacite(duel, avant).map(({ cote, entiteId }) => [cote, entiteId]), [['joueur', revenu.id]]);
  assert.deepEqual(nouveauxRetoursTenacite(duel, instantaneRetoursTenacite(duel)), []);
  if (moba) { assert.equal(revenu.mobaLane, 'left'); assert.ok(rpgMobaPlacementCoherent(duel)); }
  rpgBlesserCreature(duel, 'joueur', revenu.id, 99);
  rpgFinDeTour(duel); rpgFinDeTour(duel);
  assert.equal(duel.combatAnimations.filter((e) => e.type === 'retour-tenacite').length, 1);
});

test('le retour absent du cimetière ou non dû à Ténacité ne produit aucun signal', () => {
  for (const retour of [null, { carteId: 'chien-du-guet', toursRestants: 1 }]) {
    const { duel, entite } = partie();
    rpgBlesserCreature(duel, 'joueur', entite.id, 99);
    duel.joueur.retoursProgrammes = retour ? [retour] : [{ carteId: entite.carteId, tenacite: true, toursRestants: 1 }];
    if (!retour) duel.joueur.cimetiere = [];
    rpgFinDeTour(duel); rpgFinDeTour(duel);
    assert.equal((duel.combatAnimations ?? []).filter((e) => e.type === 'retour-tenacite').length, 0);
  }
});

test('Conquête : aucune animation tant que la voie est pleine, puis au vrai retour', () => {
  const { duel, entite } = partie(true);
  rpgBlesserCreature(duel, 'joueur', entite.id, 99);
  mobaRetirer(duel.moba, 'joueur', entite.id);
  for (let slot = 0; slot < 2; slot++) {
    duel.moba.creaturesJouees.joueur = false;
    duel.joueur.invocationNormaleJouee = false;
    duel.joueur.main = ['chien-du-guet'];
    const pose = rpgMobaJouerCreature(duel, 'joueur', 'chien-du-guet', 'left', slot);
    assert.ok(pose.ok, JSON.stringify(pose));
  }
  const avant = instantaneRetoursTenacite(duel);
  rpgFinDeTour(duel); rpgFinDeTour(duel);
  assert.deepEqual(nouveauxRetoursTenacite(duel, avant), []);
  assert.equal(duel.joueur.retoursProgrammes.length, 1);
  rpgBlesserCreature(duel, 'joueur', duel.joueur.creatures[0].id, 99);
  rpgFinDeTour(duel); rpgFinDeTour(duel);
  const retours = nouveauxRetoursTenacite(duel, avant);
  assert.equal(retours.length, 1);
  assert.equal(duel.joueur.creatures.find((e) => e.id === retours[0].entiteId).mobaLane, 'left');
});

test('la vue PvP inverse le camp, et une créature repartie ne laisse pas de fantôme', () => {
  const { duel, entite } = partie();
  rpgBlesserCreature(duel, 'joueur', entite.id, 99);
  const avant = instantaneRetoursTenacite(rpgPvpVue(duel, 'sorcier'));
  rpgFinDeTour(duel); rpgFinDeTour(duel);
  const vue = rpgPvpVue(duel, 'sorcier');
  const [event] = nouveauxRetoursTenacite(vue, avant);
  assert.equal(event.cote, 'sorcier'); assert.equal(event.entiteId, vue.sorcier.creatures[0].id);
  vue.sorcier.creatures = [];
  assert.deepEqual(nouveauxRetoursTenacite(vue, avant), []);
});

test('une pile repliée montre le retour le plus récent sans modifier les effets', () => {
  const effets = { 'joueur:a': { token: 1 }, 'joueur:b': { token: 3 } };
  assert.deepEqual(retourTenacitePourPile(effets, ['joueur:a', 'joueur:b']), { token: 3 });
  assert.equal(retourTenacitePourPile(effets, ['joueur:c']), null);
  assert.equal(effets['joueur:a'].token, 1);
});
