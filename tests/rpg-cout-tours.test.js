import test from 'node:test';
import assert from 'node:assert/strict';
import { cardById } from '../src/games/rpgCards.js';
import { rpgNouveauDuel, rpgFinDeTour, rpgActiverCapacite, rpgCartesRenfortChoisi, rpgResoudreRenfortChoisi, rpgMulligan, rpgDemarrerManaEssai } from '../src/games/rpgDuel.js';
import { invocationPossible, retoursAuDeckInvocation } from '../src/games/rpgInvocation.js';
import { rpgPvpAppliquer, rpgPvpVue } from '../src/games/rpgPvp.js';
import { rpgMobaNouveauDuel, rpgMobaTerminerTour, rpgMobaPasserFinDeTour, rpgMobaPeutPayer } from '../src/games/rpgMobaLocal.js';
import { rpgJouerCreaturePrete as rpgJouerCreature, rpgMobaJouerCreaturePrete as rpgMobaJouerCreature } from './helpers/rpg-scene.js';

const cout6 = 'lionne-du-midi-ardent';

test('le compteur commence à 1 et augmente à chaque changement de joueur', () => {
  const d = rpgNouveauDuel();
  assert.equal(d.numeroTour, 1); assert.equal(d.tour, 'joueur');
  rpgFinDeTour(d); assert.equal(d.numeroTour, 2); assert.equal(d.tour, 'sorcier');
  rpgFinDeTour(d); assert.equal(d.numeroTour, 3); assert.equal(d.tour, 'joueur');
  assert.equal(rpgPvpVue(d, 'sorcier').numeroTour, 3);
});

test('coûts 2, 3 et 6 : refus avant, autorisés au tour égal, sans retour au deck', () => {
  for (const id of ['gardienne-des-portes-de-sable', 'vampire-des-braises', cout6]) {
    const c = cardById(id), d = rpgNouveauDuel(); d.joueur.main = [id, 'chien-du-guet'];
    d.numeroTour = c.cost - 1; d.premierTour = false;
    const avant = JSON.stringify(d);
    assert.equal(invocationPossible(d, 'joueur', c), false);
    assert.equal(rpgJouerCreature(d, 'joueur', id).raison, 'tour-insuffisant');
    assert.equal(JSON.stringify(d), avant);
    d.numeroTour = c.cost;
    assert.equal(retoursAuDeckInvocation(c), 0);
    assert.ok(invocationPossible(d, 'joueur', c));
    const deck = [...d.joueur.deck];
    assert.ok(rpgJouerCreature(d, 'joueur', id, null, { retourIds: ['chien-du-guet'] }).ok);
    assert.deepEqual(d.joueur.main, ['chien-du-guet']); assert.deepEqual(d.joueur.deck, deck);
  }
});

test('PvP : l’arbitre interdit le coût 6 au tour 5 et accepte au tour 6', () => {
  const d = rpgNouveauDuel({ pvp: true }); d.mulliganFait = { joueur: true, sorcier: true }; d.joueur.main = [cout6];
  d.numeroTour = 5;
  const intention = { type: 'jouer-carte', carteId: cout6 };
  assert.equal(rpgPvpAppliquer(d, 'joueur', intention).raison, 'tour-insuffisant');
  d.numeroTour = 6;
  assert.ok(rpgPvpAppliquer(d, 'joueur', intention).ok);
});

test('Conquête : même limite et compteur, sans sélection de carte à remettre', () => {
  const deck = Array(30).fill('chien-du-guet');
  const d = rpgMobaNouveauDuel({ joueurDeck: deck, sorcierDeck: deck, rng: () => .5 });
  rpgMulligan(d, 'joueur', []); rpgMulligan(d, 'sorcier', []); rpgDemarrerManaEssai(d);
  d.joueur.main = [cout6, 'chien-du-guet']; d.numeroTour = 5;
  assert.equal(rpgMobaPeutPayer(d, 'joueur', cardById(cout6)), false);
  assert.equal(rpgMobaJouerCreature(d, 'joueur', cout6, 'left', 0).raison, 'tour-insuffisant');
  d.numeroTour = 6;
  assert.ok(rpgMobaPeutPayer(d, 'joueur', cardById(cout6)));
  assert.ok(rpgMobaJouerCreature(d, 'joueur', cout6, 'left', 0, { retourIds: ['chien-du-guet'] }).ok);
  assert.deepEqual(d.joueur.main, ['chien-du-guet']);
  assert.ok(rpgMobaTerminerTour(d, 'joueur').ok); assert.ok(rpgMobaPasserFinDeTour(d, 'sorcier').ok);
  assert.equal(d.numeroTour, 7); assert.equal(d.tour, 'sorcier');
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

test('une invocation spéciale respecte ses conditions mais ignore le seuil de tour', () => {
  const d = rpgNouveauDuel({ pvp: true }); d.premierTour = false;
  const id = 'le-chasseur-d-ocracoke'; d.joueur.main = [id];
  d.sorcier.creatures.push({ id: 'pirate', carteId: 'le-brulot', name: 'Le Brûlot', pv: 3, pvMax: 3, ready: true });
  assert.equal(d.numeroTour, 1); assert.equal(cardById(id).cost, 6);
  assert.ok(invocationPossible(d, 'joueur', cardById(id)));
  assert.equal(rpgJouerCreature(d, 'joueur', id, null, { invocationNormale: true }).raison, 'tour-insuffisant');
  const r = rpgJouerCreature(d, 'joueur', id);
  assert.ok(r.ok, JSON.stringify(r));
  assert.equal(d.joueur.invocationNormaleJouee ?? false, false);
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

test('Conquête : le choix normal reste soumis au tour même si une spéciale est disponible', async () => {
  const { rpgMobaInvocationSpecialeDisponible, rpgMobaPasserCreature } = await import('../src/games/rpgMobaLocal.js');
  const deck = Array(30).fill('chien-du-guet');
  const d = rpgMobaNouveauDuel({ joueurDeck: deck, sorcierDeck: deck, rng: () => .5 });
  rpgMulligan(d, 'joueur', []); rpgMulligan(d, 'sorcier', []); rpgDemarrerManaEssai(d);
  d.tour = 'sorcier'; d.numeroTour = 6; d.sorcier.main = ['le-brulot'];
  const pirate = rpgMobaJouerCreature(d, 'sorcier', 'le-brulot', 'left', 0);
  assert.ok(pirate.ok, JSON.stringify(pirate));
  d.tour = 'joueur'; d.numeroTour = 1; d.joueur.main = ['le-chasseur-d-ocracoke'];
  assert.equal(rpgMobaInvocationSpecialeDisponible(d, 'joueur', 'le-chasseur-d-ocracoke'), true);
  assert.equal(rpgMobaJouerCreature(d, 'joueur', 'le-chasseur-d-ocracoke', 'left', 0, { invocationNormale: true }).raison, 'tour-insuffisant');
  const annonce = rpgMobaJouerCreature(d, 'joueur', 'le-chasseur-d-ocracoke', 'left', 0, { ouvrirReponse: true });
  assert.equal(annonce.creatureEnAttente, true, JSON.stringify(annonce));
  assert.ok(rpgMobaPasserCreature(d, 'sorcier').ok);
  assert.ok(d.joueur.creatures.some(e => e.carteId === 'le-chasseur-d-ocracoke'));
  assert.equal(d.numeroTour, 1);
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
