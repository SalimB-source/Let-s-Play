// Le repère reste sur la carte pour les outils d'inspection ; il ne la déplace plus.
export function RpgAttractionDefenseur({ attraction }) {
  if (!attraction) return null;
  return <span data-attraction-defenseur={attraction.defenseurId} hidden aria-hidden="true" />;
}

export function descriptionAttractionDefenseur(attraction) {
  if (!attraction) return undefined;
  const noms = attraction.defenseurs?.map((defenseur) => defenseur.nom) ?? [attraction.nom];
  return `Défenseur${noms.length > 1 ? 's prioritaires' : ' prioritaire'} : ${noms.join(', ')} si cette créature attaque.`;
}
