import { cardArtId } from './rpgCards.js';
import { ARTS_LARGES_LIVRES } from './rpg-card-art-large.js';

/** Les faces écrites utilisent des dérivés 4:3 générés depuis les originaux.
 * Les originaux 768×960 restent intacts et servent toujours aux cartes de
 * table, aux hologrammes et aux animations. */
export function artLargeEcrite(carte) {
  if (!carte) return null;
  const id = cardArtId(carte);
  const ids = new Set(Object.values(ARTS_LARGES_LIVRES).flat());
  if (!id || !ids.has(id)) return null;
  const base = import.meta.env?.BASE_URL ?? '/';
  return `${base}cards/faces-4-3/${id}.jpg?v=faces-4-3-v2`;
}

export function cardArtEcrite(carte, portrait) {
  return artLargeEcrite(carte) ?? portrait;
}
