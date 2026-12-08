import { cardById, carteEstArme } from './rpgCards.js';

/** Lecture des exemplaires, sans recomposer ni modifier le deck. */
export function lectureDeck(deck) {
  const cartes = (deck?.cardIds ?? []).map(cardById).filter(Boolean);
  const repartition = { creatures: 0, armes: 0, magies: 0, structures: 0, sites: 0, terrains: 0 };
  const courbe = Array(6).fill(0);
  for (const carte of cartes) {
    const famille = carte.structure ? 'structures' : carte.kind === 'site' ? 'sites'
      : carte.kind === 'terrain' ? 'terrains' : carteEstArme(carte) ? 'armes'
        : carte.kind === 'magie' ? 'magies' : 'creatures';
    repartition[famille]++;
    const cout = carte.kind === 'terrain' ? 0 : Math.max(0, Math.floor(Number(carte.cost) || 0));
    courbe[Math.min(5, cout)]++;
  }
  const ids = new Set(cartes.map(c => c.id));
  const associations = [...new Map(cartes.filter(c => c.equipementInspiration && ids.has(c.equipementInspiration))
    .map(c => [c.id, { porteur: c, arme: cardById(c.equipementInspiration) }])).values()];
  return { total: cartes.length, inconnues: (deck?.cardIds?.length ?? 0) - cartes.length, repartition, courbe, associations };
}
