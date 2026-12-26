import test from 'node:test';
import assert from 'node:assert/strict';
import { cardById } from '../src/games/rpgCards.js';
import { rpgNouveauDuel, rpgFinDeTour, rpgActiverCapacite, rpgCartesRenfortChoisi, rpgResoudreRenfortChoisi, rpgMulligan, rpgDemarrerManaEssai } from '../src/games/rpgDuel.js';
import { rpgPvpVue } from '../src/games/rpgPvp.js';
import { rpgMobaNouveauDuel } from '../src/games/rpgMobaLocal.js';
import { rpgJouerCreaturePrete as rpgJouerCreature } from './helpers/rpg-scene.js';

const cout6 = 'lionne-du-midi-ardent';

test('le compteur commence à 1 et augmente à chaque changement de joueur', () => {
  const d = rpgNouveauDuel();
  assert.equal(d.numeroTour, 1); assert.equal(d.tour, 'joueur');
  rpgFinDeTour(d); assert.equal(d.numeroTour, 2); assert.equal(d.tour, 'sorcier');
  rpgFinDeTour(d); assert.equal(d.numeroTour, 3); assert.equal(d.tour, 'joueur');
  assert.equal(rpgPvpVue(d, 'sorcier').numeroTour, 3);
});

test('la réanimation d’une créature de coût 6 reste possible au tour 1', () => {
  const d = rpgNouveauDuel(); d.premierTour = false; d.joueur.cimetiere = [cout6];
  d.joueur.creatures.push({ id: 'souverain', carteId: 'souverain-de-la-lune-noire', name: 'Souverain', pv: 5, pvMax: 5, ready: true });
  assert.ok(rpgActiverCapacite(d, 'joueur', 'souverain').ok);
  const choix = rpgCartesRenfortChoisi(d, 'joueur');
  assert.ok(choix.some(c => c.id === cout6 && c.admissible));
  assert.ok(rpgResoudreRenfortChoisi(d, 'joueur', choix.find(c => c.id === cout6).index).ok);
  assert.ok(d.joueur.creatures.some(e => e.carteId === cout6)); assert.equal(d.numeroTour, 1);
});

test('l’Ascension reste possible avant son coût avec les matériaux requis', () => {
  const d = rpgNouveauDuel({ pvp: true }); d.mulliganFait = { joueur: true, sorcier: true }; d.premierTour = false;
  const materiaux = ['ronin-du-soleil-rouge', 'onna-musha-des-cendres'].map((id, n) => {
    const c = cardById(id); return { id: `materiau-${n}`, carteId: id, name: c.name, atk: c.atk, def: c.def, pv: c.def, pvMax: c.def, ready: true, attaquee: false };
  });
  d.joueur.creatures = materiaux;
  const dragon = 'samourai-du-dragon-rouge';
  assert.ok(cardById(dragon).cost > d.numeroTour);
  const r = rpgJouerCreature(d, 'joueur', dragon, null, { sacrificeIds: materiaux.map(e => e.id) });
  assert.ok(r.ok, JSON.stringify(r));
  assert.ok(d.joueur.creatures.some(e => e.carteId === dragon));
});

test('le deuxième joueur peut invoquer une créature de coût 2 dès le tour 2, s’il en a l’or', () => {
  const d = rpgNouveauDuel(); d.joueur.or = 2; d.sorcier.or = 1; d.joueur.main = ['messagere-des-cendres'];
  assert.ok(rpgJouerCreature(d, 'joueur', 'messagere-des-cendres').ok);
  rpgFinDeTour(d); assert.equal(d.numeroTour, 2); assert.equal(d.tour, 'sorcier');
  d.sorcier.main = ['gardienne-des-portes-de-sable'];
  assert.ok(rpgJouerCreature(d, 'sorcier', 'gardienne-des-portes-de-sable').ok);
});

test('l’IA Conquête ne propose pas de créature normale trop chère', async () => {
  const { rpgMobaChoisirCreatureIA } = await import('../src/games/rpgMobaAI.js');
  const deck = Array(30).fill('chien-du-guet');
  const d = rpgMobaNouveauDuel({ joueurDeck: deck, sorcierDeck: deck, rng: () => .5 });
  rpgMulligan(d, 'joueur', []); rpgMulligan(d, 'sorcier', []); rpgDemarrerManaEssai(d);
  d.tour = 'sorcier'; d.numeroTour = 2; d.sorcier.main = [cout6];
  assert.equal(rpgMobaChoisirCreatureIA(d, 'sorcier'), null);
});

test('une ancienne sauvegarde retrouve le compteur à partir du journal', async () => {
  const { rpgNumeroTour } = await import('../src/games/rpgInvocation.js');
  const d = rpgNouveauDuel();
  rpgFinDeTour(d); rpgFinDeTour(d);
  delete d.numeroTour;
  assert.equal(rpgNumeroTour(d), 3);
  rpgFinDeTour(d);
  assert.equal(d.numeroTour, 4);
});
