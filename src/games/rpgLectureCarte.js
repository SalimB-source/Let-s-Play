/** Présentation uniquement : des phrases courtes, jamais de texte coupé ni
 * d'effet supprimé. Les précisions déplacées restent accessibles dans le « ? ».
 * Les valeurs du moteur et les textes sources ne sont pas modifiés. */
export function lectureCarte(carte, texte = carte?.text) {
  const original = String(texte ?? '').trim();
  if (!original || original === '—') return { texte: original, details: '' };
  let court = original;
  const precisions = [];
  if (carte?.kind === 'site' && !carte.structure && carte.site) {
    // Ces deux débuts de paragraphe n'introduisent que les règles communes
    // de placement/fouille. Les récompenses et auras les précèdent intégralement.
    const finEffets = original.search(/ Site — | Protégé[e]? jusqu’à son éveil/u);
    if (finEffets >= 0) {
      precisions.push(original.slice(finEffets).trim());
      court = `Heures ${carte.site.compteurs}. ${original.slice(0, finEffets).trim()}`;
      if (!court.includes(`${carte.site.pv} PV`)) court += ` Éveil : ${carte.site.pv} PV.`;
    }
  }
  court = court
    .replace(/Le propriétaire récupère en or la moitié du coût imprimé(?: de chaque carte renvoyée en main)?, arrondie à l’inférieur\./gu, 'Renvoi : rembourse la moitié du coût en or (arrondi inférieur).')
    .replace(/En Conquête, les créatures de la même voie sont adjacentes\./gu, phrase => { precisions.push(phrase); return ''; })
    .replace(/\s+/gu, ' ').trim();
  // L’aide ne répète jamais les phrases déjà imprimées sur la carte.
  const sourceDetails = carte?.detailsRegles || precisions.join(' ');
  const details = sourceDetails.split(/(?<=[.!?])\s+/u)
    .filter(phrase => phrase && !court.includes(phrase)).join(' ');
  return { texte: court, details };
}
