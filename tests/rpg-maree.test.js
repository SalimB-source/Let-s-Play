import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rpgNouveauDuelRiche as rpgNouveauDuel } from './helpers/rpg-duel-or.js';
import { rpgCibleAuto, rpgTourSorcierPreparationIA } from '../src/games/rpgDuel.js';
import { RPG_STORY_TOURS, deckHistoire } from '../src/games/rpgStoryTours.js';
import { RPG_DECK_SORCIER_BASE, cardById, cardColors, rpgValiderDeck } from '../src/games/rpgCards.js';
import { rpgJouerCreaturePrete as rpgJouerCreature } from './helpers/rpg-scene.js';

const duelVide = () => rpgNouveauDuel({ joueurDeck: [], sorcierDeck: [] });
const donner = (duel, cote, id) => duel[cote].main.push(id);
const mana = (duel, cote, couleur, n) => { duel[cote].mana[couleur] += n; };

test('Bakunawa, à son arrivée, se bat avec une créature adverse', () => {
  const duel = duelVide();
  duel.tour = 'joueur';
  donner(duel, 'sorcier', 'chien-du-guet');
  mana(duel, 'sorcier', 'sable', 2);
  const chien = rpgJouerCreature(duel, 'sorcier', 'chien-du-guet');
  assert.equal(chien.ok, true);
  donner(duel, 'joueur', 'bakunawa');
  mana(duel, 'joueur', 'eau', 4);
  const pvAvant = chien.entite.pv;
  const pose = rpgJouerCreature(duel, 'joueur', 'bakunawa', chien.entite.id);
  assert.equal(pose.ok, true, JSON.stringify(pose));
  // 3/6 se bat contre 2/2 : chacun inflige ses dégâts
  assert.ok(chien.entite.pv < pvAvant || duel.sorcier.cimetiere.includes(chien.entite.carteId), 'le chien a subi les dégâts de Bakunawa');
});

test('le sorcier IA ne lance jamais un contre : il le garde en main', () => {
  const duel = duelVide();
  duel.tour = 'sorcier';
  donner(duel, 'sorcier', 'contresort-des-abimes');
  mana(duel, 'sorcier', 'eau', 4);
  rpgTourSorcierPreparationIA(duel, () => 0.5);
  assert.ok(duel.sorcier.main.includes('contresort-des-abimes'), 'la carte reste en main');
});

test('le deck de départ du sorcier reste valide', () => {
  assert.equal(rpgValiderDeck(RPG_DECK_SORCIER_BASE).ok, true);
});

test('la Tour des Abysses garde ses quatre étapes mais reste neige/eau', () => {
  const tour = RPG_STORY_TOURS.find((t) => t.id === 'tour-des-abysses');
  assert.ok(tour);
  assert.equal(tour.etages.length, 4);
  const paquets = tour.etages.map((etage) => etage.deck);
  assert.equal(new Set(paquets).size, 4, 'les identifiants de progression sont stables');
  for (const deckId of paquets) {
    const cartes = deckHistoire(deckId);
    assert.equal(rpgValiderDeck(cartes).ok, true, deckId);
    assert.equal(cartes.length, 20);
    assert.deepEqual(new Set(cartes.flatMap((id) => cardColors(cardById(id)))), new Set(['neige', 'eau']));
  }
});

// ── Renvoi en main : Ressac et Courant de retour ───────────────────────────────
// L'effet `retour-main` du moteur : la créature visée quitte la table sans
// mourir et retourne dans la main de son propriétaire (ni cimetière, ni
// capacité de destruction).

/** Le sorcier pose une de ses créatures : elle devient la cible du renvoi. */
const jouerGros = (duel, cote) => {
  const resultat = rpgJouerCreature(duel, cote, 'seigneur-des-machoires');
  if (resultat.entite) Object.assign(resultat.entite, { tenaciteDisponible: false, tribut: 0 });
  return resultat;
};

test('l’IA vise la menace la plus lourde avec le Ressac', () => {
  const duel = duelVide();
  mana(duel, 'joueur', 'sable', 9);
  mana(duel, 'joueur', 'eau', 9); // le Seigneur des mâchoires est une créature d’Eau
  donner(duel, 'joueur', 'chien-du-guet');
  donner(duel, 'joueur', 'seigneur-des-machoires');
  rpgJouerCreature(duel, 'joueur', 'chien-du-guet');
  const seigneur = jouerGros(duel, 'joueur').entite;
  assert.equal(rpgCibleAuto(duel, 'sorcier', cardById('ressac')), seigneur.id,
    'le Seigneur pèse plus lourd que le Chien');
});
