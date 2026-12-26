import test from 'node:test';
import assert from 'node:assert/strict';
import { rpgNouveauDuelRiche as rpgNouveauDuel } from './helpers/rpg-duel-or.js';
import { rpgBlesserCreature, rpgFinDeTour, rpgJouerCreature } from '../src/games/rpgDuel.js';
import { rpgChoisirAttaqueIndividuelleClassiqueIA, rpgDeclarerAttaqueIndividuelleClassique, rpgResoudreAttaqueIndividuelleClassique } from '../src/games/rpgCombatIndividuelClassique.js';

function partie(attaquant = 'ashigaru-des-braises', defenseur = 'tour-des-flots') {
  const deck = Array(30).fill('ashigaru-des-braises');
  const duel = rpgNouveauDuel({ joueurDeck: deck, sorcierDeck: deck, rng: () => .5 });
  duel.joueur.main = [defenseur];
  const tour = rpgJouerCreature(duel, 'joueur', defenseur).entite;
  assert.ok(tour);
  rpgFinDeTour(duel);
  duel.sorcier.main = [attaquant];
  const allie = rpgJouerCreature(duel, 'sorcier', attaquant).entite;
  assert.ok(allie);
  rpgFinDeTour(duel); rpgFinDeTour(duel);
  assert.equal(duel.tour, 'sorcier');
  return { duel, tour, allie };
}

test('classique : une Attaque ciblée peut blesser la Tour sans déclencher son renvoi', () => {
  const { duel, tour, allie } = partie('tislit-des-aures');
  const choix = rpgChoisirAttaqueIndividuelleClassiqueIA(duel);
  assert.deepEqual(choix, { attaquantId: allie.id, cibleId: tour.id });
  assert.ok(rpgDeclarerAttaqueIndividuelleClassique(duel, 'sorcier', choix.attaquantId, choix.cibleId).ok);
  assert.ok(rpgResoudreAttaqueIndividuelleClassique(duel, 'sorcier').ok);
  assert.equal(tour.pv, 3);
  assert.ok(duel.sorcier.creatures.includes(allie));
});

test('classique : une attaque imposée après interruption reste déclarable', () => {
  const { duel, tour, allie } = partie();
  assert.deepEqual(rpgChoisirAttaqueIndividuelleClassiqueIA(duel, 'sorcier', allie.id),
    { attaquantId: allie.id, cibleId: tour.id });
});

test('classique : le Vampire peut entamer la Tour avant son propre renvoi', () => {
  const { duel, tour, allie } = partie('vampire-des-braises');
  const choix = rpgChoisirAttaqueIndividuelleClassiqueIA(duel);
  assert.deepEqual(choix, { attaquantId: allie.id, cibleId: tour.id });
  assert.ok(rpgDeclarerAttaqueIndividuelleClassique(duel, 'sorcier', choix.attaquantId, choix.cibleId).ok);
  assert.ok(rpgResoudreAttaqueIndividuelleClassique(duel, 'sorcier').ok);
  assert.equal(tour.pv, 1);
  assert.ok(duel.sorcier.main.includes('vampire-des-braises'));
});

test('classique : un allié peut entamer la Tour avant d’être renvoyé', () => {
  const { duel, tour, allie } = partie();
  duel.sorcier.main = ['tislit-des-aures'];
  const tireuse = rpgJouerCreature(duel, 'sorcier', 'tislit-des-aures').entite;
  assert.ok(tireuse);
  rpgFinDeTour(duel); rpgFinDeTour(duel);
  const choix = rpgChoisirAttaqueIndividuelleClassiqueIA(duel);
  assert.deepEqual(choix, { attaquantId: allie.id, cibleId: tour.id });
  assert.ok(rpgDeclarerAttaqueIndividuelleClassique(duel, 'sorcier', choix.attaquantId, choix.cibleId).ok);
  assert.ok(rpgResoudreAttaqueIndividuelleClassique(duel, 'sorcier').ok);
  assert.equal(tour.pv, 3);
  assert.ok(duel.sorcier.main.includes(allie.carteId));
  assert.ok(duel.sorcier.creatures.includes(tireuse));
});

for (const contexte of ['main fournie', 'paquet presque vide', 'renfort', 'menace']) {
  test(`classique : le Scalde peut blesser la Tour avant son renvoi si ${contexte}`, () => {
    const { duel, allie, tour } = partie('scalde-des-runes');
    duel.sorcier.main = [];
    if (contexte === 'main fournie') duel.sorcier.main = ['ashigaru-des-braises', 'ashigaru-des-braises'];
    if (contexte === 'paquet presque vide') duel.sorcier.deck = ['ashigaru-des-braises'];
    if (contexte === 'renfort') { allie.atk += 2; }
    if (contexte === 'menace') {
      rpgFinDeTour(duel);
      duel.joueur.main = ['ashigaru-des-braises'];
      assert.ok(rpgJouerCreature(duel, 'joueur', 'ashigaru-des-braises').ok);
      rpgFinDeTour(duel);
      duel.sorcier.main = [];
    }
    const avant = JSON.stringify(duel);
    assert.deepEqual(rpgChoisirAttaqueIndividuelleClassiqueIA(duel), { attaquantId: allie.id, cibleId: tour.id });
    assert.equal(JSON.stringify(duel), avant);
    assert.ok(rpgDeclarerAttaqueIndividuelleClassique(duel, 'sorcier', allie.id, tour.id).ok);
    assert.ok(rpgResoudreAttaqueIndividuelleClassique(duel, 'sorcier').ok);
    assert.ok(!duel.joueur.creatures.includes(tour) || tour.pv < 4);
  });
}

