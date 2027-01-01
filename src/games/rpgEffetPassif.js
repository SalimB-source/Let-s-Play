/** Le Harakiri est un effet de mort. */
const effetDeMort = (carte) => Boolean(carte.destruction) || Number(carte.honneur) > 0;

/** L'Abordage est un effet d'arrivée. */
const effetDArrivee = (carte) => Boolean(carte.arrivee) || Number(carte.abordage) > 0;

/** L'effet passif signalé sur une créature posée : 'mort', 'arrivee' ou null.
 * Une seule icône tient à cette place : l'effet activé ou de réponse passe
 * d'abord (il a son propre badge), puis la mort, encore à venir, puis l'arrivée.
 * Sans import du moteur : utilisable sur les deux plateaux. */
export function rpgEffetPassifMontre(carte, entite = null) {
  if (!['creature', 'hero'].includes(carte?.kind) || entite?.silence) return null;
  // Comme dans le moteur, sans niveau minimum la capacité existe dès le niveau 1.
  if (carte.activation && (carte.activation.niveauMinimum ?? 1) <= (carte.niveauEvolution ?? 1)) return null;
  if (effetDeMort(carte)) return 'mort';
  return effetDArrivee(carte) ? 'arrivee' : null;
}
