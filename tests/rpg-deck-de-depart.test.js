// Les préconstruits remplacent la restauration automatique des anciens decks.
import test from 'node:test';
import assert from 'node:assert/strict';

import { cardById } from '../src/games/rpgCards.js';
import { composerCoffret, sauverOffreBienvenue } from '../src/games/rpgCoffretBienvenue.js';
import { COLLECTION_DEPART, fusionnerCollections } from '../src/games/rpgCollection.js';
import { exemplairesDuPortefeuille, portefeuilleVide, rangerCoffretDansPortefeuille } from '../src/games/rpgCredits.js';
import {
  couleursDominantes,
  deckDeDepartDepuisCollection,
  garantirDeckDeDepart,
  idDeckDeCoffret,
} from '../src/games/rpgDeckDeDepart.js';

const CASIER_VIDE = { decks: [], supprimes: [] };

/** Un `localStorage` en mémoire, le temps d'un test. */
function avecStockage(test) {
  const donnees = new Map();
  const precedent = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: {
      getItem: (cle) => donnees.get(cle) ?? null,
      setItem: (cle, valeur) => donnees.set(cle, String(valeur)),
      removeItem: (cle) => donnees.delete(cle),
    },
  });
  try {
    return test(donnees);
  } finally {
    if (precedent) Object.defineProperty(globalThis, 'localStorage', precedent);
    else delete globalThis.localStorage;
  }
}

/** Le coffret est choisi sur cet appareil (l'offre de bienvenue est écrite). */
function choisirCoffret(couleur = 'neige') {
  const coffret = composerCoffret(couleur);
  const autres = ['sable', 'braise', 'eau']
    .filter((autre) => autre !== couleur)
    .slice(0, 2)
    .map((autre) => composerCoffret(autre));
  sauverOffreBienvenue({ coffrets: [coffret, ...autres], choisi: coffret.id });
  return coffret;
}

/** La collection et le stock d'un coffret ouvert, comme le fait l'écran. */
function collectionDuCoffret(coffret) {
  const { portefeuille } = rangerCoffretDansPortefeuille(portefeuilleVide(), coffret);
  return {
    collection: fusionnerCollections(portefeuille.cartes),
    comptes: exemplairesDuPortefeuille(portefeuille),
  };
}

test('un ancien coffret ne recrée pas de deck personnel après le reset', () => {
  avecStockage(() => {
    const coffret = choisirCoffret('neige');
    const { collection } = collectionDuCoffret(coffret);
    assert.deepEqual(garantirDeckDeDepart({ casier: CASIER_VIDE, collection }), { casier: CASIER_VIDE, cree: null });
  });
});

test('une collection existante ne crée plus de sixième deck à côté des préconstruits', () => {
  assert.deepEqual(garantirDeckDeDepart({ casier: CASIER_VIDE, collection: fusionnerCollections(COLLECTION_DEPART) }), { casier: CASIER_VIDE, cree: null });
});

test('les couleurs dominantes d’une collection : les deux plus fournies, dans l’ordre du jeu', () => {
  const collection = fusionnerCollections(COLLECTION_DEPART);
  const couleurs = couleursDominantes(collection);
  assert.ok(couleurs.length >= 1 && couleurs.length <= 2);
  // Deux couleurs au plus, et jamais une couleur absente de la collection.
  for (const couleur of couleurs) {
    assert.ok(collection.some((id) => cardById(id) && (cardById(id).elements ?? [cardById(id).element]).includes(couleur)));
  }
  assert.deepEqual(couleursDominantes([]), [], 'collection vide : aucune couleur');
});

test('une collection trop mince ne fabrique pas un deck bancal', () => {
  const rares = ['sonneur-fele', 'tour-de-sable'];
  assert.equal(deckDeDepartDepuisCollection(rares), null, 'deux cartes ne font pas un deck');
  assert.equal(garantirDeckDeDepart({ casier: CASIER_VIDE, collection: [] }).cree, null);
  assert.equal(garantirDeckDeDepart({ casier: CASIER_VIDE, collection: rares }).cree, null);
});

test('une pierre tombale n’est jamais contredite', () => {
  avecStockage(() => {
    const coffret = choisirCoffret('eau');
    const { collection } = collectionDuCoffret(coffret);
    // Un ancien deck supprimé ne revient jamais.
    const casier = { decks: [], supprimes: [idDeckDeCoffret(coffret)] };
    const apres = garantirDeckDeDepart({ casier, collection });
    assert.equal(apres.cree, null, 'le deck supprimé ne revient pas — et rien ne le remplace');
    assert.deepEqual(apres.casier.decks, [], 'supprimer un deck ne doit pas en créer un autre');
  });
});

test('le rattrapage est idempotent : au deuxième démarrage, il n’y a plus rien à faire', () => {
  avecStockage(() => {
    const coffret = choisirCoffret('braise');
    const { collection } = collectionDuCoffret(coffret);
    const premier = garantirDeckDeDepart({ casier: CASIER_VIDE, collection });
    const second = garantirDeckDeDepart({ casier: premier.casier, collection });
    assert.equal(second.cree, null);
    assert.equal(second.casier, premier.casier, 'le casier est rendu tel quel, sans réécriture');
    assert.equal(second.casier.decks.length, 0);
  });
});

test('une collection non synchronisée ne réintroduit pas un ancien deck', () => {
  avecStockage(() => {
    choisirCoffret('sable');
    assert.equal(garantirDeckDeDepart({ casier: CASIER_VIDE, collection: [] }).cree, null);
  });
});

test('sans le moindre coffret connu, le dernier recours reste vide — l’atelier fera le reste', () => {
  avecStockage(() => {
    const { cree } = garantirDeckDeDepart({ casier: CASIER_VIDE, collection: [] });
    assert.equal(cree, null);
  });
});
