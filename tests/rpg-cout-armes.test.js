import test from 'node:test';
import assert from 'node:assert/strict';
import { RPG_ARME_CARDS, cardById } from '../src/games/rpgCards.js';
import { RPG_TOUR_OUBLIEE_ARMES } from '../src/games/rpgTourOubliee.js';
import { RPG_MODE_MANA_ESSAI } from '../src/games/rpgManaEssai.js';
import { invocationPossible, limiteTourArme, rpgNumeroTour } from '../src/games/rpgInvocation.js';
import { rpgMulligan, rpgDemarrerManaEssai, rpgActiverCapacite } from '../src/games/rpgDuel.js';
import { MOBA_ARMES, rpgMobaPeutPayer, rpgMobaPasserSort } from '../src/games/rpgMobaLocal.js';
import { rpgPvpAppliquer } from '../src/games/rpgPvp.js';
import { choisirCarteIA } from '../src/games/rpgAI.js';
import { rpgMobaChoisirMagieIA } from '../src/games/rpgMobaAI.js';
import { rpgNouveauDuel, rpgMobaNouveauDuel } from './helpers/rpg-duel-or.js';
import { rpgJouerCreaturePrete as rpgJouerCreature, rpgMobaJouerCreaturePrete as rpgMobaJouerCreature, rpgJouerArmeEnScene as rpgJouerArme, rpgMobaJouerArmeEnScene as rpgMobaJouerArme } from './helpers/rpg-scene.js';

const armes = [...RPG_ARME_CARDS, ...RPG_TOUR_OUBLIEE_ARMES];
function table(mode, distance = false, cote = 'joueur') {
  const deck = Array(30).fill('chien-du-guet');
  const d = (mode === 'moba' ? rpgMobaNouveauDuel : rpgNouveauDuel)({ joueurDeck: deck, sorcierDeck: deck, modeMana: RPG_MODE_MANA_ESSAI, pvp: mode === 'pvp', rng: () => .5 });
  assert.ok(rpgMulligan(d, 'joueur', []).ok && rpgMulligan(d, 'sorcier', []).ok && rpgDemarrerManaEssai(d).ok);
  d.numeroTour = 10; d.tour = cote;
  const creature = distance ? 'tislit-des-aures' : 'chien-du-guet';
  d[cote].main = [creature];
  const pose = mode === 'moba' ? rpgMobaJouerCreature(d, cote, creature, 'left', 0) : rpgJouerCreature(d, cote, creature);
  assert.ok(pose.ok, JSON.stringify(pose));
  return { d, porteur: pose.entite };
}
function jouer(d, mode, cote, id, cibleId, options = {}) {
  if (mode === 'moba') return rpgMobaJouerArme(d, cote, id, cibleId, options);
  if (mode === 'pvp') return rpgPvpAppliquer(d, cote, { type: 'jouer-carte', carteId: id, cibleId });
  return rpgJouerArme(d, cote, id, cibleId);
}

test('chaque arme du catalogue et de la Tour oubliée possède un coût entier de 1 à 5', () => {
  assert.equal(armes.length, 25);
  for (const arme of armes) {
    assert.equal(cardById(arme.id).cost, arme.cost, arme.id);
    assert.ok(Number.isInteger(arme.cost) && arme.cost >= 1 && arme.cost <= 5, arme.id);
  }
  assert.ok(cardById('baton-des-citernes').cost > cardById('sandales-de-tislit').cost);
  assert.ok(cardById('takouba-de-tin-hinan').cost > cardById('sandales-de-tislit').cost);
});

for (const arme of armes) test(`${arme.id} : seuil inclusif en Duel et lecture commune de la main`, () => {
  const { d, porteur } = table('duel', arme.porteeArme === 'distance');
  d.joueur.main = [arme.id];
  if (arme.cost > 1) {
    d.numeroTour = arme.cost - 1;
    const avant = JSON.stringify(d);
    assert.equal(invocationPossible(d, 'joueur', arme), false);
    assert.deepEqual(rpgJouerArme(d, 'joueur', arme.id, porteur.id), { ok: false, raison: 'tour-insuffisant' });
    assert.equal(JSON.stringify(d), avant, 'refus sans dépenser ni modifier le plateau');
  }
  d.numeroTour = arme.cost;
  assert.equal(invocationPossible(d, 'joueur', arme), true);
  const r = rpgJouerArme(d, 'joueur', arme.id, porteur.id);
  assert.ok(r.ok, `${arme.id} au tour ${arme.cost} : ${JSON.stringify(r)}`);
  assert.equal(porteur.arme?.carteId, arme.id);
});

for (const mode of ['moba', 'pvp']) for (const cote of ['joueur', 'sorcier']) test(`${mode} ${cote} : contrôle avant et au tour correspondant`, () => {
  const { d, porteur } = table(mode, false, cote);
  const arme = cardById('takouba-de-tin-hinan');
  d[cote].main = [arme.id]; d.numeroTour = arme.cost - 1;
  const avant = JSON.stringify(d);
  if (mode === 'moba') assert.equal(rpgMobaPeutPayer(d, cote, arme), false);
  assert.equal(jouer(d, mode, cote, arme.id, porteur.id).raison, 'tour-insuffisant');
  assert.equal(JSON.stringify(d), avant);
  d.numeroTour = arme.cost;
  if (mode === 'moba') assert.equal(rpgMobaPeutPayer(d, cote, arme), true);
  assert.ok(jouer(d, mode, cote, arme.id, porteur.id).ok);
  assert.equal(d[cote].creatures.find(e => e.id === porteur.id).arme.carteId, arme.id);
});

