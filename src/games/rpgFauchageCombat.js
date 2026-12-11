import { cardById } from './rpgCards.js';
import { positionsEmpreinte, casesVoisinesEmpreinte, casesDerriereEmpreinte } from './rpgEmpreinte.js';

const cle = (p) => `${p.camp}:${p.index}`;
function ciblesSurCases(duel, cote, cible, cases) {
  const visees = new Set(cases.map(cle));
  return (duel[cote]?.creatures ?? []).filter((entite) => entite.id !== cible.id
    && cardById(entite.carteId)?.kind !== 'site'
    && positionsEmpreinte(duel, entite, cote).some((position) => visees.has(cle(position))));
}
/** Voisins horizontaux de la cible : ni autre rangée, ni diagonale. */
export function ciblesFauchage(duel, coteCible, cible) {
  if (!duel?.lignes || duel.moba) return [];
  const rangee = positionsEmpreinte(duel, cible, coteCible)[0]?.rangee;
  const voisines = casesVoisinesEmpreinte(duel, cible, coteCible)
    .filter((position) => position.rangee === rangee);
  return ciblesSurCases(duel, coteCible, cible, voisines);
}
/** Les créatures alignées juste derrière l'empreinte, vers leur sorcier. */
export function ciblesDerriereOverkill(duel, coteCible, cible) {
  if (!duel?.lignes || duel.moba) return [];
  return ciblesSurCases(duel, coteCible, cible, casesDerriereEmpreinte(duel, cible, coteCible));
}
export function cibleDerriereOverkill(duel, coteCible, cible) {
  return ciblesDerriereOverkill(duel, coteCible, cible)[0] ?? null;
}
