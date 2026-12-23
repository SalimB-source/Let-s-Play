/** L'étal : la main devient une boutique personnelle.
 *
 * Chaque camp voit ses propres cartes en vente. Acheter une carte, c'est la
 * payer et la jouer aussitôt. Au début de son tour, les places vides se
 * remplissent depuis son paquet ; les invendues restent. Une fois par tour, il
 * peut payer pour renouveler l'étal, en réservant une carte s'il le souhaite.
 *
 * L'état tient dans `duel.etal` (posé par la fabrique : les parties déjà
 * commencées gardent la pioche d'une carte) et `camp.etalRenouvele`. */
export const RPG_ETAL_TAILLE = 4;
/** Même plafond que la main en fin de tour. */
export const RPG_ETAL_TAILLE_MAX = 6;
export const RPG_ETAL_PRIX_RENOUVELLEMENT = 1;

export const etalActif = (duel) => Boolean(duel?.etal);

/** Un pacte de Tour qui donnait des cartes de départ en plus agrandit l'étal
 * du gardien : sinon elles disparaîtraient dès le premier remplissage. */
export function rpgTailleEtal(duel, cote = 'joueur') {
  const bonus = Math.max(0, Math.floor(Number(duel?.[cote]?.atouts?.main) || 0));
  return Math.min(RPG_ETAL_TAILLE_MAX, RPG_ETAL_TAILLE + bonus);
}

/** Places à remplir au prochain début de tour, sans compter le paquet. */
export function rpgPlacesLibresEtal(duel, cote = 'joueur') {
  const camp = duel?.[cote];
  return Math.max(0, rpgTailleEtal(duel, cote) - (camp?.main?.length ?? 0));
}
