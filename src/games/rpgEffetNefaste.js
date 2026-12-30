import { cardById } from './rpgCards.js';

/** Relevé immuable : le moteur modifie les créatures en place. */
export function instantaneEffetsNefastes(duel) {
  return new Map(['joueur', 'sorcier'].flatMap((cote) => (duel?.[cote]?.creatures ?? []).filter((e) => cardById(e.carteId)?.kind !== 'site').map((e) => [e.id, {
    atk: e.atk, def: e.def, pv: e.pv, pvMax: e.pvMax,
    gel: e.gelToursRestants ?? 0,
    etourdissement: e.etourdissementToursRestants ?? 0,
    poison: e.poison?.toursRestants ?? 0,
    degradation: e.degradation?.toursRestants ?? 0,
    brulure: Boolean(e.brulure),
    attaqueInterdite: e.empecheAttaqueToursRestants ?? 0,
    blocageInterdit: e.empecheBlocageToursRestants ?? 0,
  }])));
}

/** Dégâts d'effet effectivement reçus et malus visibles, jamais une simple
 * désignation ou une protection qui absorbe l'effet. Les blessures de combat
 * ordinaires ne sont pas confondues avec les capacités. */
export function ciblesEffetsNefastes(avant, apres, blessures = [], animations = []) {
  const ids = new Set();
  for (const blessure of blessures) if (blessure.recus > 0) ids.add(blessure.entityId);
  for (const event of animations) {
    if (event.type === 'impact-effet-nefaste' && (event.negatif || event.recus > 0)) ids.add(event.entityId);
  }
  for (const [id, actuel] of apres) {
    const precedent = avant.get(id);
    if (!precedent) continue;
    // La défense baisse également avec les PV lors d'un combat : une baisse
    // de PV sans journal de blessure n'est pas attribuée à un effet ici.
    const malusStats = actuel.atk < precedent.atk
      || (actuel.pvMax < precedent.pvMax)
      || (actuel.def < precedent.def && actuel.pv >= precedent.pv);
    if (malusStats || actuel.etourdissement > precedent.etourdissement || actuel.gel > precedent.gel || actuel.poison > precedent.poison || actuel.degradation > precedent.degradation
      || (actuel.brulure && !precedent.brulure)
      || actuel.attaqueInterdite > precedent.attaqueInterdite
      || actuel.blocageInterdit > precedent.blocageInterdit) ids.add(id);
  }
  return [...ids].filter((id) => id && (avant.has(id) || apres.has(id)));
}
