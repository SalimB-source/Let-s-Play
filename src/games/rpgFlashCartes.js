/** Une seconde par carte, aussi bien sur la table que pour l'arbitre PvP. */
export const RPG_FLASH_CARTE_DUREE = 1000;

/** Les étapes de sites, capacités et la cinématique du Défi du Jarl. */
export function rpgFlashCarteAffichable(evenement) {
  return evenement?.type === 'site' || evenement?.type === 'activation' || evenement?.type === 'reponse' || evenement?.type === 'defi-jarl';
}

/** Nouveaux événements depuis une vue précédente (journal borné et sérialisé). */
export function nouveauxFlashsCartes(duel, precedenteSequence) {
  const seq = Number(duel?.flashCarteSeq) || 0;
  return (duel?.flashCartes ?? []).filter((evenement) => evenement.id > precedenteSequence && evenement.id <= seq);
}
