/** Une seconde par carte, aussi bien sur la table que pour l'arbitre PvP. */
export const RPG_FLASH_CARTE_DUREE = 1000;

/** Les étapes de sites, capacités et la cinématique du Défi du Jarl. La pose
 * d'un site n'en est pas une : sa carte vole vers sa case, rien ne la remontre
 * en grand. Son événement reste au journal. */
export function rpgFlashCarteAffichable(evenement) {
  return (evenement?.type === 'site' && !evenement.pose) || evenement?.type === 'activation' || evenement?.type === 'reponse' || evenement?.type === 'defi-jarl';
}

/** Le sonar correspond à la résolution finale, pas aux étapes précédentes. */
export function rpgFlashSonarSite(evenement) {
  return evenement?.type === 'site' && evenement.restants === 0;
}

/** Nouveaux événements depuis une vue précédente (journal borné et sérialisé). */
export function nouveauxFlashsCartes(duel, precedenteSequence) {
  const seq = Number(duel?.flashCarteSeq) || 0;
  return (duel?.flashCartes ?? []).filter((evenement) => evenement.id > precedenteSequence && evenement.id <= seq);
}