test('les armes auditées pour la Conquête respectent le même seuil', () => {
  for (const id of MOBA_ARMES) {
    const arme = cardById(id), { d, porteur } = table('moba', arme.porteeArme === 'distance');
    d.joueur.main = [id]; d.numeroTour = arme.cost - 1;
    if (arme.cost > 1) {
      assert.equal(rpgMobaPeutPayer(d, 'joueur', arme), false, id);
      assert.equal(rpgMobaJouerArme(d, 'joueur', id, porteur.id).raison, 'tour-insuffisant', id);
    }
    d.numeroTour = arme.cost;
    const r = rpgMobaJouerArme(d, 'joueur', id, porteur.id);
    assert.ok(r.ok, `${id}: ${JSON.stringify(r)}`);
  }
});

test('une arme vivante ne crée pas son porteur avant le tour requis', () => {
  const { d } = table('moba');
  const arme = cardById('lame-des-ergs'); d.joueur.main = [arme.id]; d.numeroTour = arme.cost - 1;
  const avant = JSON.stringify(d);
  assert.equal(rpgMobaJouerArme(d, 'joueur', arme.id, null, { laneId: 'left', slot: 1 }).raison, 'tour-insuffisant');
  assert.equal(JSON.stringify(d), avant);
  d.numeroTour = arme.cost;
  assert.ok(rpgMobaJouerArme(d, 'joueur', arme.id, null, { laneId: 'left', slot: 1 }).ok);
  assert.ok(d.joueur.creatures.some(e => e.arme?.carteId === arme.id));
});

test('une arme annoncée à temps se résout après la réponse', () => {
  const { d, porteur } = table('moba'); const arme = cardById('sandales-de-tislit');
  d.numeroTour = arme.cost; d.joueur.main = [arme.id];
  assert.equal(rpgMobaJouerArme(d, 'joueur', arme.id, porteur.id, { ouvrirReponse: true }).sortEnAttente, true);
  assert.ok(rpgMobaPasserSort(d, 'sorcier').ok);
  assert.equal(porteur.arme?.carteId, arme.id);
});

test('une récupération par effet équipe sans jouer la carte depuis la main', () => {
  const { d } = table('duel'); d.joueur.invocationNormaleJouee = false;
  d.joueur.main = ['chercheuse-des-armes-ensevelies'];
  const chercheuse = rpgJouerCreature(d, 'joueur', 'chercheuse-des-armes-ensevelies').entite;
  assert.ok(chercheuse);
  d.numeroTour = 1; d.premierTour = false; d.joueur.cimetiere = ['takouba-de-tin-hinan'];
  const resultat = rpgActiverCapacite(d, 'joueur', chercheuse.id, chercheuse.id, { armeCarteId: 'takouba-de-tin-hinan' });
  assert.ok(resultat.ok, JSON.stringify(resultat));
  assert.equal(chercheuse.arme?.carteId, 'takouba-de-tin-hinan');
});

test('anciennes sauvegardes : le seuil utilise le compteur reconstruit depuis le journal', () => {
  const arme = cardById('sandales-de-tislit');
  const duel = { log: ['— Au tour du sorcier.'] };
  assert.equal(rpgNumeroTour(duel), 2);
  assert.equal(limiteTourArme(duel, arme), null);
  duel.log = [];
  assert.equal(limiteTourArme(duel, arme), 'tour-insuffisant');
});

for (const mode of ['duel', 'moba', 'pvp']) test(`${mode} : plusieurs armes autorisées le même tour, sans mana`, () => {
  const { d, porteur } = table(mode);
  d.numeroTour = 5;
  for (const couleur of Object.keys(d.joueur.mana)) d.joueur.mana[couleur] = 0;
  const manaAvant = JSON.stringify(d.joueur.mana);
  d.joueur.main = ['sandales-de-tislit', 'takouba-de-tin-hinan'];
  assert.ok(jouer(d, mode, 'joueur', 'sandales-de-tislit', porteur.id).ok);
  assert.ok(jouer(d, mode, 'joueur', 'takouba-de-tin-hinan', porteur.id).ok);
  assert.equal(d.joueur.creatures.find(e => e.id === porteur.id).arme.carteId, 'takouba-de-tin-hinan');
  assert.equal(JSON.stringify(d.joueur.mana), manaAvant);
});

test('les Sandales ailées conviennent aussi à Tislit et à sa portée à distance', () => {
  const { d, porteur } = table('duel', true);
  d.numeroTour = 2; d.joueur.main = ['sandales-de-tislit'];
  assert.ok(rpgJouerArme(d, 'joueur', 'sandales-de-tislit', porteur.id).ok);
  assert.equal(porteur.envol, true);
});

for (const mode of ['duel', 'moba']) test(`${mode} : l'IA n'annonce pas une arme avant son tour`, () => {
  const { d } = table(mode, false, 'sorcier');
  const arme = cardById('takouba-de-tin-hinan');
  d.sorcier.main = [arme.id]; d.numeroTour = arme.cost - 1;
  const avant = JSON.stringify(d);
  const choix = mode === 'moba' ? rpgMobaChoisirMagieIA(d, 'sorcier') : choisirCarteIA(d, 'sorcier');
  assert.equal(choix, null);
  assert.equal(JSON.stringify(d), avant, 'la simulation IA ne modifie pas la partie');
});
