import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import jpeg from 'jpeg-js';

import { RPG_DUEL_CARDS, cardById, duelCardById, rpgValiderDeck } from '../src/games/rpgCards.js';
import { RPG_BOSS_CARTES, RPG_BOSS_COUT, bossDeTour, estBossTour } from '../src/games/rpgBossTours.js';
import { ameliorationPermiseAvantBoss, depensePermiseAvantBoss, toursAvantBoss } from '../src/games/rpgBossIA.js';
import { ajouterCarteEnMainOuReserve } from '../src/games/rpgAscension.js';
import { RPG_STORY_TOURS, deckHistoire } from '../src/games/rpgStoryTours.js';
import { rpgFairePlaceAuBossIA, rpgNouveauDuel, rpgSorcierAnnonceSuivante } from '../src/games/rpgDuel.js';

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

test('chaque tour a son boss à 8, au dernier étage seulement', () => {
  assert.equal(RPG_BOSS_CARTES.length, RPG_STORY_TOURS.length);
  for (const tour of RPG_STORY_TOURS) {
    const boss = bossDeTour(tour.id);
    assert.ok(boss, tour.id);
    assert.equal(boss.cost, RPG_BOSS_COUT);
    assert.ok(boss.atk + boss.def >= 19, boss.id);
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

test('dès qu’il a 8 or, le gardien annonce son boss', () => {
  const duel = tourSorcier();
  duel.sorcier.or = RPG_BOSS_COUT;
  assert.equal(rpgSorcierAnnonceSuivante(duel, () => 0.42)?.carteId, 'titan-des-heures');
});

test('le gardien refuse une dépense qui retarde le boss, sauf en danger de mort', () => {
  const duel = tourSorcier();
  duel.sorcier.or = 7;
  assert.equal(toursAvantBoss(duel, 'sorcier'), 1);
  assert.equal(depensePermiseAvantBoss(duel, 'sorcier', 5), false);
  assert.equal(ameliorationPermiseAvantBoss(duel, 'sorcier', 5), false);
  duel.joueur.creatures.push({ id: 'menace', carteId: 'tarek', atk: 30, pv: 5, pvMax: 5 });
  assert.equal(depensePermiseAvantBoss(duel, 'sorcier', 5), true);
  duel.sorcier.or = RPG_BOSS_COUT;
  assert.equal(depensePermiseAvantBoss(duel, 'sorcier', 2), false);
});

test('quand sa ligne est pleine, le gardien sacrifie la créature la plus faible', () => {
  const duel = tourSorcier();
  duel.sorcier.or = RPG_BOSS_COUT;
  duel.sorcier.creatures = Array.from({ length: 8 }, (_, i) => ({
    id: `s${i}`, carteId: 'tarek', name: 'Tarek', atk: 2 + i, pv: 3, pvMax: 3, emplacement: i, ready: true,
  }));
  const avant = duel.sorcier.creatures.length;
  assert.equal(rpgFairePlaceAuBossIA(duel, 'sorcier').ok, true);
  assert.equal(duel.sorcier.creatures.length, avant - 1);
  assert.equal(rpgFairePlaceAuBossIA(duel, 'sorcier').ok, false);
});

test('chaque boss a son illustration 4:5', () => {
  for (const boss of RPG_BOSS_CARTES) {
    const fichier = fileURLToPath(new URL(`../public/cards/${boss.art}.jpg`, import.meta.url));
    assert.ok(existsSync(fichier), `illustration manquante : ${boss.id}`);
    const { width, height } = jpeg.decode(readFileSync(fichier), { maxMemoryUsageInMB: 512 });
    assert.deepEqual([width, height], [768, 960], boss.id);
  }
});
