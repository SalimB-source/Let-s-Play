import { cardById } from './rpgCards.js';

/** Largeur future d'une carte, selon son coût imprimé et le mode. */
export function largeurCarteDuel(duel, carteOuEntite) {
  if (!duel?.lignes || duel?.moba) return 1;
  const id = typeof carteOuEntite === 'string' ? carteOuEntite : carteOuEntite?.carteId ?? carteOuEntite?.id;
  const carte = (id && cardById(id)) || carteOuEntite;
  if (!carte || !['creature', 'hero'].includes(carte.kind)) return 1;
  const cout = Number(carte.cost);
  return cout >= 7 ? 3 : cout >= 5 ? 2 : 1;
}

/** Les anciennes entités sans empreinte conservent leur case, pour ne pas
 * chevaucher les cartes d'une partie sauvegardée avant cette règle. */
export function largeurEntite(entite) {
  return [2, 3].includes(entite?.largeurCases) ? entite.largeurCases : 1;
}

export function casesEmpreinte(index, largeur) {
  if (!Number.isInteger(index) || index < 0 || index >= 8
    || !Number.isInteger(largeur) || largeur < 1 || largeur > 4
    || (index % 4) + largeur > 4) return null;
  return Array.from({ length: largeur }, (_, decalage) => index + decalage);
}
