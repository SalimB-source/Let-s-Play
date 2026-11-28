/** Copies immuables : les parties locales mutent en place, les vues PvP sont clonées. */
export function instantaneRetoursTenacite(duel) {
  const presents = new Set();
  for (const cote of ['joueur', 'sorcier']) {
    for (const entite of duel?.[cote]?.creatures ?? []) presents.add(`${cote}:${entite.id}`);
  }
  return { ids: new Set((duel?.combatAnimations ?? []).map((evenement) => evenement.id)), presents };
}

/** Ne pas animer une créature repartie avant le rendu, ni rejouer le journal au montage. */
export function nouveauxRetoursTenacite(duel, avant, apres = instantaneRetoursTenacite(duel)) {
  return (duel?.combatAnimations ?? []).filter((evenement) => evenement.type === 'retour-tenacite'
    && !avant.ids.has(evenement.id) && apres.presents.has(`${evenement.cote}:${evenement.entiteId}`));
}

/** Un exemplaire d'une pile repliée peut revenir sans être sa carte de tête. */
export function retourTenacitePourPile(effets, cles) {
  return cles.map((cle) => effets[cle]).filter(Boolean).sort((a, b) => b.token - a.token)[0] ?? null;
}
