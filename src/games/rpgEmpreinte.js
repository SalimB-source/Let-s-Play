/**
 * Géométrie des cartes larges du Duel. L'emplacement est toujours la case
 * la plus à gauche : les autres cases de l'empreinte ne sont pas des entités
 * supplémentaires. Les fonctions ci-dessous ne modifient jamais le duel ;
 * elles permettent de préparer une pose avant de changer l'état. Le MOBA et les champs sans lignes gardent une case.
 *
 */
import { campDeRangee, caseLocale, positionDe, RPG_RANGEES } from './rpgChamp.js';
import { largeurEntite, casesEmpreinte, largeurCarteDuel } from './rpgEmpreinteBase.js';
export { casesEmpreinte, largeurCarteDuel, largeurEntite } from './rpgEmpreinteBase.js';

const COLONNES = 4;

/** Toutes les positions absolues occupées par une entité. */
export function positionsEmpreinte(duel, entite, cote) {
  const position = positionDe(entite, cote);
  if (!position) return [];
  const cases = casesEmpreinte(position.index, largeurEntite(entite));
  return cases?.map((index) => ({ camp: position.camp, index, rangee: position.rangee, colonne: index % COLONNES })) ?? [];
}

/** Distance minimale entre les cases des deux empreintes. */
export function distanceEmpreintes(duel, a, coteA, b, coteB) {
  const casesA = positionsEmpreinte(duel, a, coteA);
  const casesB = positionsEmpreinte(duel, b, coteB);
  if (!casesA.length || !casesB.length) return null;
  return Math.min(...casesA.flatMap((pa) => casesB.map((pb) =>
    Math.max(Math.abs(pa.rangee - pb.rangee), Math.abs(pa.colonne - pb.colonne)))));
}

/** Table d'occupation physique et incohérences d'une sauvegarde éventuelle. */
export function occupationEmpreintes(duel, sansIds = []) {
  const cases = new Map();
  const erreurs = [];
  for (const cote of ['joueur', 'sorcier']) {
    for (const entite of duel?.[cote]?.creatures ?? []) {
      if (sansIds.includes(entite.id)) continue;
      const positions = positionsEmpreinte(duel, entite, cote);
      if (!positions.length) {
        erreurs.push({ type: 'empreinte-invalide', cote, entiteId: entite.id });
        continue;
      }
      for (const position of positions) {
        const cle = `${position.camp}:${position.index}`;
        if (cases.has(cle)) erreurs.push({ type: 'chevauchement', cle, entiteId: entite.id, autreId: cases.get(cle).entite.id });
        else cases.set(cle, { cote, entite, ...position });
      }
    }
  }
  return { cases, erreurs };
}

/** Les ancres dont toute l'empreinte est libre dans le camp physique donné.
 * Les sacrifices choisis sont exclus avant de vérifier les cases contiguës. */
export function ancresLibresEmpreinte(duel, cote, carte, indices, sansIds = []) {
  const { cases, erreurs } = occupationEmpreintes(duel, sansIds);
  if (erreurs.length) return [];
  const largeur = largeurCarteDuel(duel, carte);
  return (indices ?? []).filter((index) => {
    const empreinte = casesEmpreinte(index, largeur);
    return empreinte && empreinte.every((caseIndex) => !cases.has(`${cote}:${caseIndex}`));
  });
}

/** Cases voisines de l'ensemble du bloc, sans compter le bloc lui-même.
 * Chaque case n'apparaît qu'une fois même si elle touche plusieurs colonnes. */
export function casesVoisinesEmpreinte(duel, entite, cote) {
  const positions = positionsEmpreinte(duel, entite, cote);
  const occupees = new Set(positions.map((p) => `${p.rangee}:${p.colonne}`));
  const voisines = new Map();
  for (const p of positions) for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
    const rangee = p.rangee + dr, colonne = p.colonne + dc;
    if (!RPG_RANGEES.includes(rangee)) continue;
    const camp = campDeRangee(rangee), index = caseLocale(camp, rangee, colonne);
    if (index === null || occupees.has(`${rangee}:${colonne}`)) continue;
    voisines.set(`${rangee}:${colonne}`, { camp, index, rangee, colonne });
  }
  return [...voisines.values()].sort((a, b) => a.rangee - b.rangee || a.colonne - b.colonne);
}

/** Cases situées juste derrière le bloc, vers le sorcier de son propriétaire,
 * y compris lorsque le bloc se trouve physiquement dans le camp adverse. */
export function casesDerriereEmpreinte(duel, entite, cote) {
  const positions = positionsEmpreinte(duel, entite, cote);
  if (!positions.length) return [];
  const rangee = positions[0].rangee + (cote === 'joueur' ? 1 : -1);
  if (!RPG_RANGEES.includes(rangee)) return [];
  const camp = campDeRangee(rangee);
  return positions.map((p) => ({ camp, index: caseLocale(camp, rangee, p.colonne), rangee, colonne: p.colonne }));
}
