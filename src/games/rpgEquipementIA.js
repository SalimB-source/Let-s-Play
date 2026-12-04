/** Une présence éphémère emporte son équipement au cimetière en fin de tour.
 * L'IA garde donc les équipements permanents pour un porteur durable, même
 * si le Djinn a de grosses statistiques ou Ténacité (il revient sans arme).
 * Exception : une arme dont le bénéfice est précisément la mort du porteur
 * conserve ses combinaisons de sacrifice. Ceci est une politique de l'IA,
 * pas une restriction des cibles légales pour le joueur.
 */
export function porteurEquipementPertinentIA(entite, equipement) {
  return Boolean(entite) && (!entite.detruireFinDuTour || Boolean(equipement?.porteurMeurt));
}