test('classique : un renvoi peut permettre de rejouer une créature blessée intacte', () => {
  const { duel, tour, allie } = partie('chasseuse-de-braise');
  assert.ok(rpgBlesserCreature(duel, 'sorcier', allie.id, 1).ok);
  assert.equal(allie.pv, 1);
  const choix = rpgChoisirAttaqueIndividuelleClassiqueIA(duel);
  assert.deepEqual(choix, { attaquantId: allie.id, cibleId: tour.id });
  assert.ok(rpgDeclarerAttaqueIndividuelleClassique(duel, 'sorcier', allie.id, tour.id).ok);
  assert.ok(rpgResoudreAttaqueIndividuelleClassique(duel, 'sorcier').ok);
  rpgFinDeTour(duel); rpgFinDeTour(duel);
  const pose = rpgJouerCreature(duel, 'sorcier', 'chasseuse-de-braise');
  assert.ok(pose.ok); assert.equal(pose.entite.pv, 2);
});

test('classique : un Vampire blesse la Tour de Braise grâce à sa capacité avant combat', () => {
  const { duel, tour, allie } = partie('vampire-des-braises', 'tour-de-braise');
  const choix = rpgChoisirAttaqueIndividuelleClassiqueIA(duel);
  assert.deepEqual(choix, { attaquantId: allie.id, cibleId: tour.id });
  assert.ok(rpgDeclarerAttaqueIndividuelleClassique(duel, 'sorcier', choix.attaquantId, choix.cibleId).ok);
  assert.ok(rpgResoudreAttaqueIndividuelleClassique(duel, 'sorcier').ok);
  assert.equal(tour.pv, 1); assert.equal(allie.pv, 1);
});

test('classique : la mort du Ghul peut encore blesser la Tour de Braise', () => {
  const { duel, tour, allie } = partie('ghul-des-cendres', 'tour-de-braise');
  const choix = rpgChoisirAttaqueIndividuelleClassiqueIA(duel);
  assert.deepEqual(choix, { attaquantId: allie.id, cibleId: tour.id });
  assert.ok(rpgDeclarerAttaqueIndividuelleClassique(duel, 'sorcier', choix.attaquantId, choix.cibleId).ok);
  assert.ok(rpgResoudreAttaqueIndividuelleClassique(duel, 'sorcier').ok);
  assert.ok(!duel.sorcier.creatures.includes(allie));
  assert.equal(tour.pv, 3);
});

test('classique : l’attaque imposée reste possible contre la Tour de Braise', () => {
  const { duel, tour, allie } = partie('ashigaru-des-braises', 'tour-de-braise');
  assert.deepEqual(rpgChoisirAttaqueIndividuelleClassiqueIA(duel, 'sorcier', allie.id), { attaquantId: allie.id, cibleId: tour.id });
});

for (const contexte of ['main fournie', 'paquet presque vide', 'renfort', 'menace']) {
  test(`classique : sous le Grand Voile, le recyclage du Scalde reste contextuel (${contexte})`, () => {
    const { duel, allie, tour } = partie('scalde-des-runes');
    duel.sorcier.main = [];
    if (contexte === 'main fournie') duel.sorcier.main = ['ashigaru-des-braises', 'ashigaru-des-braises'];
    if (contexte === 'paquet presque vide') duel.sorcier.deck = ['ashigaru-des-braises'];
    if (contexte === 'renfort') allie.atk += 2;
    if (contexte === 'menace') {
      rpgFinDeTour(duel);
      duel.joueur.main = ['ashigaru-des-braises'];
      assert.ok(rpgJouerCreature(duel, 'joueur', 'ashigaru-des-braises').ok);
      rpgFinDeTour(duel);
      duel.sorcier.main = [];
    }
    duel.brouillardCombat = true;
    const avant = JSON.stringify(duel);
    const choix = rpgChoisirAttaqueIndividuelleClassiqueIA(duel);
    assert.deepEqual(choix, contexte === 'main faible' ? { attaquantId: allie.id, cibleId: tour.id } : null);
    assert.equal(JSON.stringify(duel), avant);
    if (choix) {
      assert.ok(rpgDeclarerAttaqueIndividuelleClassique(duel, 'sorcier', allie.id, tour.id).ok);
      assert.ok(rpgResoudreAttaqueIndividuelleClassique(duel, 'sorcier').ok);
      assert.equal(tour.pv, 4);
      assert.ok(duel.sorcier.main.includes('scalde-des-runes'));
    }
  });
}
