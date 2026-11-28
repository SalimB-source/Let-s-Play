import { positionDe } from './rpgChamp.js';
import { lignesActives } from './rpgLignes.js';
import { porteeDe } from './rpgPortees.js';

/** Les dégâts activés sur une cible se tirent droit devant ou derrière la
 * source, sans diagonale, à sa portée d'attaque. En Conquête les cinq cases
 * physiques sont les colonnes, indépendamment du partage du centre conquis.
 * Les anciens duels sans cases explicites utilisent l'ordre du camp. */
export function cibleDegatsActivationAccessible(duel, cote, source, campCible, cible) {
  if (!source || !cible || source.id === cible.id) return false;
  if (duel?.moba) {
    const colSource = source.emplacement;
    const colCible = cible.emplacement;
    return cote !== campCible && Number.isInteger(colSource) && colSource === colCible;
  }
  if (lignesActives(duel)) {
    const a = positionDe(source, cote);
    const b = positionDe(cible, campCible);
    if (!a || !b || a.colonne !== b.colonne) return false;
    const distance = Math.abs(a.rangee - b.rangee);
    return distance > 0 && distance <= porteeDe(source);
  }
  const colonne = (camp, entite) => Number.isInteger(entite.emplacement)
    ? entite.emplacement : duel[camp]?.creatures?.findIndex(e => e.id === entite.id);
  const a = colonne(cote, source), b = colonne(campCible, cible);
  return cote !== campCible && Number.isInteger(a) && a >= 0 && a === b;
}
