import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  RPG_DUEL_SAUVE_STORAGE_KEY, chargerDuelSauve, duelSauvegardable, effacerDuelSauve, preparerRepriseDuel, sauverDuel,
} from '../src/games/rpgDuelSauve.js';
import { RPG_DECKS_ARCHETYPES, convertirDeckSansTerrain } from '../src/games/rpgCards.js';
import { rpgFinDeTour, rpgJouerCreature, rpgNouveauDuel } from '../src/games/rpgDuel.js';
import { RPG_STORY_TOURS } from '../src/games/rpgStoryTours.js';
import { tourDeLaSemaine } from '../src/games/rpgTourSemaine.js';

function casier() {
  const valeurs = new Map();
  return { getItem: (c) => valeurs.get(c) ?? null, setItem: (c, v) => valeurs.set(c, String(v)), removeItem: (c) => valeurs.delete(c) };
}
const [deckA, deckB] = RPG_DECKS_ARCHETYPES.map((deck) => convertirDeckSansTerrain(deck.cardIds));
const nouveau = () => rpgNouveauDuel({
  joueurDeck: deckA, sorcierDeck: deckB, modeMana: 'essai', lignes: true, etal: true, structuresEvolutives: true, rng: () => 0.4,
});

test('un duel au repos se garde et se reprend à l’identique', () => {
  const store = casier();
  const duel = nouveau();
  const etageId = RPG_STORY_TOURS[0].etages[0].id;
  assert.equal(sauverDuel({ duel, etageId, deckId: 'mon-deck', plateauId: 'a', plateauAdverseId: 'b' }, store), true);
  const sauve = chargerDuelSauve(store);
  assert.deepEqual(sauve.duel, JSON.parse(JSON.stringify(duel)));
  assert.equal(sauve.etageId, etageId);
  assert.equal(sauve.deckId, 'mon-deck');
  effacerDuelSauve(store);
  assert.equal(chargerDuelSauve(store), null);
});

test('après la reprise, une nouvelle créature ne prend pas l’identifiant d’une ancienne', () => {
  const store = casier();
  const duel = nouveau();
  // Une page rouverte repart d'un compteur à zéro : la copie doit le relever.
  duel.joueur.structure.id = 'entite-900';
  duel.prochainUid = 900;
  sauverDuel({ duel }, store);
  nouveau();
  const repris = preparerRepriseDuel(chargerDuelSauve(store));
  repris.joueur.or = 99;
  repris.joueur.main = ['chien-du-guet'];
  const res = rpgJouerCreature(repris, 'joueur', 'chien-du-guet');
  assert.equal(res.ok, true, JSON.stringify(res));
  const numero = Number(repris.joueur.creatures[0].id.replace('entite-', ''));
  assert.ok(numero > 900, repris.joueur.creatures[0].id);
});

test('un état intermédiaire n’écrase jamais la dernière copie', () => {
  const store = casier();
  const duel = nouveau();
  sauverDuel({ duel }, store);
  const avant = store.getItem(RPG_DUEL_SAUVE_STORAGE_KEY);
  for (const etat of [
    { tour: 'sorcier' }, { phase: 'blocage' }, { annonce: { carteId: 'x' } }, { combatDeclare: { cote: 'joueur' } },
    { siteEnAttente: { cote: 'joueur' } }, { destructionsEnAttente: [{}] }, { fin: { gagnant: 'joueur' } }, { pvp: true },
  ]) {
    assert.equal(duelSauvegardable({ ...duel, ...etat }), false, JSON.stringify(etat));
    assert.equal(sauverDuel({ duel: { ...duel, ...etat } }, store), false);
  }
  assert.equal(store.getItem(RPG_DUEL_SAUVE_STORAGE_KEY), avant);
  assert.equal(duelSauvegardable({ ...duel, destructionsEnAttente: [] }), true, 'une file vide n’attend rien');
  rpgFinDeTour(duel, 'joueur');
  assert.equal(sauverDuel({ duel }, store), false, 'le tour adverse n’est pas gardé');
});

test('une copie abîmée, trop vieille ou d’un autre catalogue n’est pas proposée', () => {
  const store = casier();
  const duel = nouveau();
  const ecrire = (change) => {
    sauverDuel({ duel }, store);
    const copie = JSON.parse(store.getItem(RPG_DUEL_SAUVE_STORAGE_KEY));
    change(copie);
    store.setItem(RPG_DUEL_SAUVE_STORAGE_KEY, JSON.stringify(copie));
    return chargerDuelSauve(store);
  };
  assert.ok(ecrire(() => {}));
  assert.equal(ecrire((c) => { c.version = 0; }), null);
  assert.equal(ecrire((c) => { c.le -= 15 * 24 * 3600 * 1000; }), null);
  assert.equal(ecrire((c) => { c.etageId = 'etage-disparu'; }), null);
  assert.equal(ecrire((c) => { c.duel.joueur.deck[0] = 'carte-disparue'; }), null);
  assert.equal(ecrire((c) => { delete c.duel.sorcier; }), null);
  store.setItem(RPG_DUEL_SAUVE_STORAGE_KEY, '{');
  assert.equal(chargerDuelSauve(store), null);
});

test('un duel de la Tour de la semaine se reprend avec sa règle spéciale', () => {
  const store = casier();
  const tour = tourDeLaSemaine('2026-12-21');
  const duel = { ...nouveau(), regle: tour.regle.id };
  sauverDuel({ duel, etageId: tour.etages[0].id }, store);
  const sauve = chargerDuelSauve(store);
  assert.equal(sauve.etageId, tour.etages[0].id);
  assert.equal(sauve.duel.regle, tour.regle.id);
});
