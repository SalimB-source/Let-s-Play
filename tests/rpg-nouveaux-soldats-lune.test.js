import test from 'node:test';
import assert from 'node:assert/strict';
import { rpgNouveauDuelRiche as rpgNouveauDuel } from './helpers/rpg-duel-or.js';
import { cardById, RPG_ELEMENTS } from '../src/games/rpgCards.js';
import { rpgFinDeTour, rpgResoudreArriveeCiblee } from '../src/games/rpgDuel.js';
import { rpgJouerCreaturePrete as rpgJouerCreature } from './helpers/rpg-scene.js';

/** Scène préparée : la règle n'autorise qu'une invocation normale par camp et
 * par tour, mais un test qui installe un plateau en pose plusieurs. */
function quotaLibre(duel, cote) {
  if (duel?.moba) duel.moba.creaturesJouees[cote] = false;
  else if (duel?.[cote]) duel[cote].invocationNormaleJouee = false;
}
const ids = ['eclipse-silencieuse', 'gardienne-du-croissant', 'traqueur-des-nuits-sans-lune', 'sanguinaire-des-dunes', 'porte-etendard-de-leclipse', 'veilleuse-de-la-lune-givree'];
function duel() {
  const d = rpgNouveauDuel({ joueurDeck: [], sorcierDeck: [], rng: () => 0.5 });
  for (const cote of ['joueur', 'sorcier']) d[cote].mana = Object.fromEntries(RPG_ELEMENTS.map(e => [e, 20]));
  return d;
}
function poser(d, cote, id, cible = null, options = {}) {
  d[cote].main.push(id); quotaLibre(d, cote); // scène préparée, pas une seconde invocation du tour
  const res = rpgJouerCreature(d, cote, id, cible, options); assert.ok(res.ok, res.raison); return res.entite;
}
test('Porte-étendard renforce temporairement les Vampires alliés seulement', () => {
  const d = duel(); const vampire = poser(d, 'joueur', 'danseuse-des-ombres-de-dune'); const chien = poser(d, 'joueur', 'chien-du-guet');
  const porteur = poser(d, 'joueur', ids[4]); assert.deepEqual([vampire.def, chien.def, porteur.def], [4, 2, 5]);
  rpgFinDeTour(d); assert.deepEqual([vampire.def, chien.def, porteur.def], [2, 2, 3]);
});
test('Veilleuse gèle une créature adverse', () => {
  const d = duel(); const cible = poser(d, 'sorcier', 'dune-marchante');
  poser(d, 'joueur', ids[5], cible.id); assert.ok(cible.gelToursRestants > 0);
});
test('La Veilleuse est à la fois Viking et Vampire', async () => {
  const { cardHasPrintedType } = await import('../src/games/rpgCards.js');
  const veilleuse = cardById(ids[5]);
  assert.equal(veilleuse.cost, 3, 'la Veilleuse coûte trois manas');
  assert.ok(cardHasPrintedType(veilleuse, 'Viking'));
  assert.ok(cardHasPrintedType(veilleuse, 'Vampire'));
});

test('L’arrivée différée du Gardien confère le bouclier et +0/+2 à la même cible', () => {
  const d = duel(); const allie = poser(d, 'joueur', 'chien-du-guet');
  d.joueur.main.push(ids[1]);
  quotaLibre(d, 'joueur'); // le Gardien suit le Chien sur la même scène préparée
  const pose = rpgJouerCreature(d, 'joueur', ids[1], null, { cibleDifferee: true });
  assert.ok(pose.ok && pose.arriveeEnAttente);
  assert.equal(rpgResoudreArriveeCiblee(d, 'joueur', allie.id).ok, true);
  assert.equal(allie.bouclier, 1);
  assert.deepEqual([allie.atk, allie.def, allie.pv, allie.pvMax], [2, 4, 4, 4]);
});


test('le Sanguinaire est révélé au Souk et limité à un exemplaire mythique', async () => {
  const { carteReveleePar, COLLECTION_DEPART } = await import('../src/games/rpgCollection.js');
  const { cardCopyLimit } = await import('../src/games/rpgCards.js');
  assert.equal(cardCopyLimit(cardById(ids[3])), 1);
  assert.equal(COLLECTION_DEPART.includes(ids[3]), false);
  assert.equal(carteReveleePar(ids[3])?.etageId, 'necropole-4');
});

test('Traqueur : le coût en jeu, y compris le surcoût d’une arme, décide du sort de la cible', () => {
  const d = duel(); const cible = poser(d, 'sorcier', 'chien-du-guet');
  cible.coutBonusArme = 2; // coût imprimé 2, coût en jeu 4
  poser(d, 'joueur', ids[2], cible.id);
  assert.ok(d.sorcier.main.includes('chien-du-guet'));
  assert.ok(!d.sorcier.cimetiere.includes('chien-du-guet'));
});

test('l’IA choisit et joue le Traqueur contre une cible adverse', async () => {
  const { choisirCarteIA, choisirCibleAutoIA } = await import('../src/games/rpgAI.js');
  const d = duel(); const cible = poser(d, 'joueur', 'chien-du-guet'); d.tour = 'sorcier';
  d.sorcier.main.push(ids[2]);
  assert.equal(choisirCibleAutoIA(d, 'sorcier', cardById(ids[2])), cible.id);
  const coup = choisirCarteIA(d, 'sorcier', { profil: { niveau: 'recit', style: 'equilibre', profondeur: 0, tauxErreur: 0 } });
  assert.equal(coup?.carteId, ids[2]); assert.equal(coup?.cibleId, cible.id);
  assert.ok(rpgJouerCreature(d, 'sorcier', ids[2], coup.cibleId).ok);
  assert.ok(d.joueur.cimetiere.includes('chien-du-guet'));
});
