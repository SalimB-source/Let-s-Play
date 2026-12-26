import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import jpeg from 'jpeg-js';

import { RPG_DUEL_CARDS, cardById, duelCardById, rpgValiderDeck } from '../src/games/rpgCards.js';
import { RPG_BOSS_CARTES, RPG_BOSS_COUT, bossDeTour, estBossTour } from '../src/games/rpgBossTours.js';
import { RPG_ETAL_NIVEAU_MAX, rpgNiveauEtal } from '../src/games/rpgEtal.js';
import { bossDebloque, depensePermiseAvantBoss, epargneDuTour } from '../src/games/rpgBossIA.js';
import { ajouterCarteEnMainOuReserve } from '../src/games/rpgAscension.js';
import { RPG_STORY_TOURS, deckHistoire } from '../src/games/rpgStoryTours.js';
import { texteActivation } from '../src/games/rpgActivationTexte.js';
import { rngSeme } from '../src/games/rpgHasard.js';
import { choisirActivationIA } from '../src/games/rpgAI.js';
import { rpgChoisirAttaqueIndividuelleClassiqueIA, rpgCiblesIndividuellesClassique } from '../src/games/rpgCombatIndividuelClassique.js';
import { rpgActiverCapacite, rpgAmeliorerStructureIA, rpgDemarrerManaEssai, rpgPreparerBossIA, rpgFinDeTour, rpgNouveauDuel, rpgPeutAttaquer, rpgSorcierAnnonceSuivante, rpgSorcierResoudreAnnonce, rpgTourSorcierPreparationIA } from '../src/games/rpgDuel.js';

const DECK = deckHistoire(RPG_STORY_TOURS[0].etages.at(-1).deck);
const nouveau = (options = {}) => rpgNouveauDuel({
  joueurDeck: DECK, sorcierDeck: DECK, sorcierIA: RPG_STORY_TOURS[0].etages.at(-1).ia,
  sorcierBoss: 'titan-des-heures', modeMana: 'essai', lignes: true, etal: true, structuresEvolutives: true,
  rng: () => 0.42, ...options,
});
const tourSorcier = (options) => {
  const duel = nouveau(options);
  Object.assign(duel, { tour: 'sorcier', phase: 'principale' });
  return duel;
};

test('chaque tour a son boss à 10, au dernier étage seulement', () => {
  assert.equal(RPG_BOSS_CARTES.length, RPG_STORY_TOURS.length);
  for (const tour of RPG_STORY_TOURS) {
    const boss = bossDeTour(tour.id);
    assert.ok(boss, tour.id);
    assert.equal(boss.cost, 10);
    assert.ok(boss.atk >= 5 && boss.atk <= 7 && boss.def >= 10, boss.id);
    assert.deepEqual(tour.etages.map((etage) => etage.boss ?? null),
      tour.etages.map((_, i) => (i === tour.etages.length - 1 ? boss.id : null)));
  }
});

test('le joueur ne peut ni obtenir ni jouer un boss', () => {
  for (const boss of RPG_BOSS_CARTES) {
    assert.equal(cardById(boss.id)?.id, boss.id);
    assert.equal(duelCardById(boss.id)?.id, boss.id);
    assert.ok(!RPG_DUEL_CARDS.some((carte) => carte.id === boss.id));
    assert.equal(rpgValiderDeck([...DECK.slice(1), boss.id]).ok, false);
  }
  const duel = nouveau();
  assert.equal(duel.joueur.reserveBoss, undefined);
  assert.equal(nouveau({ pvp: true }).sorcier.reserveBoss, undefined);
  assert.equal(nouveau({ sorcierBoss: 'tarek' }).sorcier.reserveBoss, undefined);
});

test('le boss attend hors de la main et du paquet, et y revient', () => {
  const { sorcier } = nouveau();
  assert.deepEqual(sorcier.reserveBoss, ['titan-des-heures']);
  assert.ok(![...sorcier.main, ...sorcier.deck].some(estBossTour));
  sorcier.reserveBoss = [];
  assert.equal(ajouterCarteEnMainOuReserve(sorcier, 'titan-des-heures'), 'reserveBoss');
  assert.deepEqual(sorcier.reserveBoss, ['titan-des-heures']);
});

