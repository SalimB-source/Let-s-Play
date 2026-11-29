/** Nouveaux événements depuis une vue précédente (journal borné et sérialisé). */
export function nouveauxFlashsCartes(duel, precedenteSequence) {
  const seq = Number(duel?.flashCarteSeq) || 0;
  return (duel?.flashCartes ?? []).filter((evenement) => evenement.id > precedenteSequence && evenement.id <= seq);
}
