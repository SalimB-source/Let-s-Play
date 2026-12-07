import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';

import { cardById, cardHasPrintedType, RPG_CREATURE_CARDS, RPG_DUEL_CARDS, RPG_ELEMENTS } from '../src/games/rpgCards.js';
import { cardArt } from '../src/games/rpgCardArt.js';
import { carteAuVivier, carteFavoriseeRayon } from '../src/games/rpgBoosters.js';
import { COLLECTION_DEPART } from '../src/games/rpgCollection.js';
import { rpgJouerCreature, rpgLancerAttaque, rpgNouveauDuel, rpgPeutAttaquer, rpgPeutBloquerAttaquant } from '../src/games/rpgDuel.js';
import { pastillesPourCarte } from '../src/games/effetIcons.js';

const renforts = [
  ['messagere-des-cendres', 'braise', 1, 1, 1, 'commune', ['rapidite']],
  ['garde-du-voile', 'tenebres', 3, 0, 3, 'commune', ['defenseur']],
  ['rodeuse-des-tombes', 'tenebres', 2, 2, 1, 'inhabituelle', ['infiltration']],
  ['sentinelle-du-brasier', 'braise', 2, 1, 3, 'inhabituelle', ['volDeVie', 'defenseur']],
];

test('Garde du voile : coût 3, statistiques 0/3 et capacités conservées', () => {
  const carte = cardById('garde-du-voile');
  assert.deepEqual([carte.cost, carte.atk, carte.def], [3, 0, 3]);
  assert.equal(carte.defenseur, true);
  assert.equal(carte.activation.nom, 'Écueil');
  assert.deepEqual(carte.activation.effet, { type: 'contresort', cible: 'creature' });
});

function duel() {
  const d = rpgNouveauDuel({ joueurDeck: [], sorcierDeck: [], rng: () => 0.9 });
  for (const cote of ['joueur', 'sorcier']) {
    d[cote].mana = Object.fromEntries(RPG_ELEMENTS.map((element) => [element, 20]));
  }
  return d;
}
function poser(d, cote, id) {
  d[cote].main.push(id);
  const resultat = rpgJouerCreature(d, cote, id);
  assert.equal(resultat.ok, true, `${id}: ${resultat.raison}`);
  return resultat.entite;
}

test('quatre Vampires illustrés renforcent les coûts 1 à 3, sans Embuscade', () => {
  assert.equal(RPG_CREATURE_CARDS.length, 138);
  for (const [id, element, cost, atk, def, rarity, capacites] of renforts) {
    const carte = cardById(id);
    assert.deepEqual([carte.element, carte.cost, carte.atk, carte.def, carte.rarity],
      [element, cost, atk, def, rarity], id);
    assert.ok(cardHasPrintedType(carte, 'Vampire'), id);
    for (const capacite of capacites) assert.equal(carte[capacite], true, `${id}: ${capacite}`);
    assert.equal(carte.reactionTourAdverse, undefined, id);
    assert.equal(carte.conditionEmbuscade, undefined, id);
    assert.doesNotMatch(carte.text, /Embuscade/u, id);
    assert.deepEqual(pastillesPourCarte(carte).map((pastille) => pastille.cle), capacites, id);
    assert.equal(carte.art, id);
    assert.ok(existsSync(new URL(`../public/cards/${id}.jpg`, import.meta.url)), id);
    assert.match(cardArt(id), /vampire-v1$/);
    assert.ok(RPG_DUEL_CARDS.some((candidate) => candidate.id === id && candidate.kind === 'creature'));
    assert.equal(carteAuVivier(id), true);
    assert.equal(carteFavoriseeRayon('vampires', carte), true);
    assert.ok(COLLECTION_DEPART.includes(id), id);
  }
});

test('la Messagère attaque à son arrivée ; la Rôdeuse ne peut pas être bloquée', () => {
  const d = duel();
  const messagere = poser(d, 'joueur', 'messagere-des-cendres');
  const rodeuse = poser(d, 'joueur', 'rodeuse-des-tombes');
  const bloqueur = poser(d, 'sorcier', 'chien-du-guet');
  assert.equal(rpgPeutAttaquer(messagere), true);
  assert.equal(rpgPeutAttaquer(rodeuse), false);
  assert.equal(rpgPeutBloquerAttaquant(bloqueur, rodeuse), false);
  assert.equal(rpgLancerAttaque(d, 'joueur', [messagere.id], {}).ok, true);
  assert.equal(d.sorcier.pv, 24);
});

test('le Garde et la Sentinelle protègent les autres créatures des Attaques ciblées', () => {
  for (const id of ['garde-du-voile', 'sentinelle-du-brasier']) {
    const d = duel();
    const defenseur = poser(d, 'joueur', id);
    const autre = poser(d, 'joueur', 'novice-des-cendres');
    const assaillant = poser(d, 'sorcier', 'chien-du-guet');
    assaillant.ready = true;
    assaillant.coupRapide = true;
    assert.equal(defenseur.defenseur, true, id);
    assert.equal(rpgLancerAttaque(d, 'sorcier', [assaillant.id], null, null, null,
      { [assaillant.id]: autre.id }).raison, 'defenseur', id);
    assert.equal(rpgLancerAttaque(d, 'sorcier', [assaillant.id], null, null, null,
      { [assaillant.id]: defenseur.id }).ok, true, id);
  }
});

test('la Sentinelle conserve son Vol de vie', () => {
  const soin = duel();
  soin.joueur.pv = 10;
  const sentinelle = poser(soin, 'joueur', 'sentinelle-du-brasier');
  sentinelle.ready = true;
  assert.equal(rpgLancerAttaque(soin, 'joueur', [sentinelle.id], {}).ok, true);
  assert.equal(soin.joueur.pv, 11);
  assert.equal(soin.sorcier.pv, 24);
});
