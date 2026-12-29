/** Un sort ne peut désigner une créature tant que son Infiltration est active,
 * même alliée. Une attaque ou un effet activé / de réponse la consomme dès
 * son annonce ; les zones, arrivées et morts
 * gardent leurs règles. Les effets activés ne peuvent pas non plus la cibler. */
export const rpgCibleSortVisible = (entite) => Boolean(entite && !entite.infiltration);

/** Même protection contre les effets activés, alliés ou adverses, sans
 * exception pour Infiltration ou Clairvoyance sur leur source. */
export const rpgCibleActivationVisible = (entite) => Boolean(entite && !entite.infiltration);

/** Dépense toutes les sources actives de cette présence. Une nouvelle arme ou
 * un nouvel effet peut ensuite accorder une nouvelle Infiltration. */
export function rpgConsommerInfiltration(entite) {
  if (!entite?.infiltration) return false;
  entite.infiltrationImprimeeConsommee = true;
  if (entite.arme) entite.arme.infiltrationConsommee = true;
  entite.infiltrationTour = false;
  entite.infiltrationToursRestants = 0;
  entite.infiltration = false;
  return true;
}

/** Le choix et la frappe d'une attaque déjà annoncée gardent leur instantané,
 * sans rendre la créature à nouveau invisible pendant la fenêtre de réponse. */
export function rpgAttaquantPourInfiltration(entite, infiltrationAnnoncee) {
  return entite && infiltrationAnnoncee && !entite.infiltration
    ? { ...entite, infiltration: true } : entite;
}