test('dès qu’il a 10 or, le gardien annonce son boss', () => {
  const duel = tourSorcier();
  Object.assign(duel.sorcier, { or: RPG_BOSS_COUT, etalNiveau: RPG_ETAL_NIVEAU_MAX });
  assert.equal(rpgSorcierAnnonceSuivante(duel, () => 0.42)?.carteId, 'titan-des-heures');
});

test('avant son boss, le gardien achète et améliore sa Structure normalement', () => {
  const duel = tourSorcier();
  Object.assign(duel.sorcier, { or: 3 });
  assert.equal(depensePermiseAvantBoss(duel, 'sorcier', 3), true);
  assert.equal(rpgPreparerBossIA(duel, 'sorcier').ok, false);
  let cartes = 0;
  // Plusieurs graines : l'offre du shop, tirée au hasard, décide des achats.
  for (const graine of [1, 2, 3, 4, 5, 6, 7]) {
    const rng = rngSeme(graine);
    const partie = nouveau({ rng });
    rpgDemarrerManaEssai(partie);
    for (let tour = 1; tour <= 4; tour += 1) {
      rpgFinDeTour(partie);
      assert.equal(partie.tour, 'sorcier');
      cartes += rpgTourSorcierPreparationIA(partie, rng).length;
      rpgFinDeTour(partie);
    }
    assert.ok(partie.sorcier.structure.niveauStructure >= 2, 'aucune amélioration');
  }
  assert.ok(cartes >= 1, 'aucune carte jouée');
});

test('le gardien paie son boss avec son seul or, mis de côté tour après tour', () => {
  const duel = tourSorcier();
  const camp = duel.sorcier;
  Object.assign(camp, { or: 4, etalNiveau: RPG_ETAL_NIVEAU_MAX, epargneBoss: 3 });
  camp.structure.niveauStructure = 3;
  assert.equal(epargneDuTour(duel, 'sorcier', 5), 0, 'la Structure passe d’abord');
  camp.structure.niveauStructure = 4;
  assert.equal(epargneDuTour(duel, 'sorcier', 5), 5);
  assert.equal(epargneDuTour(duel, 'joueur', 5), 0);
  assert.equal(depensePermiseAvantBoss(duel, 'sorcier', 1), true);
  assert.equal(depensePermiseAvantBoss(duel, 'sorcier', 2), false);
  // Une attaque mortelle en deux tours : l'épargne sert d'abord à survivre.
  duel.joueur.creatures = [entiteDe('dragon-du-brasier', 'joueur', 0, { atk: 40 })];
  assert.equal(depensePermiseAvantBoss(duel, 'sorcier', 2), true);
  // À 9 or, rien ne complète la somme ; à 10, le boss passe avant tout.
  camp.or = RPG_BOSS_COUT - 1;
  rpgPreparerBossIA(duel, 'sorcier');
  assert.equal(camp.or, RPG_BOSS_COUT - 1);
  assert.notEqual(rpgSorcierAnnonceSuivante(duel, () => 0.42)?.carteId, 'titan-des-heures');
  Object.assign(duel, { annonce: null, fenetreReponse: false });
  camp.or = RPG_BOSS_COUT;
  assert.equal(depensePermiseAvantBoss(duel, 'sorcier', 1), false);
  assert.equal(rpgSorcierAnnonceSuivante(duel, () => 0.42)?.carteId, 'titan-des-heures');
  assert.equal(rpgSorcierResoudreAnnonce(duel).ok, true);
  assert.equal(camp.or, 0);
});

test('au dernier étage, le gardien ne reçoit aucun or de plus que le joueur', () => {
  const partie = nouveau();
  for (let tour = 1; tour <= 6; tour += 1) {
    assert.equal(partie.joueur.or, tour);
    rpgFinDeTour(partie);
    assert.equal(partie.sorcier.or, tour);
    rpgFinDeTour(partie);
  }
});

test('le boss attend un étal amélioré deux fois, que le gardien paie en chemin', () => {
  const duel = tourSorcier();
  Object.assign(duel.sorcier, { or: 12, toursRevenuOr: 1 });
  assert.notEqual(rpgSorcierAnnonceSuivante(duel, () => 0.42)?.carteId, 'titan-des-heures');
  duel.annonce = null;
  duel.fenetreReponse = false;
  for (const [toursRevenuOr, niveau] of [[3, 1], [4, 2], [5, 2], [6, 3]]) {
    Object.assign(duel.sorcier, { or: 2, toursRevenuOr });
    rpgPreparerBossIA(duel, 'sorcier');
    assert.equal(rpgNiveauEtal(duel.sorcier), niveau, `tour ${toursRevenuOr}`);
  }
  assert.equal(bossDebloque(duel), true);
});

