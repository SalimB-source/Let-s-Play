import { positionDe } from './rpgChamp.js';

/** Colonne physique, jamais la voie entière. En Conquête les cinq colonnes
 * sont les emplacements 0..4 ; en duel les deux rangées partagent 0..3.
 * Une source absente peut fournir son instantané d'annonce (effet indépendant).
 */
export function rpgDansColonneSource(duel, source, cote, cible, campCible) {
  const colonne = duel?.moba ? source?.emplacement : positionDe(source, cote)?.colonne;
  const colonneCible = duel?.moba ? cible?.emplacement : positionDe(cible, campCible)?.colonne;
  return Number.isInteger(colonne) && Number.isInteger(colonneCible) && colonne === colonneCible;
}
