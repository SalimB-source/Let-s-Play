import { armeById, duelCardById, magieById } from './rpgCards.js';

/** L'Esquive innée est une statistique, pas un effet à afficher en icône.
 * Seules les sources imprimées ou conférées par un équipement comptent ici. */
export function rpgPossedeEffetEsquive(entite, carte = null, armes = []) {
  const fiche = carte ?? duelCardById(entite?.carteId);
  if (fiche?.esquive) return true;
  if (armes.some((arme) => arme?.donne?.esquive)) return true;
  if ((entite?.armes ?? []).some((id) => magieById(id)?.donne?.esquive)) return true;
  return Boolean(armeById(entite?.arme?.carteId)?.donne?.esquive);
}
