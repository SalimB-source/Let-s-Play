import { armeById, duelCardById } from './rpgCards.js';

/** Relit les fiches pour que les Tours et armes des sauvegardes existantes
 * bénéficient des règles actuelles sans réécrire les parties en cours. */
export function possedeClairvoyance(entite) {
  return Boolean(entite?.clairvoyance || duelCardById(entite?.carteId)?.clairvoyance
    || armeById(entite?.arme?.carteId)?.donne?.clairvoyance);
}

/** L'Infiltration masque uniquement les attaques de créatures : les sorts et
 * les autres effets gardent leurs règles de ciblage habituelles. */
export function peutViserEnCombat(attaquant, cible) {
  return Boolean(attaquant && cible && (!cible.infiltration || attaquant.infiltration || possedeClairvoyance(attaquant)));
}

/** Une frappe de l'ombre imprimée reste indépendante, sauf si son porteur a
 * Infiltration : dans ce cas Clairvoyance permet bien à la cible de répondre. */
export function frappeSansReponse(attaquant, defenseur) {
  if (!attaquant) return false;
  return attaquant.infiltration ? !possedeClairvoyance(defenseur) : Boolean(attaquant.frappeSansRiposte);
}
