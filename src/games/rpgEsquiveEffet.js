import { armeById, duelCardById, magieById } from './rpgCards.js';

/** Une créature n'a l'Esquive que par sa carte, un équipement ou l'aura
 * d'une Structure : chacune de ces sources affiche l'icône. */
export function rpgPossedeEffetEsquive(entite, carte = null, armes = []) {
  const fiche = carte ?? duelCardById(entite?.carteId);
  if (fiche?.esquive || entite?.esquiveChanceSite > 0) return true;
  if (armes.some((arme) => arme?.donne?.esquive)) return true;
  if ((entite?.armes ?? []).some((id) => magieById(id)?.donne?.esquive)) return true;
  return Boolean(armeById(entite?.arme?.carteId)?.donne?.esquive);
}
