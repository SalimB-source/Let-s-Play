/** Les événements du moteur qui affichent un mot sur la créature `cote:id`. */
function motDeLEvenement(event) {
  if (event.type === 'contre-attaque' && event.depuis?.type === 'creature') {
    return { mot: 'contreAttaque', cle: `${event.depuis.cote}:${event.depuis.entiteId}` };
  }
  if (event.type === 'affliction-tic' && event.affliction === 'poison' && event.montant > 0) {
    return { mot: 'poison', cle: `${event.cote}:${event.entiteId}` };
  }
  // La redirection d'une attaque réutilise ce signal sans que la créature se défende.
  if (event.type === 'blocage' && !event.redirection && event.cible?.type === 'creature') {
    return { mot: 'blocage', cle: `${event.cible.cote}:${event.cible.entiteId}` };
  }
  return null;
}

/** Dernier signal de chaque mot pour une carte, ou pour toute une pile repliée.
 * Le numéro ne fait que croître : le voir augmenter suffit à relancer le mot. */
export function rpgSignauxTexte(duel, cles) {
  const signaux = { poison: 0, contreAttaque: 0, blocage: 0 };
  for (const event of duel?.combatAnimations ?? []) {
    const signal = motDeLEvenement(event);
    if (signal && cles.includes(signal.cle)) signaux[signal.mot] = Math.max(signaux[signal.mot], event.id);
  }
  return signaux;
}

/** Les mots nouveaux dont la créature a quitté la table dans la même action :
 * une Contre-attaque part même sous un coup fatal. */
export function rpgTextesDisparus(duel, depuisId) {
  const presentes = new Set(['joueur', 'sorcier'].flatMap((cote) => (duel?.[cote]?.creatures ?? []).map((entite) => `${cote}:${entite.id}`)));
  return (duel?.combatAnimations ?? []).filter((event) => event.id > depuisId)
    .map((event) => ({ id: event.id, ...motDeLEvenement(event) }))
    .filter((signal) => signal.mot && !presentes.has(signal.cle));
}
