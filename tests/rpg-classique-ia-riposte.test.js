import test from 'node:test';
import assert from 'node:assert/strict';
import { rpgNouveauDuelRiche as rpgNouveauDuel } from './helpers/rpg-duel-or.js';
import { rpgBlesserCreature, rpgFinDeTour, rpgJouerCreature, rpgReglerHasard } from '../src/games/rpgDuel.js';
import { rpgChoisirAttaqueIndividuelleClassiqueIA, rpgDeclarerAttaqueIndividuelleClassique, rpgResoudreAttaqueIndividuelleClassique } from '../src/games/rpgCombatIndividuelClassique.js';

function partie() {
  const deck = Array(30).fill('ashigaru-des-braises');
  const duel = rpgNouveauDuel({ joueurDeck: deck, sorcierDeck: deck, rng: () => .5 });
  duel.joueur.main = ['gardien-de-la-porte-ardente'];
  const gardien = rpgJouerCreature(duel, 'joueur', 'gardien-de-la-porte-ardente').entite;
  assert.ok(gardien);
  rpgFinDeTour(duel);
  duel.sorcier.main = ['tislit-des-aures'];
  const tislit = rpgJouerCreature(duel, 'sorcier', 'tislit-des-aures').entite;
  assert.ok(tislit);
  rpgFinDeTour(duel); rpgFinDeTour(duel);
  return { duel, gardien, tislit };
}

test('classique : Tislit renforcée tente aussi l’échange sans équipement', () => {
  const { duel, gardien, tislit } = partie();
  assert.ok(rpgBlesserCreature(duel, 'joueur', gardien.id, 3).ok);
  // Un bonus d'attaque sans arme ; l'algorithme doit vérifier la riposte.
  tislit.atk = 2;
  const choix = rpgChoisirAttaqueIndividuelleClassiqueIA(duel);
  assert.deepEqual(choix, { attaquantId: tislit.id, cibleId: gardien.id });
  assert.ok(rpgDeclarerAttaqueIndividuelleClassique(duel, 'sorcier', choix.attaquantId, choix.cibleId).ok);
  assert.ok(rpgResoudreAttaqueIndividuelleClassique(duel, 'sorcier').ok);
  assert.equal(duel.joueur.creatures.includes(gardien), false);
  assert.equal(duel.sorcier.creatures.includes(tislit), false);
});

test('classique : une attaque imposée reste déclarable contre le Gardien', () => {
  const { duel, gardien, tislit } = partie();
  assert.deepEqual(rpgChoisirAttaqueIndividuelleClassiqueIA(duel, 'sorcier', tislit.id),
    { attaquantId: tislit.id, cibleId: gardien.id });
});

function partieContreAttaque() {
  const deck = Array(30).fill('ashigaru-des-braises');
  const duel = rpgNouveauDuel({ joueurDeck: deck, sorcierDeck: deck, rng: () => .5 });
  duel.joueur.main = ['pourfendeur-des-djinns'];
  const defenseur = rpgJouerCreature(duel, 'joueur', 'pourfendeur-des-djinns').entite;
  assert.ok(defenseur);
  rpgFinDeTour(duel);
  duel.sorcier.main = ['tislit-des-aures'];
  const tislit = rpgJouerCreature(duel, 'sorcier', 'tislit-des-aures').entite;
  assert.ok(tislit);
  rpgFinDeTour(duel); rpgFinDeTour(duel);
  return { duel, defenseur, tislit };
}

test('classique : Tislit ne se sacrifie pas pour blesser un Pourfendeur intact', () => {
  const { duel, defenseur, tislit } = partieContreAttaque();
  let jets = 0; rpgReglerHasard(duel, () => { jets++; return .5; });
  const avant = JSON.stringify(duel);
  assert.equal(rpgChoisirAttaqueIndividuelleClassiqueIA(duel), null);
  assert.equal(JSON.stringify(duel), avant); assert.equal(jets, 0);
  assert.ok(rpgDeclarerAttaqueIndividuelleClassique(duel, 'sorcier', tislit.id, defenseur.id).ok);
  assert.ok(rpgResoudreAttaqueIndividuelleClassique(duel, 'sorcier').ok);
  assert.equal(defenseur.pv, 3);
  assert.ok(!duel.sorcier.creatures.includes(tislit));
});

test('classique : Tislit tente de détruire un Pourfendeur blessé malgré sa Contre-attaque', () => {
  const { duel, defenseur, tislit } = partieContreAttaque();
  assert.ok(rpgBlesserCreature(duel, 'joueur', defenseur.id, 3).ok);
  const choix = rpgChoisirAttaqueIndividuelleClassiqueIA(duel);
  assert.deepEqual(choix, { attaquantId: tislit.id, cibleId: defenseur.id });
  assert.ok(rpgDeclarerAttaqueIndividuelleClassique(duel, 'sorcier', choix.attaquantId, choix.cibleId).ok);
  assert.ok(rpgResoudreAttaqueIndividuelleClassique(duel, 'sorcier').ok);
  assert.equal(duel.joueur.creatures.includes(defenseur), false);
  assert.equal(duel.sorcier.creatures.includes(tislit), false);
});

test('classique : une attaque imposée reste déclarable contre un Pourfendeur intact', () => {
  const { duel, defenseur, tislit } = partieContreAttaque();
  assert.deepEqual(rpgChoisirAttaqueIndividuelleClassiqueIA(duel, 'sorcier', tislit.id),
    { attaquantId: tislit.id, cibleId: defenseur.id });
});
