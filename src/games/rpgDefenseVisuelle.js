/** Capture séparée : le duel local est mutable, les états PvP sont clonés. */
export function instantaneDefenseVisuelle(duel) {
  const presents = new Set();
  for (const cote of ['joueur', 'sorcier']) {
    for (const entite of duel?.[cote]?.creatures ?? []) presents.add(`${cote}:${entite.id}`);
  }
  return { ids: new Set((duel?.combatAnimations ?? []).map((event) => event.id)), presents };
}

/** Seuls les déclenchements réels, récents et encore sur le champ s'animent. */
export function nouvellesDefensesVisuelles(duel, avant, apres = instantaneDefenseVisuelle(duel)) {
  return (duel?.combatAnimations ?? []).filter((event) =>
    ['blocage', 'esquive'].includes(event.type) && event.cible?.type === 'creature'
    && !avant.ids.has(event.id) && apres.presents.has(`${event.cible.cote}:${event.cible.entiteId}`));
}

/** Une pile repliée montre aussi le signal d'un exemplaire masqué. */
export function defenseVisuellePourPile(effets, cles) {
  const resultat = {};
  for (const cle of cles) for (const type of ['blocage', 'esquive']) {
    const token = effets[cle]?.[type];
    if (token && (!resultat[type] || token > resultat[type])) resultat[type] = token;
  }
  return resultat;
}

/** Le MISS d'une esquive se porte sur la créature qui évite le coup,
 * jamais sur sa source ; un raté classique garde son signal existant. */
export function signalMissCarte(attaqueRatee, defense) {
  return defense?.esquive
    ? { token: `esquive-${defense.esquive}`, esquive: true }
    : attaqueRatee;
}
