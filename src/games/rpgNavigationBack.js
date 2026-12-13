/** Les anciens écrans narratifs convergent désormais vers la chronique de Conquête. */
const ECRANS_RECIT_AUTONOME = new Set(['histoire', 'recit', 'journal', 'bab-el']);

export function normaliserEcranJeu(ecran) {
  return ECRANS_RECIT_AUTONOME.has(ecran) ? 'tours' : ecran;
}

/** History of screens *inside* the Sablier. Never let Android's Back leave
 * the game route or return to a stale screen after reaching the main menu. */
export function avancerEcranJeu(historique, depart, arrivee) {
  const departNormalise = normaliserEcranJeu(depart);
  const arriveeNormalisee = normaliserEcranJeu(arrivee);
  if (arriveeNormalisee === departNormalise) return historique;
  if (arriveeNormalisee === 'jouer') return [];
  return [...historique.map(normaliserEcranJeu), departNormalise].slice(-32);
}

export function reculerEcranJeu(historique, ecran) {
  const ecranNormalise = normaliserEcranJeu(ecran);
  if (ecranNormalise === 'jouer') return { ecran: ecranNormalise, historique };
  const reste = historique.map(normaliserEcranJeu);
  const precedent = reste.pop() ?? 'jouer';
  return { ecran: normaliserEcranJeu(precedent), historique: precedent === 'jouer' ? [] : reste };
}
