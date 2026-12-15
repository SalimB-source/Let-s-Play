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

/** Infiltration empêche les ripostes ordinaires et de Contre-attaque, sauf
 * face à Clairvoyance. L'Attaque ciblée empêche uniquement la réponse ordinaire;
 * les capacités explicites de Contre-attaque gardent leur déclenchement dédié.
 * Un ancien champ `frappeSansRiposte` ne confère pas de protection permanente. */
export function frappeSansReponse(attaquant, defenseur) {
  return Boolean(attaquant?.infiltration && !possedeClairvoyance(defenseur));
}
