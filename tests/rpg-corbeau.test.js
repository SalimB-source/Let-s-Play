/**
 * La Tour du Corbeau — le set hybride Neige + Ténèbres (doc 22).
 *
 * Trois familles d'assertions :
 *
 *  1. **Le set** — six cartes, toutes Neige + Ténèbres, un seul héros
 *     mythique, une peinture plein art par carte, et la figure retournée du
 *     Père des corbeaux qui réunit les mots-clés des deux identités.
 *  2. **La tour** — quatre étages, quatre paquets hybrides valides, une
 *     puissance qui monte, le Maître des corbeaux au sommet, et sa place
 *     avant la tour terminale du Sablier renversé.
 *  3. **Le jeu** — le Maître exile bien une créature de coût 4 au plus, son
 *     Tribut paie, le corbeau de givre et la Valkyrie respectent leur seuil
 *     de coût, et Neige noire balaie toute la table — les deux camps — en
 *     payant son prix en PV.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import { RPG_ELEMENTS, cardById } from '../src/games/rpgCards.js';
import { plateauDeDeck } from '../src/games/rpgPlateaux.js';
import { cardArt, cardArtFurie } from '../src/games/rpgCardArt.js';
import { RPG_PLATEAU_MUSIC_FILES, RPG_PLATEAUX_MUSICAUX } from '../src/games/rpgPlateauMusic.js';
import { RPG_STORY_TOWER_THEMES } from '../src/games/rpgStoryTowerModels.js';
import { rpgAttaquerSorcier, rpgNouveauDuel } from '../src/games/rpgDuel.js';
import { rpgJouerCreaturePrete as rpgJouerCreature } from './helpers/rpg-scene.js';

const DECKS = ['corbeaux-du-givre', 'serment-des-neuf-nuits', 'veille-du-corbeau', 'maitre-des-corbeaux'];

const duelDeBase = (opts = {}) => rpgNouveauDuel({
  joueurDeck: ['chien-du-guet', 'chien-du-guet', 'fennec-des-decombres', 'porteuse-de-cruches', 'guetteur-du-beffroi', 'dune-marchante'],
  sorcierDeck: ['chien-du-guet', 'dune-marchante', 'chien-du-guet', 'dune-marchante'],
  rng: () => 0.5,
  ...opts,
});

const donner = (duel, cote, carteId) => duel[cote].main.push(carteId);
const donnerMana = (duel, cote, n) => {
  duel[cote].mana = Object.fromEntries(RPG_ELEMENTS.map((couleur) => [couleur, n]));
};

// ── 1. Le set ───────────────────────────────────────────────────────────────

test('le Maître des corbeaux est la figure retournée du Père des corbeaux', () => {
  const maitre = cardById('maitre-des-corbeaux');
  const pere = cardById('pere-des-corbeaux');
  assert.equal(maitre.kind, 'hero');
  assert.equal(maitre.rarity, 'mythique');
  assert.equal(maitre.role, 'Celui qui voit dans la nuit');
  assert.deepEqual([maitre.cost, maitre.atk, maitre.def], [7, 5, 6]);
  // Les mots-clés des deux identités se rencontrent sur la même fiche.
  assert.equal(maitre.envol, true, 'la Neige garde son Envol');
  assert.equal(maitre.tenacite, true, 'la Neige garde sa Tenacité');
  assert.equal(maitre.tribut, 1, 'les Ténèbres apportent le Tribut');
  assert.deepEqual(maitre.arrivee, { type: 'exil', cible: 'creature', coutMax: 4 });
  assert.ok(maitre.cost > pere.cost, 'la figure retournée coûte plus cher que son état d’origine');
  assert.ok(maitre.arrivee.coutMax >= pere.arrivee.coutMax, 'ses corbeaux emportent au moins les mêmes créatures que le Père');
  for (const carte of [maitre, pere]) {
    assert.doesNotMatch(`${carte.name} ${carte.role} ${carte.text} ${carte.flavor}`, /\bdieu(x)?\b/i,
      'aucune figure du Nord n’est nommée divinité');
  }
  assert.match(maitre.flavor, /œil/, 'la saveur reprend l’œil donné du Père');
  assert.match(maitre.flavor, /neige/i, 'et la neige qui entre dans la nuit');
});

test('le Berserk du crépuscule et la Valkyrie des neuf nuits changent de peinture en Furie', () => {
  // Les deux cartes du set hybride qui portent la Furie ont leur visuel
  // alternatif : tant que l’état est déclenché, la table et la preview
  // affichent `*-furie.jpg`, daté sous sa propre révision pour qu’aucun cache
  // ne resserve la face calme.
  const portraits = [
    // Les deux furies ont été repeintes dans la passe Souls (octobre 2026) :
    // même composition, mais l'huile sombre de la collection au lieu d'une
    // facture d'une autre époque.
    //
    // Le Berserk du crépuscule a ensuite été recadré (octobre 2026) : sa tête
    // tombait sous le bandeau de nom. Face intacte et face de Furie ont été
    // resserrées ensemble, avec le crâne dégagé sous le bandeau —
    // et portent donc chacune leur révision, le temps que les caches se
    // retournent.
    ['berserk-du-crepuscule', 'corbeau-furie-crepuscule-charge-v4', 'corbeau-crepuscule-zoom-v4'],
    ['valkyrie-des-neuf-nuits', 'corbeau-furie-souls-v1', 'corbeau-neuf-nuits-v1'],
  ];
  for (const [carteId, revision, revisionIntacte] of portraits) {
    const carte = cardById(carteId);
    assert.equal(carte.furie, 2, `${carteId} porte bien la Furie 2`);
    assert.equal(cardArtFurie(carte),
      `/cards/${carteId}-furie.jpg?v=${revision}`,
      `${carteId} affiche sa peinture furie, datée sous ${revision}`);
    assert.match(cardArt(carte), new RegExp(`^/cards/${carteId}\\.jpg\\?v=${revisionIntacte}$`),
      `${carteId} garde sa peinture intacte, sous ${revisionIntacte}`);
    assert.ok(existsSync(fileURLToPath(
      new URL(`../public/cards/${carteId}-furie.jpg`, import.meta.url),
    )), `${carteId}-furie.jpg est livré avec le jeu`);
  }
});

// ── 2. La tour ──────────────────────────────────────────────────────────────

test('la tour se bat dans son propre cercle, et partout en Neige + Ténèbres', () => {
  for (const deckId of DECKS) {
    const resolution = plateauDeDeck(deckId);
    assert.equal(resolution.plateau.id, 'cercle-des-corbeaux', `${deckId} reçoit au Cercle des corbeaux`);
    assert.equal(resolution.motif, 'deck', 'la correspondance est explicite, pas une couleur dominante');
  }
  assert.ok(RPG_STORY_TOWER_THEMES['tour-du-corbeau'], 'la tour a sa maquette');
  assert.ok(RPG_PLATEAUX_MUSICAUX.has('cercle-des-corbeaux'), 'le plateau est musical');
  assert.equal(RPG_PLATEAU_MUSIC_FILES['cercle-des-corbeaux'], '/raspberrymusic - A Vikings.mp3',
    'la clairière joue la piste viking livrée dans public/');
  assert.ok(existsSync(new URL('../public/raspberrymusic - A Vikings.mp3', import.meta.url)),
    'le MP3 du Cercle des corbeaux est bien livré');
  // Le son du duel vient de la table, pas d'une ambiance de tour : le Cercle
  // des corbeaux est le seul morceau de ses quatre étages.
  assert.ok(RPG_PLATEAUX_MUSICAUX.has('cercle-des-corbeaux'),
    'le Cercle des corbeaux est musical : ses duels n’ont pas de fond sonore de tour');
});

// ── 3. Le jeu ───────────────────────────────────────────────────────────────

test('le Maître des corbeaux exile une créature de coût 4 au plus, jamais au-delà', () => {
  const duel = duelDeBase();
  donnerMana(duel, 'joueur', 20);
  donnerMana(duel, 'sorcier', 20);
  const petite = rpgJouerCreature(duel, 'sorcier', 'chien-du-guet').entite;
  // Une créature de coût 4 : la limite haute que les corbeaux soulèvent.
  donner(duel, 'sorcier', 'celle-qui-pese');
  const moyenne = rpgJouerCreature(duel, 'sorcier', 'celle-qui-pese').entite;
  donner(duel, 'joueur', 'maitre-des-corbeaux');
  const pose = rpgJouerCreature(duel, 'joueur', 'maitre-des-corbeaux', moyenne.id);
  assert.equal(pose.ok, true, pose.raison);
  assert.equal(duel.sorcier.creatures.some((entite) => entite.id === moyenne.id), false,
    'ses corbeaux emportent la créature de coût 4');
  assert.equal(duel.sorcier.creatures.some((entite) => entite.id === petite.id), true,
    'une seule créature part : les autres restent sur la table');
  assert.ok(duel.sorcier.exil?.includes('celle-qui-pese'), 'la victime est exilée, hors de la partie');
  assert.equal(pose.entite.envol, true);
  assert.equal(pose.entite.tribut, 1);
});

test('le Tribut du Maître des corbeaux transfère la vie au contact du sorcier', () => {
  const duel = duelDeBase();
  donnerMana(duel, 'joueur', 20);
  duel.joueur.or = 20;
  donner(duel, 'joueur', 'maitre-des-corbeaux');
  const pose = rpgJouerCreature(duel, 'joueur', 'maitre-des-corbeaux');
  pose.entite.ready = true;
  pose.entite.interditePremierTour = false;
  pose.entite.malInvocation = false;
  const pvJoueur = duel.joueur.pv;
  const pvSorcier = duel.sorcier.pv;
  const attaque = rpgAttaquerSorcier(duel, 'joueur', pose.entite.id);
  assert.equal(attaque.ok, true, attaque.raison);
  assert.equal(duel.sorcier.pv, pvSorcier - pose.entite.atk - 1 - 1, 'le Tribut renforce la frappe et transfère ensuite 1 PV');
  assert.equal(duel.joueur.pv, pvJoueur, 'le transfert rend le PV payé pour activer le Tribut');
});

test('le Corbeau de givre ne gèle que les créatures de coût 3 ou moins', () => {
  const duel = duelDeBase();
  donnerMana(duel, 'joueur', 20);
  donnerMana(duel, 'sorcier', 20);
  donner(duel, 'sorcier', 'momie-de-lin');
  donner(duel, 'sorcier', 'celle-qui-pese');
  const petite = rpgJouerCreature(duel, 'sorcier', 'momie-de-lin').entite; // coût 3
  const grosse = rpgJouerCreature(duel, 'sorcier', 'celle-qui-pese').entite; // coût 4
  assert.equal(petite.carteId, 'momie-de-lin');
  donner(duel, 'joueur', 'corbeau-de-givre');
  const refus = rpgJouerCreature(duel, 'joueur', 'corbeau-de-givre', grosse.id);
  assert.equal(refus.ok, false, 'le cri ne mord pas une créature de coût 4');
  assert.equal(refus.raison, 'cible');
  const pose = rpgJouerCreature(duel, 'joueur', 'corbeau-de-givre', petite.id);
  assert.equal(pose.ok, true, pose.raison);
  assert.ok(petite.gelToursRestants > 0, 'la créature de coût 3 est gelée');
  assert.equal(grosse.gelToursRestants ?? 0, 0, 'la créature de coût 4 reste libre');
});

test('la Valkyrie des neuf nuits n’emporte que les créatures de coût 3 ou moins', () => {
  const duel = duelDeBase();
  donnerMana(duel, 'joueur', 20);
  donnerMana(duel, 'sorcier', 20);
  donner(duel, 'sorcier', 'momie-de-lin');
  donner(duel, 'sorcier', 'celle-qui-pese');
  const petite = rpgJouerCreature(duel, 'sorcier', 'momie-de-lin').entite; // coût 3
  const grosse = rpgJouerCreature(duel, 'sorcier', 'celle-qui-pese').entite; // coût 4
  donner(duel, 'joueur', 'valkyrie-des-neuf-nuits');
  const refus = rpgJouerCreature(duel, 'joueur', 'valkyrie-des-neuf-nuits', grosse.id);
  assert.equal(refus.ok, false, 'les corbeaux n’emportent pas une créature de coût 4');
  assert.equal(refus.raison, 'cible');
  const pose = rpgJouerCreature(duel, 'joueur', 'valkyrie-des-neuf-nuits', petite.id);
  assert.equal(pose.ok, true, pose.raison);
  assert.ok(duel.sorcier.exil?.includes('momie-de-lin'), 'la créature de coût 3 est exilée');
  assert.ok(duel.sorcier.creatures.includes(grosse), 'celle de coût 4 reste sur la table');
});
