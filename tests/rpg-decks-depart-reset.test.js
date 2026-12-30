import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { RPG_DECKS_PRECONSTRUITS, RPG_DECKS_ARCHETYPES, cardById, cardColors, rpgValiderDeck } from '../src/games/rpgCards.js';
import { MOBA_DECKS, rpgMobaValiderDeck, rpgMobaCreerPartie } from '../src/games/rpgMobaLocal.js';
import { RPG_DECKS_VERSION } from '../src/games/rpgDecksVersion.js';
import { chargerCasierMaison, sauverCasierMaison, enregistrerDeckDansCasier, supprimerDeckDuCasier, fusionnerEtatsSablier, RPG_DECKS_MAISON_STORAGE_KEY } from '../src/games/rpgDeckBuilder.js';
import { normaliserDeckChoisi, deckParDefaut, deckSeJoue } from '../src/games/rpgDeckChoice.js';
import { garantirDeckDeDepart } from '../src/games/rpgDeckDeDepart.js';
import { coffretBienvenueNecessaire } from '../src/games/rpgCoffretBienvenue.js';

const ancien = { id: 'maison-ancien', nom: 'Ancien', cardIds: RPG_DECKS_ARCHETYPES[0].cardIds, majLe: '2099-01-01T00:00:00Z' };
const creation = (id = 'maison-neuf') => enregistrerDeckDansCasier({ decks: [], supprimes: [] }, { ...ancien, id });

for (const deck of RPG_DECKS_PRECONSTRUITS) test(`${deck.name} : gratuit, complet, audité, jouable en Conquête`, () => {
  assert.equal(deck.cardIds.length, 30);
  assert.ok(rpgValiderDeck(deck.cardIds).ok);
  assert.ok(deck.cardIds.every(id => cardById(id)));
  assert.ok(deck.cardIds.every(id => cardColors(cardById(id)).every(c => deck.elements.includes(c))));
  assert.equal(deckSeJoue(deck, [], {}), true, 'aucun achat ni collection nécessaire');
  assert.deepEqual(rpgMobaValiderDeck(deck), { ok: true });
  const partie = rpgMobaCreerPartie(deck, deck, { rng: () => .5 });
  assert.equal(partie.ok, true);
  assert.equal(partie.duel.joueur.main.length + partie.duel.joueur.deck.length, 30);
});

test('exactement cinq nouveaux choix communs aux modes, un élément principal chacun', () => {
  assert.equal(RPG_DECKS_PRECONSTRUITS.length, 5);
  assert.equal(MOBA_DECKS, RPG_DECKS_PRECONSTRUITS);
  assert.equal(new Set(MOBA_DECKS.map(d => d.id)).size, 5);
  assert.deepEqual(MOBA_DECKS.map(d => d.element), ['braise', 'eau', 'sable', 'neige', 'tenebres']);
  assert.equal(deckParDefaut([], [], {}), MOBA_DECKS[0]);
  assert.equal(normaliserDeckChoisi({ deckId: 'preconstruit-sahir' }), null);
  assert.equal(normaliserDeckChoisi({ deckId: ancien.id }), null);
  assert.equal(coffretBienvenueNecessaire(), false);
  const casier = { decks: [], supprimes: [] };
  assert.deepEqual(garantirDeckDeDepart({ casier, collection: ancien.cardIds }), { casier, cree: null });
});

test('un ancien appareil ne ressuscite rien, même avec des dates futures', () => {
  const neuf = creation();
  assert.equal(neuf.ok, true);
  assert.equal(neuf.deck.decksVersion, RPG_DECKS_VERSION);
  const fusion = fusionnerEtatsSablier({ local: neuf.casier, distant: { decks: [ancien], supprimes: [{ id: neuf.deck.id, majLe: '2099-01-01' }] } });
  assert.deepEqual(fusion.casier.decks.map(d => d.id), [neuf.deck.id]);
  assert.equal(fusion.etat.decksVersion, RPG_DECKS_VERSION);
  const retour = fusionnerEtatsSablier({ local: { decks: [ancien], supprimes: [] }, distant: fusion.etat });
  assert.deepEqual(retour.casier.decks, fusion.casier.decks);
  assert.equal(retour.modifie, true);
});

test('les nouvelles créations se synchronisent et restent supprimables après le reset', () => {
  const neuf = creation();
  const premier = fusionnerEtatsSablier({ local: neuf.casier });
  const autreAppareil = fusionnerEtatsSablier({ distant: premier.etat });
  assert.deepEqual(autreAppareil.casier.decks, neuf.casier.decks);
  const suppression = supprimerDeckDuCasier(autreAppareil.casier, neuf.deck.id);
  const etat = fusionnerEtatsSablier({ local: suppression }).etat;
  assert.deepEqual(fusionnerEtatsSablier({ local: neuf.casier, distant: etat }).casier.decks, []);
});

test('la migration des decks ne modifie aucun autre champ fusionné de progression', () => {
  const progression = { collection: ['kraken', 'tarek'], acquis: { version: 1, gel: true, cartes: ['kraken'] }, bourse: { credits: 123, cartes: ['kraken'] }, histoire: { etagesVaincus: ['listes-1'] }, profil: { xp: 120 }, quetes: {} };
  const sansDecks = fusionnerEtatsSablier({ local: { ...progression, decks: [], supprimes: [] } }).etat;
  const migre = fusionnerEtatsSablier({ local: { ...progression, decks: [ancien], supprimes: [] }, distant: { decks: [ancien] } }).etat;
  for (const champ of ['collection', 'acquis', 'bourse', 'histoire', 'profil', 'quetes']) assert.deepEqual(migre[champ], sansDecks[champ], champ);
  assert.deepEqual(migre.decks, []);
});

test('stockage local : suppression physique des anciens decks, puis persistance des nouveaux, sans toucher aux autres clés', () => {
  const precedent = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  const donnees = new Map([[RPG_DECKS_MAISON_STORAGE_KEY, JSON.stringify({ decks: [ancien], supprimes: [{ id: ancien.id, majLe: ancien.majLe }] })], ['autre-progression', 'intacte']]);
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: { getItem: k => donnees.get(k) ?? null, setItem: (k, v) => donnees.set(k, v), removeItem: k => donnees.delete(k) } });
  try {
    assert.deepEqual(chargerCasierMaison(), { decks: [], supprimes: [] });
    assert.deepEqual(JSON.parse(donnees.get(RPG_DECKS_MAISON_STORAGE_KEY)).decks, []);
    const neuf = creation();
    assert.equal(sauverCasierMaison(neuf.casier), true);
    assert.deepEqual(chargerCasierMaison().decks, neuf.casier.decks);
    assert.deepEqual(chargerCasierMaison().decks, neuf.casier.decks, 'idempotent');
    assert.equal(donnees.get('autre-progression'), 'intacte');
  } finally {
    if (precedent) Object.defineProperty(globalThis, 'localStorage', precedent);
    else delete globalThis.localStorage;
  }
});

test('le schéma neuf inclut exactement la même protection que la migration relançable', () => {
  const migration = readFileSync(new URL('../supabase/rpg-decks-depart-reset.sql', import.meta.url), 'utf8');
  const schema = readFileSync(new URL('../supabase/schema.sql', import.meta.url), 'utf8');
  assert.ok(schema.includes(migration.replace('begin;\n', '').replace('\ncommit;', '').trim()));
  assert.match(migration, /where state->'decksVersion' is distinct from '1'::jsonb/);
});
