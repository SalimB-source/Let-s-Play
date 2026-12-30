import test from 'node:test';
import assert from 'node:assert/strict';
import { RPG_DECK_TAILLE } from '../src/games/rpgDeckFormat.js';
import { RPG_DECK_TAILLE as TAILLE_ATELIER, normaliserDeckMaison, peutAjouterCarte, reparerCasierHorsStock, fusionnerEtatsSablier, rpgValiderDeckMaison } from '../src/games/rpgDeckBuilder.js';
import { RPG_MANA_ESSAI_TAILLE, validerDeckManaEssai } from '../src/games/rpgManaEssai.js';
import { RPG_ASSISTANT_TAILLE, RPG_STYLES_JEU, genererDeckAssiste } from '../src/games/rpgDeckAuto.js';
import { RPG_DECKS_PRECONSTRUITS, RPG_DECKS_ARCHETYPES, rpgValiderDeck, CATALOGUE_DU_COMPOSEUR, cardById, carteEstArme, convertirDeckSansTerrain } from '../src/games/rpgCards.js';
import { RPG_DECKS_THEMATIQUES } from '../src/games/rpgDecksThematiques.js';
import { RPG_STORY_DECKS } from '../src/games/rpgStoryTours.js';
import { RPG_RECETTES_DECKS } from '../src/games/rpgDeckRecipes.js';
import { composerDeck } from '../src/games/rpgDeckComposer.js';
import { RPG_TOUR_OUBLIEE_DECKS } from '../src/games/rpgTourOubliee.js';
import { rpgMobaCreerPartie, rpgMobaValiderDeck } from '../src/games/rpgMobaLocal.js';
import { deckEstSelectionnable } from '../src/games/rpgDeckChoice.js';
import { RPG_DECKS_VERSION } from '../src/games/rpgDecksVersion.js';
import { composerCoffret, coffretEnDeckMaison, normaliserOffreBienvenue } from '../src/games/rpgCoffretBienvenue.js';

const base = RPG_DECKS_PRECONSTRUITS[0];

test('une seule taille de 30 cartes pour le format, l’atelier, le mana et l’assistant', () => {
  assert.deepEqual([RPG_DECK_TAILLE, TAILLE_ATELIER, RPG_MANA_ESSAI_TAILLE, RPG_ASSISTANT_TAILLE], [30, 30, 30, 30]);
  assert.equal(RPG_DECKS_VERSION, 1, 'aucun reset des decks');
});

for (const taille of [0, 20, 29, 30, 31]) test(`validation et lancement : ${taille} cartes`, () => {
  const cardIds = Array.from({ length: taille }, (_, i) => base.cardIds[i % base.cardIds.length]);
  const deck = { ...base, cardIds };
  const avant = structuredClone(cardIds);
  for (const validation of [rpgValiderDeck(cardIds), validerDeckManaEssai(deck), rpgMobaValiderDeck(deck), rpgValiderDeckMaison(cardIds)]) {
    assert.equal(validation.ok, taille === 30);
    if (taille !== 30) assert.match(validation.raison ?? validation.raisons[0], /30 cartes/);
  }
  assert.equal(deckEstSelectionnable(deck), taille === 30);
  for (const [joueur, sorcier] of [[deck, base], [base, deck]]) {
    const partie = rpgMobaCreerPartie(joueur, sorcier, { rng: () => .5 });
    assert.equal(partie.ok, taille === 30);
    if (partie.ok) for (const cote of ['joueur', 'sorcier']) {
      assert.equal(partie.duel[cote].main.length, 3, 'la main de départ ne change pas');
      assert.equal(partie.duel[cote].deck.length, 27);
    }
  }
  assert.deepEqual(cardIds, avant);
});

for (const deck of [...RPG_DECKS_PRECONSTRUITS, ...RPG_DECKS_THEMATIQUES]) test(`${deck.id} : préconstruit de 30 cartes cohérent`, () => {
  assert.equal(deck.cardIds.length, 30);
  assert.ok(rpgValiderDeck(deck.cardIds).ok);
  assert.ok(rpgMobaValiderDeck(deck).ok);
  const cards = deck.cardIds.map(cardById);
  const armes = cards.filter(carteEstArme);
  assert.equal(armes.length, 2); assert.equal(new Set(armes.map(c => c.id)).size, 2);
  assert.equal(cards.filter(c => c.structure).length, 0);
  assert.ok(cards.filter(c => ['hero', 'creature'].includes(c.kind)).length >= 12);
  assert.ok(cards.filter(c => ['hero', 'creature'].includes(c.kind) && c.cost <= 3).length >= 6);
});

