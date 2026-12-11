import { rpgCarteEvolution } from './rpgEvolution.js';
import { armeById, duelCardById } from './rpgCards.js';

/** Relit les fiches pour que les Tours et armes des sauvegardes existantes
 * bénéficient des règles actuelles sans réécrire les parties en cours. */
export function possedeClairvoyance(entite) {
  return Boolean(entite?.clairvoyance || rpgCarteEvolution(duelCardById(entite?.carteId), entite)?.clairvoyance
    || armeById(entite?.arme?.carteId)?.donne?.clairvoyance);
}

/** Ciblage de combat uniquement : les sorts ciblants ont en plus leur propre
 * interdit contre Infiltration, sans exception de Clairvoyance. */
export function peutViserEnCombat(attaquant, cible) {
  return Boolean(attaquant && cible && (!cible.infiltration || attaquant.infiltration || possedeClairvoyance(attaquant)));
}

/** La frappe sans riposte appartient uniquement à Infiltration. L'attaque
 * annoncée conserve son instantané, mais un ancien champ de sauvegarde
 * `frappeSansRiposte` ne doit pas accorder une protection permanente. */
export function frappeSansReponse(attaquant, defenseur) {
  return Boolean(attaquant?.infiltration && !possedeClairvoyance(defenseur));
}
