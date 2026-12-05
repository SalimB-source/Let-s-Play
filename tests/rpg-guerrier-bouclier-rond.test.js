import test from 'node:test';
import assert from 'node:assert/strict';
import { cardById } from '../src/games/rpgCards.js';
import { pastillesPourCarte } from '../src/games/effetIcons.js';
import { texteActivation } from '../src/games/rpgActivationTexte.js';
import { rpgNouveauDuel, rpgJouerCreature, rpgBlesserCreature, rpgPeutActiverCapacite, rpgActiverCapacite } from '../src/games/rpgDuel.js';
import { rpgMobaNouveauDuel, rpgMobaJouerCreature, rpgMobaChoixActivation } from '../src/games/rpgMobaLocal.js';

const ID = 'guerrier-au-bouclier-rond';
const autre = cote => cote === 'joueur' ? 'sorcier' : 'joueur';
function partie(moba = false) {
  const deck = Array(30).fill('chien-du-guet');
  const d = (moba ? rpgMobaNouveauDuel : rpgNouveauDuel)({ joueurDeck: deck, sorcierDeck: deck, modeMana: 'essai', pvp: true, rng: () => .9 });
  d.mulliganFait = { joueur: true, sorcier: true }; d.manaEssaiDemarre = true;
  d.numeroTour = 10; d.premierTour = false;
  for (const cote of ['joueur', 'sorcier']) {
    d[cote].main = []; d[cote].deck = []; d[cote].manaChoixEnAttente = null;
    d[cote].or = 100;
  }
  if (!moba) d.lignes = true;
  return d;
}
function poser(d, cote, carteId, emplacement = 0) {
  d.tour = cote; d[cote].invocationNormaleJouee = false; d[cote].main.push(carteId);
  if (d.moba) { d.moba.creaturesJouees[cote] = false; if (d.moba.creaturesJoueesLignes) d.moba.creaturesJoueesLignes[cote] = []; }
  const r = d.moba ? rpgMobaJouerCreature(d, cote, carteId, 'left', emplacement)
    : rpgJouerCreature(d, cote, carteId);
  assert.ok(r.ok, JSON.stringify(r));
  Object.assign(r.entite, { ready: true, malInvocation: false, interditePremierTour: false });
  if (!d.moba) r.entite.emplacement = emplacement;
  return r.entite;
}
const stats = e => [e.atk, e.def, e.pv, e.pvMax];
const actualiser = (d, cote, e) => rpgBlesserCreature(d, cote, e.id, 0);

test('Guerrier 2/3 : aura +0/+1, Défenseur et Blocage conservés, activation supprimée', () => {
  const c = cardById(ID);
  assert.deepEqual([c.cost, c.atk, c.def], [2, 2, 3]);
  assert.equal(c.defenseur, true);
  assert.deepEqual(c.blocage, { chance: .08, def: 2 });
  assert.deepEqual(c.aura, { type: 'buff-autres', atk: 0, def: 1, camps: 'camp' });
  assert.equal(c.activation, undefined); assert.equal(c.arrivee, undefined);
  assert.equal(texteActivation(c), null);
  assert.ok(pastillesPourCarte(c).some(p => p.cle === 'aura'));
  assert.match(c.text, /adjacentes gagnent \+0\/\+1/);
  assert.doesNotMatch(c.text, /Parade de verre|activé/);
});
for (const moba of [false, true]) for (const cote of ['joueur', 'sorcier']) {
  const mode = `${moba ? 'Conquête' : 'Duel'} ${cote}`;
  test(`${mode} : aura sur l’allié adjacent seulement, sans dérive et sans activation`, () => {
    const d = partie(moba), g = poser(d, cote, ID), voisin = poser(d, cote, 'chien-du-guet', 1);
    const ennemi = poser(d, autre(cote), 'chien-du-guet');
    actualiser(d, cote, g);
    assert.deepEqual(stats(g), [2, 3, 3, 3]);
    assert.deepEqual(stats(voisin), [2, 3, 3, 3]);
    assert.deepEqual(stats(ennemi), [2, 2, 2, 2]);
    for (let i = 0; i < 3; i++) actualiser(d, cote, g);
    assert.deepEqual(stats(voisin), [2, 3, 3, 3]);
    d.tour = cote;
    assert.equal(rpgPeutActiverCapacite(d, cote, g.id), false);
    assert.equal(rpgActiverCapacite(d, cote, g.id, voisin.id).ok, false);
    if (moba) assert.deepEqual(rpgMobaChoixActivation(d, cote, g.id), []);
    rpgBlesserCreature(d, cote, g.id, 99);
    assert.deepEqual(stats(voisin), [2, 2, 2, 2]);
  });
}

test('Duel : une case vide coupe l’aura, quitter le voisinage retire le bonus', () => {
  const d = partie(), g = poser(d, 'joueur', ID), c = poser(d, 'joueur', 'chien-du-guet', 2);
  actualiser(d, 'joueur', g);
  assert.deepEqual(stats(c), [2, 2, 2, 2]);
  c.emplacement = 1; actualiser(d, 'joueur', g);
  assert.deepEqual(stats(c), [2, 3, 3, 3]);
  c.emplacement = 2; actualiser(d, 'joueur', g);
  assert.deepEqual(stats(c), [2, 2, 2, 2]);
});

test('Duel : deux Guerriers adjacents à une même créature cumulent leurs auras', () => {
  const d = partie(), g = poser(d, 'joueur', ID), c = poser(d, 'joueur', 'chien-du-guet', 1), autreG = poser(d, 'joueur', ID, 2);
  actualiser(d, 'joueur', c);
  assert.deepEqual(stats(c), [2, 4, 4, 4]);
  rpgBlesserCreature(d, 'joueur', autreG.id, 99);
  assert.deepEqual(stats(c), [2, 3, 3, 3]);
  rpgBlesserCreature(d, 'joueur', g.id, 99);
  assert.deepEqual(stats(c), [2, 2, 2, 2]);
});

test('Duel : cumul avec Amani, sans doubler son aura existante', () => {
  const d = partie(), g = poser(d, 'joueur', ID), c = poser(d, 'joueur', 'chien-du-guet', 1), amani = poser(d, 'joueur', 'amani-des-ksour', 2);
  actualiser(d, 'joueur', c);
  assert.deepEqual(stats(c), [2, 4, 4, 4]);
  rpgBlesserCreature(d, 'joueur', g.id, 99);
  assert.deepEqual(stats(c), [2, 3, 3, 3]);
  rpgBlesserCreature(d, 'joueur', amani.id, 99);
  assert.deepEqual(stats(c), [2, 2, 2, 2]);
});
