/** Toutes les créatures occupent une seule case, quel que soit leur coût.
 * Signature conservée pour les appels de pose, d’IA et de rendu existants. */
export function largeurCarteDuel(_duel, _carteOuEntite) {
  return 1;
}

/** Ignorer les anciennes largeurs 2/3 des sauvegardes et snapshots PvP.
 * La case d’ancrage est conservée, sans déplacer ni modifier l’entité. */
export function largeurEntite(_entite) {
  return 1;
}

export function casesEmpreinte(index, largeur) {
  if (!Number.isInteger(index) || index < 0 || index >= 8
    || !Number.isInteger(largeur) || largeur < 1 || largeur > 4
    || (index % 4) + largeur > 4) return null;
  return Array.from({ length: largeur }, (_, decalage) => index + decalage);
}