test('quand sa ligne est pleine, le gardien sacrifie la créature la plus faible', () => {
  const duel = tourSorcier();
  Object.assign(duel.sorcier, { or: RPG_BOSS_COUT, etalNiveau: RPG_ETAL_NIVEAU_MAX });
  duel.sorcier.creatures = Array.from({ length: 8 }, (_, i) => ({
    id: `s${i}`, carteId: 'tarek', name: 'Tarek', atk: 2 + i, pv: 3, pvMax: 3, emplacement: i, ready: true,
  }));
  const avant = duel.sorcier.creatures.length;
  assert.equal(rpgPreparerBossIA(duel, 'sorcier').ok, true);
  assert.equal(duel.sorcier.creatures.length, avant - 1);
  assert.equal(rpgPreparerBossIA(duel, 'sorcier').ok, false);
});

test('chaque boss a son illustration 4:5', () => {
  for (const boss of RPG_BOSS_CARTES) {
    const fichier = fileURLToPath(new URL(`../public/cards/${boss.art}.jpg`, import.meta.url));
    assert.ok(existsSync(fichier), `illustration manquante : ${boss.id}`);
    const { width, height } = jpeg.decode(readFileSync(fichier), { maxMemoryUsageInMB: 512 });
    assert.deepEqual([width, height], [768, 960], boss.id);
  }
});

const entiteDe = (id, cote, emplacement, plus = {}) => {
  const carte = cardById(id);
  return { id: `${cote}-${emplacement}`, carteId: id, name: carte.name, atk: carte.atk, def: carte.def, pv: carte.def,
    pvMax: carte.def, emplacement, campPose: cote, ready: true, malInvocation: false, defenseur: Boolean(carte.defenseur), ...plus };
};
const faceAuBoss = (tour, pvColosse) => {
  const { boss, ia } = tour.etages.at(-1);
  const duel = tourSorcier({ sorcierBoss: boss, sorcierIA: ia });
  Object.assign(duel, { premierTour: false, numeroTour: 12 });
  duel.sorcier.reserveBoss = [];
  duel.sorcier.creatures = [entiteDe(boss, 'sorcier', 0)];
  duel.joueur.creatures = ['dragon-du-brasier', 'chien-du-guet', 'chien-du-guet']
    .map((id, i) => entiteDe(id, 'joueur', i, i ? {} : { pv: pvColosse, pvMax: pvColosse }));
  return duel;
};

for (const tour of RPG_STORY_TOURS) {
  const { boss } = tour.etages.at(-1);
  test(`${boss} : garde son camp sans attaquer, et l’IA active son effet`, () => {
    const duel = faceAuBoss(tour, 5);
    const [gardien] = duel.sorcier.creatures;
    assert.match(cardById(boss).text, /^Défenseur\./);
    assert.ok(!cardById(boss).envol, 'un Défenseur volant ne retient pas une mêlée');
    assert.equal(rpgPeutAttaquer(gardien), false);
    duel.sorcier.creatures.push(entiteDe('chien-du-guet', 'sorcier', 1));
    duel.tour = 'joueur';
    const face = rpgCiblesIndividuellesClassique(duel, 'joueur', 'joueur-1');
    assert.deepEqual([face.directe, face.cibles], [false, [gardien.id]]);
    // L’IA garde le droit de préférer une attaque plus rentable : il suffit
    // qu’elle active son effet devant un colosse fragile ou un colosse solide.
    const activation = [5, 14].map((pvColosse) => {
      const essai = faceAuBoss(tour, pvColosse);
      return { essai, choix: choisirActivationIA(essai, 'sorcier') };
    }).find(({ choix }) => choix?.entiteId === gardien.id);
    assert.ok(activation, 'l’IA n’active jamais l’effet du boss');
    const { essai, choix: { entiteId, cibleId, ...options } } = activation;
    const etat = () => JSON.stringify([essai.joueur.pv, essai.sorcier.creatures.length, essai.joueur.creatures.map((e) => [e.id, e.pv])]);
    const avant = etat();
    assert.equal(rpgActiverCapacite(essai, 'sorcier', entiteId, cibleId, options).ok, true);
    assert.notEqual(etat(), avant);
  });
}

