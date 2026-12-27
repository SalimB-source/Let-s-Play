/**
 * Le premier duel d'un nouveau joueur — src/games/rpgPremierDuel.js
 *
 * C'est le vrai premier étage de la Conquête, allégé : le gardien a moins de
 * vie et le joueur commence avec quelques pièces. La victoire compte donc comme
 * toute autre, et la suite de la tour s'enchaîne. Des consignes courtes suivent
 * la table tant que ce duel dure.
 *
 * Réglage mesuré (IA « recit » des deux côtés, deck Premières braises) :
 * 12 victoires sur 12, une quinzaine de tours, contre une trentaine sans allègement.
 */
export const PREMIER_DUEL = Object.freeze({ etageId: 'listes-1', pvGardien: 12, orBonus: 3 });

/** L'étage se joue allégé tant que le joueur n'a encore vaincu personne. */
export function estPremierDuel(etageId, progression) {
  return etageId === PREMIER_DUEL.etageId && !(progression?.etagesVaincus?.length > 0);
}

/** Allège un duel neuf. La marque voyage avec l'état, donc avec sa sauvegarde. */
export function preparerPremierDuel(duel) {
  duel.premierDuel = true;
  duel.sorcier.pv = PREMIER_DUEL.pvGardien;
  duel.sorcier.pvMax = PREMIER_DUEL.pvGardien;
  duel.joueur.or = (duel.joueur.or ?? 0) + PREMIER_DUEL.orBonus;
  return duel;
}

/** La prochaine chose utile à faire, en une phrase ; `null` hors de son tour. */
export function conseilPremierDuel({ monTour, champVide, peutAcheter, peutAttaquer, menuOuvert = false, cibles = null, voieLibre = false, peutAmeliorer, niveauSuivant = null, pvGardien = null }) {
  if (!monTour) return null;
  if (cibles) return cibles.directe
    ? 'Touchez une créature adverse ou le gardien pour frapper.'
    : 'Touchez une créature adverse pour la frapper.';
  // Toucher une créature prête ouvre ses commandes : l'attaque est l'une d'elles.
  if (peutAttaquer && menuOuvert) return 'Touchez les épées ⚔ pour attaquer.';
  // Sans créature en face, un seul geste suffit : la créature frappe le gardien.
  if (peutAttaquer) return voieLibre
    ? 'La voie est libre. Touchez votre créature pour attaquer le gardien.'
    : 'Touchez votre créature, puis sa cible, pour attaquer.';
  if (peutAcheter) {
    return champVide && pvGardien
      ? `Le gardien a ${pvGardien} PV. Touchez une carte de l’étal pour l’acheter et la poser.`
      : 'Touchez une carte de l’étal pour l’acheter et la poser.';
  }
  if (peutAmeliorer) return `Touchez votre Structure, puis « lvl ${niveauSuivant} », pour gagner plus d’or à chaque tour.`;
  return 'Touchez « Fin du tour » pour passer la main.';
}
