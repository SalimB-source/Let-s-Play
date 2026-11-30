import { cardById } from './rpgCards.js';
import { positionsEmpreinte, casesVoisinesEmpreinte, casesDerriereEmpreinte } from './rpgEmpreinte.js';

const cle = (p) => `${p.camp}:${p.index}`;
function ciblesSurCases(duel, cote, cible, cases) {
  const visees = new Set(cases.map(cle));
  return (duel[cote]?.creatures ?? []).filter((entite) => entite.id !== cible.id
    && cardById(entite.carteId)?.kind !== 'site'
    && positionsEmpreinte(duel, entite, cote).some((position) => visees.has(cle(position))));
}
/** Les créatures adjacentes au bloc, chacune touchée une seule fois. */
export function ciblesFauchage(duel, coteCible, cible) {
  if (!duel?.lignes || duel.moba) return [];
  return ciblesSurCases(duel, coteCible, cible, casesVoisinesEmpreinte(duel, cible, coteCible));
}
/** Les créatures alignées juste derrière l'empreinte, vers leur sorcier. */
export function ciblesDerriereOverkill(duel, coteCible, cible) {
  if (!duel?.lignes || duel.moba) return [];
  return ciblesSurCases(duel, coteCible, cible, casesDerriereEmpreinte(duel, cible, coteCible));
}
export function cibleDerriereOverkill(duel, coteCible, cible) {
  return ciblesDerriereOverkill(duel, coteCible, cible)[0] ?? null;
}