test('un Défenseur ordinaire ne peut toujours pas attaquer', () => {
  assert.equal(rpgPeutAttaquer(entiteDe('rempart-des-sables-eternels', 'sorcier', 0)), false);
});

test('un boss n’attaque jamais, même un joueur sans défense', () => {
  for (const tour of RPG_STORY_TOURS) {
    const duel = faceAuBoss(tour, 5);
    duel.joueur.pv = 1;
    assert.equal(rpgChoisirAttaqueIndividuelleClassiqueIA(duel, 'sorcier'), null, tour.id);
    duel.joueur.creatures = [];
    assert.equal(rpgChoisirAttaqueIndividuelleClassiqueIA(duel, 'sorcier'), null, tour.id);
    assert.deepEqual(rpgCiblesIndividuellesClassique(duel, 'sorcier', 'sorcier-0'), { cibles: [], directe: false }, tour.id);
  }
});

test('l’effet de zone d’un boss touche tout le camp adverse et épargne le sien', () => {
  const duel = faceAuBoss(RPG_STORY_TOURS.at(-1), 14);
  duel.sorcier.creatures.push(entiteDe('chien-du-guet', 'sorcier', 1));
  assert.equal(rpgActiverCapacite(duel, 'sorcier', 'sorcier-0').ok, true);
  assert.deepEqual(duel.joueur.creatures.map((e) => e.pv), [12, ...Array(2).fill(cardById('chien-du-guet').def - 2)].filter((pv) => pv > 0));
  assert.equal(duel.sorcier.creatures[1].pv, cardById('chien-du-guet').def + bossDeTour('tour-des-souverains').aura.def);
  assert.match(texteActivation(cardById('babel-la-tour-vivante')), /2 dégâts à chaque créature adverse/u);
});

test('aucun effet de boss ne rase la table', () => {
  for (const { id, arrivee, activation } of RPG_BOSS_CARTES) {
    for (const effet of [arrivee, activation.effet].filter((e) => e?.cible === 'toutes-creatures' && e.type === 'degats')) {
      assert.ok(effet.amount <= 2, id);
    }
  }
});

test('l’arrivée du Sablier blesse et gèle toutes les créatures adverses', () => {
  const duel = tourSorcier({ sorcierBoss: 'sablier-incarne' });
  Object.assign(duel.sorcier, { or: RPG_BOSS_COUT, etalNiveau: RPG_ETAL_NIVEAU_MAX });
  duel.joueur.creatures = [0, 1].map((i) => entiteDe('dragon-du-brasier', 'joueur', i, { pv: 9, pvMax: 9 }));
  assert.equal(rpgSorcierAnnonceSuivante(duel, () => 0.42)?.carteId, 'sablier-incarne');
  assert.equal(rpgSorcierResoudreAnnonce(duel).ok, true);
  assert.deepEqual(duel.joueur.creatures.map((e) => [e.pv, e.gelToursRestants > 0]), [[7, true], [7, true]]);
});

test('l’escorte d’un boss naît sous son aura', () => {
  const attendus = { 'sphinx-du-zenith': ['guepard', 3, 2], 'shogun-de-cendre': ['samourai-du-daimyo', 3, 1],
    'pharaon-sans-coeur': ['shabti', 1, 3], 'babel-la-tour-vivante': ['chien-de-sable', 3, 3], 'amiral-des-noyes': ['corsaire', 3, 1] };
  for (const [id, [jeton, atk, pv]] of Object.entries(attendus)) {
    const duel = tourSorcier({ sorcierBoss: id });
    Object.assign(duel.sorcier, { or: RPG_BOSS_COUT, etalNiveau: RPG_ETAL_NIVEAU_MAX });
    assert.equal(rpgSorcierAnnonceSuivante(duel, () => 0.42)?.carteId, id);
    assert.equal(rpgSorcierResoudreAnnonce(duel).ok, true);
    const escorte = duel.sorcier.creatures.filter((e) => e.carteId === jeton);
    // La Structure peut ajouter sa propre attaque : seule l'aura du boss est jugée.
    assert.deepEqual(escorte.map((e) => [e.atk - (e.auraSites?.atk ?? 0), e.pv]), [[atk, pv], [atk, pv]], id);
    const boss = duel.sorcier.creatures.find((e) => e.carteId === id);
    assert.equal((boss.auraKenshiBonus ?? 0) + (boss.auraAmaniBonus ?? 0), 0, `${id} ne se renforce pas`);
  }
});
