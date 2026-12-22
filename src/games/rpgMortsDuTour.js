/** Journal sérialisable des vraies présences envoyées du champ au cimetière.
 * Les indices distinguent les exemplaires identiques, anciens ou défaussés. */
export function noterMortDuTour(camp, entite) {
  if (!entite || entite.jeton || entite.site || entite.structure) return;
  (camp.mortsCeTour ??= []).push({ entiteId: entite.id, carteId: entite.carteId, index: camp.cimetiere.length - 1 });
}

/** Tout retrait de cimetière invalide cet exemplaire et décale les suivants. */
export function retirerCarteCimetiere(camp, index) {
  if (!Number.isInteger(index) || index < 0 || index >= camp.cimetiere.length) return [];
  const cartes = camp.cimetiere.splice(index, 1);
  camp.mortsCeTour = (camp.mortsCeTour ?? []).filter(m => m.index !== index)
    .map(m => m.index > index ? { ...m, index: m.index - 1 } : m);
  return cartes;
}

export function estMorteCeTour(camp, id, index, effet = {}) {
  return (camp.mortsCeTour ?? []).some(m => m.index === index && m.carteId === id
    && (!effet.mortsEligibles || effet.mortsEligibles.includes(m.entiteId)));
}