for (const [id, ids] of Object.entries(RPG_STORY_DECKS)) test(`campagne ${id} : 30 cartes, tous les renforts conservés au démarrage`, () => {
  assert.equal(ids.length, 30); assert.ok(rpgValiderDeck(ids).ok);
  assert.deepEqual(convertirDeckSansTerrain(ids), ids);
});

for (const [id, recette] of Object.entries(RPG_RECETTES_DECKS)) test(`recette historique ${id} : 30 cartes`, () => {
  assert.equal(recette.creatures + recette.magies + recette.armes, 30);
  const ids = composerDeck(recette, CATALOGUE_DU_COMPOSEUR);
  assert.equal(ids.length, 30); assert.ok(rpgValiderDeck(ids).ok);
});

test('les listes Oubliée et les archétypes suivent le format de 30 cartes', () => {
  for (const ids of Object.values(RPG_TOUR_OUBLIEE_DECKS)) assert.equal(ids.length, 30);
  for (const d of RPG_DECKS_ARCHETYPES) assert.equal(d.cardIds.length, 30);
});

for (const style of RPG_STYLES_JEU) test(`assistant ${style.id} : courbe et génération de 30 cartes`, () => {
  assert.equal(style.courbe.reduce((a, b) => a + b), 30);
  assert.equal(style.creatures + style.sorts, 30);
  const collection = CATALOGUE_DU_COMPOSEUR.cartes.map(c => c.id);
  const { cardIds } = genererDeckAssiste({ couleurs: ['sable', 'braise'], style: style.id, collection, catalogue: CATALOGUE_DU_COMPOSEUR });
  assert.equal(cardIds.length, 30); assert.ok(rpgValiderDeck(cardIds).ok);
});

test('atelier : bloquer la 31e carte sans bloquer la 30e', () => {
  const libre = base.cardIds.find(id => base.cardIds.filter(c => c === id).length === 1);
  const dixNeuf = [...base.cardIds]; dixNeuf.splice(dixNeuf.indexOf(libre), 1);
  assert.equal(peutAjouterCarte(libre, dixNeuf).ok, true);
  assert.deepEqual(peutAjouterCarte(libre, base.cardIds), { ok: false, raison: 'Deck plein : 30 cartes au maximum.' });
});

test('un ancien deck personnel de 20 cartes reste intact et n’est pas complété automatiquement', () => {
  const ancien = { id: 'maison-ancien-20', nom: 'Ma liste personnelle', cardIds: base.cardIds.slice(0, 20),
    decksVersion: 1, creeLe: '2026-01-01T00:00:00.000Z', majLe: '2026-01-02T00:00:00.000Z' };
  const avant = structuredClone(ancien);
  const normalise = normaliserDeckMaison(ancien);
  assert.deepEqual(normalise.cardIds, ancien.cardIds);
  assert.equal(deckEstSelectionnable(normalise), false, 'un ancien deck de 20 cartes doit être complété manuellement');
  const casier = { decksVersion: 1, decks: [normalise], supprimes: [] };
  const repare = reparerCasierHorsStock(casier, [...new Set(ancien.cardIds)]);
  assert.equal(repare.modifie, false, 'aucun ajout silencieux à un deck personnel incomplet');
  assert.deepEqual(repare.casier.decks[0].cardIds, ancien.cardIds);
  const fusion = fusionnerEtatsSablier({ local: { decks: [], supprimes: [] }, distant: casier });
  assert.deepEqual(fusion.casier.decks[0].cardIds, ancien.cardIds);
  assert.deepEqual(ancien, avant);

  const tropGrand = normaliserDeckMaison({ ...ancien, id: 'maison-ancien-40', cardIds: [...base.cardIds, ...base.cardIds.slice(0, 10)] });
  assert.equal(tropGrand.cardIds.length, 40, 'un deck plus grand que le format n’est jamais tronqué');
  assert.equal(reparerCasierHorsStock({ decks: [tropGrand], supprimes: [] }, [...new Set(tropGrand.cardIds)]).modifie, false);
});

test('coffret : 30 cartes possédées et les 30 du deck extrait restent intactes', () => {
  const coffret = composerCoffret('neige', { rng: () => .5 }), avant = structuredClone(coffret);
  const offre = normaliserOffreBienvenue({ coffrets: [coffret], choisi: coffret.id });
  assert.equal(offre.choisi, coffret.id); assert.equal(offre.coffrets[0].cardIds.length, 30);
  const deck = coffretEnDeckMaison(coffret);
  assert.equal(deck.cardIds.length, 30); assert.ok(rpgValiderDeck(deck.cardIds).ok);
  assert.ok(deck.cardIds.includes(coffret.mythiqueId));
  assert.deepEqual(deck.cardIds, coffret.cardIds, 'le deck conserve tout le contenu possédé du coffret');
  assert.deepEqual(coffret, avant);
});
