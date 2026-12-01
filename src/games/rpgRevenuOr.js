import { rpgNumeroTour } from './rpgInvocation.js';

/** Revenu de base au prochain tour personnel, sans compter les sites ou effets.
 * En PvP la vue du second siège inverse les noms de camp mais pas le numéro. */
export function rpgProchainRevenuOr(duel, cote = 'joueur') {
  const compteur = duel[cote].toursRevenuOr;
  if (compteur != null) return (compteur + 1) % 2 ? 1 : 2;
  const numeroAvantProchainTour = rpgNumeroTour(duel) + (duel.tour === cote ? 1 : 0);
  const coteInitial = duel.siege === 'sorcier' ? (cote === 'joueur' ? 'sorcier' : 'joueur') : cote;
  const toursPasses = coteInitial === 'joueur' ? Math.ceil(numeroAvantProchainTour / 2) : Math.floor(numeroAvantProchainTour / 2);
  return (toursPasses + 1) % 2 ? 1 : 2;
}
