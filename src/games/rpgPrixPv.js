/** Un prix payé n'est jamais une blessure. Ce compteur indépendant de la vie
 * survit aux soins immédiats et aux vues clonées/inversées du PvP. */
export function rpgNoterPrixPv(duel, cote, montant) {
  if (!duel?.[cote] || !(montant > 0)) return;
  duel[cote].prixPvPayes = (duel[cote].prixPvPayes ?? 0) + montant;
}

/** Distinguer le paiement d'un coup reçu, y compris si les deux se produisent
 * entre deux rendus. Les anciens états sans compteur restent compatibles. */
export function rpgCampTouche(avant, apres) {
  if (!avant || !apres) return false;
  const prix = Math.max(0, (apres.prixPvPayes ?? 0) - (avant.prixPvPayes ?? 0));
  return (apres.degatsRecus ?? 0) > (avant.degatsRecus ?? 0)
    || (apres.pv ?? 0) + prix < (avant.pv ?? 0)
    || (apres.bouclier ?? 0) < (avant.bouclier ?? 0);
}
