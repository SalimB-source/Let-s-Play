import { rpgNumeroTour } from './rpgInvocation.js';

/** Source publique d'un gain, conservée même après disparition de la carte. */
export function origineGainOr(duel, cote, entite) {
  if (!entite) return { type: 'coffre', cote };
  const voie = duel.moba?.lanes.find(lane => lane.slots[cote]?.includes(entite.id));
  return { type: 'creature', cote, entiteId: entite.id,
    ...(Number.isInteger(entite.emplacement) ? { emplacement: entite.emplacement } : {}),
    ...(voie ? { mobaLane: voie.id, mobaSlot: voie.slots[cote].indexOf(entite.id) } : {}) };
}

export function instantaneGainsOr(duel) {
  return { compteur: Number(duel?.gainsOr) || 0, tour: rpgNumeroTour(duel) };
}

/** Compatibilité des anciens journaux où une mort créditait les deux camps :
 * un seul saut/tintement, sans modifier les montants historiques. Les nouvelles
 * parties ne récompensent plus le tueur ; seule une compensation peut subsister. */
export function regrouperGainsOr(evenements) {
  let prime = null;
  return evenements.filter(event => {
    const doublon = event.cause === 'destruction' && prime
      && event.id === prime.id + 1 && event.cote !== prime.cote
      && event.origine?.entiteId === prime.origine?.entiteId
      && event.origine?.cote === prime.origine?.cote;
    prime = !doublon && event.cause === 'destruction' ? event : null;
    return !doublon;
  });
}

export function nouveauxGainsOr(duel, avant) {
  const evenements = (duel?.animationsOr ?? []).filter(event => event.id > avant.compteur);
  if (evenements.length) return regrouperGainsOr(evenements);
  // Compatibilité des anciennes vues, sans journal d'animation d'or.
  if (!duel?.animationsOr && rpgNumeroTour(duel) > avant.tour) {
    return [{ id: `tour-${rpgNumeroTour(duel)}`, cause: 'tour', cote: duel.tour,
      origine: { type: 'coffre', cote: duel.tour } }];
  }
  return [];
}
