/** Le Harakiri est un effet de mort. */
const effetDeMort = (carte) => Boolean(carte.destruction) || Number(carte.honneur) > 0;

/** L'Abordage est un effet d'arrivée. Le moteur porte lui-même celle du
 * Sorcier du ressac noir : sa fiche n'a pas de champ `arrivee`. */
const effetDArrivee = (carte) => Boolean(carte.arrivee) || Number(carte.abordage) > 0 || carte.id === 'sorcier-du-ressac-noir';

/** L'effet passif signalé sur une créature posée : 'mort', 'arrivee' ou null.
 * Une seule icône tient à cette place : l'effet activé ou de réponse passe
 * d'abord (il a son propre badge), puis la mort, encore à venir, puis l'arrivée.
 * Sans import du moteur : utilisable sur les deux plateaux. */
export function rpgEffetPassifMontre(carte, entite = null) {
  if (!['creature', 'hero'].includes(carte?.kind) || entite?.silence) return null;
  if (carte.activation && carte.activation.niveauMinimum <= (carte.niveauEvolution ?? 1)) return null;
  if (effetDeMort(carte)) return 'mort';
  return effetDArrivee(carte) ? 'arrivee' : null;
}
