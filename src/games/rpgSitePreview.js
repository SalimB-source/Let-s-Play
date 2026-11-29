/** Sépare, pour la preview, l'effet à la dernière Heure du reste des règles.
 * Le texte reste celui de la carte : on ne duplique ni ne reformule ses effets.
 * Sans formulation reconnue, on laisse la règle entière dans le flux normal. */
export function partiesRegleSite(carte, texte) {
  const regle = String(texte ?? '').trim();
  if (!regle) return [];
  if (carte?.kind !== 'site' || !/site légendaire/iu.test(carte.typeLine ?? '')) {
    return [{ texte: regle, effetSite: false }];
  }
  const debut = /(?:Au dernier\s*:|Quand le dernier est retiré,)/iu.exec(regle);
  if (!debut) return [{ texte: regle, effetSite: false }];
  const suite = regle.slice(debut.index);
  const fin = /[.!?](?=\s|$)/u.exec(suite);
  if (!fin) return [{ texte: regle, effetSite: false }];
  const apresEffet = debut.index + fin.index + 1;
  return [
    { texte: regle.slice(0, debut.index).trim(), effetSite: false },
    { texte: regle.slice(debut.index, apresEffet).trim(), effetSite: true },
    { texte: regle.slice(apresEffet).trim(), effetSite: false },
  ].filter((partie) => partie.texte);
}
