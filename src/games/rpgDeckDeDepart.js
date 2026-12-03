/** Outils historiques de composition. Les cinq préconstruits gratuits remplacent
 * le rattrapage automatique : aucun ancien coffret ne doit recréer un deck. */

import { CATALOGUE_DU_COMPOSEUR, cardById, cardColors, rpgValiderDeck } from './rpgCards.js';
import { genererDeckAssiste } from './rpgDeckAuto.js';

/** L'identifiant du deck composé pour un joueur qui n'a que sa collection. */
export const RPG_DECK_DEPART_ID = 'maison-de-depart';

/** L'identifiant du deck d'un coffret. */
export function idDeckDeCoffret(coffret) {
  return coffret ? `maison-${coffret.id}` : null;
}

/** Une carte est-elle dans la collection ? (liste d'identifiants) */
function dansLaCollection(collection, id) {
  return !Array.isArray(collection) || collection.includes(id);
}

/**
 * Les couleurs dominantes d'une collection : celles qui portent le plus de
 * cartes distinctes, dans l'ordre de `RPG_ELEMENTS` à égalité. Deux au plus —
 * c'est ce qu'un deck peut tenir sans se disperser, et ce que l'assistant
 * accepte.
 */
export function couleursDominantes(collection, { max = 2 } = {}) {
  const compte = new Map();
  for (const id of Array.isArray(collection) ? collection : []) {
    const carte = cardById(id);
    if (!carte) continue;
    for (const couleur of cardColors(carte)) compte.set(couleur, (compte.get(couleur) ?? 0) + 1);
  }
  return [...compte.entries()]
    .sort((a, b) => b[1] - a[1] || String(a[0]).localeCompare(String(b[0])))
    .slice(0, max)
    .map(([couleur]) => couleur);
}

/**
 * Compose un premier deck dans les couleurs dominantes de la collection.
 * Rend un deck de la maison valide (`rpgValiderDeck`), ou `null` si la
 * collection ne tient pas les trente cartes — un deck incomplet vaudrait moins
 * que pas de deck : l'atelier est là pour ça.
 */
export function deckDeDepartDepuisCollection(collection, { nom = 'Mon premier deck' } = {}) {
  const ids = Array.isArray(collection) ? collection.filter((id) => cardById(id)) : [];
  if (ids.length === 0) return null;
  const couleurs = couleursDominantes(ids);
  if (couleurs.length === 0) return null;
  const { cardIds, embleme } = genererDeckAssiste({
    couleurs,
    creatures: [],
    sorts: [],
    collection: ids.filter((id) => dansLaCollection(ids, id)),
    catalogue: CATALOGUE_DU_COMPOSEUR,
  });
  if (!rpgValiderDeck(cardIds).ok) return null;
  return {
    id: RPG_DECK_DEPART_ID,
    nom,
    cardIds,
    boxArt: embleme ?? cardIds[0],
    element: couleurs[0],
    elements: couleurs,
    maison: true,
  };
}

/** Compatibilité des hooks : ne crée plus de sixième deck personnel. */
export function garantirDeckDeDepart({ casier = { decks: [], supprimes: [] } } = {}) {
  return { casier, cree: null };
}
