import { cardArtId } from './rpgCards.js';
import { ARTS_LARGES_LIVRES } from './rpg-card-art-large.js';

const INVENTAIRE = new Set(Object.values(ARTS_LARGES_LIVRES).flat());

/** Les faces écrites utilisent des dérivés 4:3 générés depuis les originaux.
 * Les originaux 768×960 restent intacts et servent toujours aux cartes de
 * table, aux hologrammes et aux animations. Toutes les créatures et héros
 * disposent d'un dérivé 4:3 ; les autres kinds passent par l'inventaire. */
export function artLargeEcrite(carte) {
  if (!carte) return null;
  const id = cardArtId(carte);
  if (!id) return null;
  const estCreature = carte.kind === 'creature' || carte.kind === 'hero';
  if (!estCreature && !INVENTAIRE.has(id)) return null;
  const base = import.meta.env?.BASE_URL ?? '/';
  return `${base}cards/faces-4-3/${id}.jpg?v=faces-4-3-v2`;
}

export function cardArtEcrite(carte, portrait) {
  return artLargeEcrite(carte) ?? portrait;
}
