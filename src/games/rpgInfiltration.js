/** Dépense toutes les sources actives de cette présence. Une nouvelle arme ou
 * un nouvel effet peut ensuite accorder une nouvelle Infiltration. */
export function rpgConsommerInfiltration(entite) {
  if (!entite?.infiltration) return false;
  entite.infiltrationImprimeeConsommee = true;
  if (entite.arme) entite.arme.infiltrationConsommee = true;
  entite.infiltrationTour = false;
  entite.infiltration = false;
  return true;
}

/** Le choix et la frappe d'une attaque déjà annoncée gardent leur instantané,
 * sans rendre la créature à nouveau invisible pendant la fenêtre de réponse. */
export function rpgAttaquantPourInfiltration(entite, infiltrationAnnoncee) {
  return entite && infiltrationAnnoncee && !entite.infiltration
    ? { ...entite, infiltration: true } : entite;
}
