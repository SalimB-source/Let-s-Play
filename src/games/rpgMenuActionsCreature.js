/**
 * Le menu d'actions d'une créature — ⚔ attaquer, ⚡ activer, 🛡 défendre,
 * 👁 préparer le contre, ☠ envoyer au cimetière — s'ouvre d'un clic sur la
 * carte pendant le tour du joueur, tant qu'aucune autre interaction n'est en
 * cours (pose, ciblage, blocage, activation déjà ouverte).
 *
 * Choisir une de ces commandes **consomme** le menu : il se referme avec son
 * animation de repli, et un nouveau clic sur la créature ne le rouvre plus
 * avant son prochain tour. Le clic retombe alors sur le jeu ordinaire —
 * déclarer l'attaque, ajouter un attaquant, désigner une cible — au lieu de
 * faire réapparaître des commandes déjà utilisées.
 */

/** @returns {boolean} `true` quand ce clic doit ouvrir le menu d'actions. */
export function menuActionsOuvrable({
  monTour = false,
  phase = false,
  cibleAttaqueEnCours = null,
  combatEntrant = null,
  reponseActive = false,
  activationEnCours = null,
  menuOuvert = false,
  menuConsomme = false,
} = {}) {
  return Boolean(monTour)
    && !phase
    && !cibleAttaqueEnCours
    && !combatEntrant
    && !reponseActive
    && !activationEnCours
    && !menuOuvert
    && !menuConsomme;
}

export default menuActionsOuvrable;
