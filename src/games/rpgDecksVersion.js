/** Reset global des decks ; ne concerne jamais les cartes ni la progression.
 * Chaque nouveau deck porte la version : même un ancien client qui actualise
 * ses dates ne peut faire passer un ancien deck pour une création récente. */
export const RPG_DECKS_VERSION = 1;

export function deckVersionActuelle(deck) {
  return deck?.decksVersion === RPG_DECKS_VERSION;
}

export function decksApresReset(value) {
  const decks = Array.isArray(value) ? value : value?.decks;
  return Array.isArray(decks) ? decks.filter(deckVersionActuelle) : [];
}
