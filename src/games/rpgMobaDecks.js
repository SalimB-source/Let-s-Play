import { cardById, cardColors } from './rpgCards.js';
import { RPG_CONQUETE_TOURS, deckHistoire } from './rpgStoryTours.js';
import { MOBA_DECKS, rpgMobaValiderDeck } from './rpgMobaLocal.js';

/** Adapt deck metadata only; never replace cards or bypass the MOBA audit. */
export function rpgMobaDeckMaison(deck) {
  return { ...deck, name: deck.name ?? deck.nom ?? 'Deck maison', elements: deck.elements ?? (deck.element ? [deck.element] : []) };
}

// Les decks secrets IA du Monde sauvage restent hors de la sélection MOBA,
// même si `deckHistoire` sait les résoudre pour les duels de Conquête.
const deckTourCompatibleMoba = (etage) => {
  const cardIds = deckHistoire(etage?.deck);
  return cardIds && !cardIds.some((id) => cardById(id)?.aiOnly) ? cardIds : null;
};

// Nombre de listes publiques d'étage avant le filtre d'audit MOBA.
export const MOBA_DECKS_TOURS_TOTAL = RPG_CONQUETE_TOURS.reduce((total, tour) => total
  + tour.etages.filter((etage) => deckTourCompatibleMoba(etage)).length, 0);

export const MOBA_DECKS_TOURS = Object.freeze(RPG_CONQUETE_TOURS.flatMap((tour) => tour.etages.flatMap((etage) => {
  const cardIds = deckTourCompatibleMoba(etage);
  if (!cardIds) return [];
  const theme = MOBA_DECKS.find((candidate) => candidate.cardIds === cardIds);
  const deck = {
    id: `tour-${etage.id}`, name: theme?.name ?? etage.nom,
    description: `${etage.nom} · ${tour.nom}`,
    cardIds, elements: [...new Set(cardIds.flatMap((id) => cardColors(cardById(id))))],
  };
  return rpgMobaValiderDeck(deck).ok ? [deck] : [];
})));

export function rpgMobaDeckTourAleatoire(rng = Math.random) {
  return MOBA_DECKS_TOURS[Math.min(MOBA_DECKS_TOURS.length - 1, Math.max(0, Math.floor(rng() * MOBA_DECKS_TOURS.length)))] ?? null;
}

/** Le duel libre affronte l'un des archétypes construits, sans modifier
 * les adversaires scénarisés de la campagne ni les decks personnels. */
export function rpgMobaDeckLibreAleatoire(rng = Math.random) {
  return MOBA_DECKS[Math.min(MOBA_DECKS.length - 1, Math.max(0, Math.floor(rng() * MOBA_DECKS.length)))] ?? null;
}
