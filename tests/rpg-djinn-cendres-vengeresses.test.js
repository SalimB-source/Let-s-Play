import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { rpgNouveauDuelRiche as rpgNouveauDuel } from './helpers/rpg-duel-or.js';
import { RPG_ELEMENTS, cardById, cardHasPrintedType, RPG_DECK_SORCIER_BASE } from '../src/games/rpgCards.js';
import { RPG_REVELATIONS_PAR_ETAGE } from '../src/games/rpgCollection.js';
import { rpgBlesserCreature } from '../src/games/rpgDuel.js';
import { rpgJouerCreaturePrete as rpgJouerCreature } from './helpers/rpg-scene.js';

/** Scène préparée : la règle n'autorise qu'une invocation normale par camp et
 * par tour, mais un test qui installe un plateau en pose plusieurs. */
function quotaLibre(duel, cote) {
  if (duel?.moba) duel.moba.creaturesJouees[cote] = false;
  else if (duel?.[cote]) duel[cote].invocationNormaleJouee = false;
}

const ID = 'djinn-des-cendres-vengeresses';
const partie = () => {
  const d = rpgNouveauDuel({ joueurDeck: [], sorcierDeck: [], rng: () => 0.5 });
  for (const cote of ['joueur', 'sorcier']) d[cote].mana = Object.fromEntries(RPG_ELEMENTS.map((element) => [element, 40]));
  return d;
};
function poser(d, cote, id) {
  d[cote].main.push(id);
  quotaLibre(d, cote); // scène préparée, pas une seconde invocation du tour
  const resultat = rpgJouerCreature(d, cote, id);
  assert.equal(resultat.ok, true, `${id} : ${resultat.raison}`);
  return resultat.entite;
}

test('le Djinn 4 mana 3/3 possède son illustration, son type et une place dans le jeu', () => {
  const carte = cardById(ID);
  assert.deepEqual([carte.element, carte.cost, carte.atk, carte.def], ['braise', 4, 3, 3]);
  assert.equal(cardHasPrintedType(carte, 'Djinn'), true);
  assert.deepEqual(carte.mortAlliee, { type: 'degats-sorcier', amount: 1 });
  assert.ok(existsSync(new URL(`../public/cards/${ID}.jpg`, import.meta.url)));
  assert.ok(RPG_REVELATIONS_PAR_ETAGE['souk-3'].includes(ID), 'la carte est découvrable');
  assert.ok(RPG_DECK_SORCIER_BASE.includes(ID), 'la Cour des Djinns peut la jouer');
});

test('chaque mort alliée frappe le sorcier adverse, mais pas une mort ennemie ni la sienne', () => {
  const d = partie();
  const djinn = poser(d, 'joueur', ID);
  const allie1 = poser(d, 'joueur', 'chien-du-guet');
  const allie2 = poser(d, 'joueur', 'chien-du-guet');
  const ennemi = poser(d, 'sorcier', 'chien-du-guet');
  const pv = d.sorcier.pv;
  rpgBlesserCreature(d, 'sorcier', ennemi.id, 10);
  assert.equal(d.sorcier.pv, pv);
  rpgBlesserCreature(d, 'joueur', allie1.id, 10);
  rpgBlesserCreature(d, 'joueur', allie2.id, 10);
  assert.equal(d.sorcier.pv, pv - 2);
  assert.equal(d.sorcier.degatsRecus, 2);
  rpgBlesserCreature(d, 'joueur', djinn.id, 10);
  assert.equal(d.sorcier.pv, pv - 2, 'sa propre mort ne déclenche rien');
});

test('deux Djinns cumulent leurs dégâts et le bouclier adverse absorbe les coups', () => {
  const d = partie();
  const premier = poser(d, 'joueur', ID);
  poser(d, 'joueur', ID);
  const allie = poser(d, 'joueur', 'chien-du-guet');
  d.sorcier.bouclier = 1;
  rpgBlesserCreature(d, 'joueur', allie.id, 10);
  assert.equal(d.sorcier.bouclier, 0);
  assert.equal(d.sorcier.pv, 24);
  assert.equal(d.sorcier.degatsRecus, 1);
  rpgBlesserCreature(d, 'joueur', premier.id, 10);
  assert.equal(d.sorcier.pv, 23, 'l’autre Djinn réagit à la mort de son congénère');
});

test('un Djinn contrôlé par le sorcier inflige le dégât au joueur', () => {
  const d = partie();
  poser(d, 'sorcier', ID);
  const allie = poser(d, 'sorcier', 'chien-du-guet');
  rpgBlesserCreature(d, 'sorcier', allie.id, 10);
  assert.equal(d.joueur.pv, 24);
  assert.equal(d.sorcier.pv, 25);
});
