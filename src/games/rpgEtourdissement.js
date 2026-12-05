/** État distinct du gel : aucune action de la créature n'est disponible.
 * Les auras, protections et déclencheurs de mort ne sont pas des actions. */
export const estEtourdie = entite => (entite?.etourdissementToursRestants ?? 0) > 0;

/** Un combattant déjà engagé puis neutralisé reste une cible, mais ne frappe pas. */
export const estNeutraliseeEnCombat = entite => estEtourdie(entite) || (entite?.gelToursRestants ?? 0) > 0;
