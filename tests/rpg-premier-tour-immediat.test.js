import test from 'node:test';
import assert from 'node:assert/strict';
import { rpgNouveauDuel, rpgJouerCreature, rpgFinDeTour, rpgPeutAttaquer, rpgPeutActiverCapacite, rpgActiverCapacite } from '../src/games/rpgDuel.js';

function poser(d, cote, id) {
  d[cote].main.push(id);
  d[cote].mana = { braise: 20, eau: 20, sable: 20, neige: 20, tenebres: 20 };
  const resultat = rpgJouerCreature(d, cote, id);
  assert.equal(resultat.ok, true, resultat.raison);
  return resultat.entite;
}

test('seul le premier tour de la partie interdit attaque et activation à l’arrivée', () => {
  const d = rpgNouveauDuel();
  const premiere = poser(d, 'joueur', 'messagere-des-cendres');
  premiere.carteId = 'vampire-des-braises'; // Scène avec capacité activée, sans contourner le coût du tour 1.
  assert.equal(rpgPeutAttaquer(premiere), false);
  assert.equal(rpgPeutActiverCapacite(d, 'joueur', premiere.id), false);
  assert.equal(rpgActiverCapacite(d, 'joueur', premiere.id, premiere.id).raison, 'premier-tour');
  rpgFinDeTour(d);
  assert.equal(d.tour, 'sorcier');
  const seconde = poser(d, 'sorcier', 'chien-du-guet');
  seconde.carteId = 'vampire-des-braises';
  assert.equal(seconde.malInvocation, true); // anciennes sauvegardes et champs sans incidence
  assert.equal(rpgPeutAttaquer(seconde), true);
  assert.equal(rpgPeutActiverCapacite(d, 'sorcier', seconde.id), true);
  rpgFinDeTour(d);
  assert.equal(rpgPeutAttaquer(premiere), true);
});

test('Rapidité ne contourne pas l’interdiction du tour d’ouverture', () => {
  const d = rpgNouveauDuel();
  const creature = poser(d, 'joueur', 'messagere-des-cendres');
  creature.rapidite = true; // ancienne sauvegarde ou ancien équipement
  assert.equal(rpgPeutAttaquer(creature), false);
});

test('Conquête applique la même exception, puis autorise l’arrivée du second joueur', async () => {
  const { rpgMobaNouveauDuel, rpgMobaJouerCreature, rpgMobaTerminerTour, rpgMobaPasserFinDeTour, rpgMobaChoixActivation } = await import('../src/games/rpgMobaLocal.js');
  const { rpgMulligan, rpgDemarrerManaEssai } = await import('../src/games/rpgDuel.js');
  const deck = Array(30).fill('chien-du-guet');
  const d = rpgMobaNouveauDuel({ joueurDeck: deck, sorcierDeck: deck, rng: () => .5 });
  rpgMulligan(d, 'joueur', []); rpgMulligan(d, 'sorcier', []); rpgDemarrerManaEssai(d);
  d.joueur.main = ['messagere-des-cendres'];
  for (const color of Object.keys(d.joueur.mana)) d.joueur.mana[color] = 20;
  const a = rpgMobaJouerCreature(d, 'joueur', 'messagere-des-cendres', 'left', 0);
  assert.ok(a.ok, JSON.stringify(a));
  a.entite.carteId = 'vampire-des-braises';
  assert.equal(rpgPeutAttaquer(a.entite), false);
  assert.deepEqual(rpgMobaChoixActivation(d, 'joueur', a.entite.id), []);
  assert.ok(rpgMobaTerminerTour(d, 'joueur').ok);
  assert.ok(rpgMobaPasserFinDeTour(d, 'sorcier').ok);
  d.sorcier.main = ['chien-du-guet'];
  for (const color of Object.keys(d.sorcier.mana)) d.sorcier.mana[color] = 20;
  const b = rpgMobaJouerCreature(d, 'sorcier', 'chien-du-guet', 'left', 0);
  assert.ok(b.ok, JSON.stringify(b));
  b.entite.carteId = 'vampire-des-braises';
  assert.equal(rpgPeutAttaquer(b.entite), true);
  assert.ok(rpgMobaChoixActivation(d, 'sorcier', b.entite.id).some(c => c.cibleId === a.entite.id));
});

test('l’arbitre PvP refuse une activation au tour initial sans consommer la capacité', async () => {
  const { rpgPvpAppliquer, rpgPvpVue } = await import('../src/games/rpgPvp.js');
  const d = rpgNouveauDuel({ pvp: true });
  d.mulliganFait = { joueur: true, sorcier: true };
  const source = poser(d, 'joueur', 'messagere-des-cendres');
  source.carteId = 'vampire-des-braises';
  const result = rpgPvpAppliquer(d, 'joueur', { type: 'activer', capacite: true, entiteId: source.id, cibleId: source.id });
  assert.equal(result.ok, false);
  assert.equal(result.raison, 'premier-tour');
  assert.notEqual(d.joueur.creatures[0].activationUtiliseeMatch, true);
  assert.equal(rpgPvpVue(d, 'sorcier').premierTour, true);
});
