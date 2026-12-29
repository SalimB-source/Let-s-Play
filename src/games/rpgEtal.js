/** L'étal : la main devient une boutique personnelle.
 *
 * Chaque camp voit ses propres cartes en vente. Acheter une carte, c'est la
 * payer et la jouer aussitôt : sa place reste vide. Aucune carte n'arrive
 * gratuitement au début du tour. Une fois par tour, il peut payer pour
 * renouveler tout l'étal ; aucune carte ne peut être gardée.
 *
 * L'étal a trois niveaux. Il ouvre avec des cartes de coût 1 à 3 ; chaque
 * amélioration, payée 2 or, élargit les coûts tirés, favorise les plus chers et
 * change aussitôt les cartes en vente, sans user le renouvellement du tour.
 * La limite est stricte : sans carte à ces coûts dans le paquet, l'étal reste vide.
 * Il n'y a pas de mulligan : le premier tour s'ouvre aussitôt.
 *
 * L'état tient dans `duel.etal` (posé par la fabrique : les parties déjà
 * commencées gardent la pioche d'une carte), `camp.etalNiveau` (absent au
 * niveau 1) et `camp.etalRenouvele`. */
import { duelCardById } from './rpgCards.js';

export const RPG_ETAL_TAILLE = 4;
export const RPG_ETAL_PRIX_RENOUVELLEMENT = 1;
export const RPG_ETAL_PRIX_AMELIORATION = 2;

/** Coût le plus élevé proposé à chaque niveau. Une carte de coût `favori` ou
 * plus a `poids` fois plus de chances d'être tirée que les autres ; les cartes
 * de coût 6 et plus sont rares dans un deck, d'où leur poids plus fort. */
export const RPG_ETAL_NIVEAUX = Object.freeze([
  Object.freeze({ coutMax: 3, favori: Infinity, poids: 1 }),
  Object.freeze({ coutMax: 5, favori: 4, poids: 3 }),
  Object.freeze({ coutMax: 10, favori: 6, poids: 6 }),
]);
export const RPG_ETAL_NIVEAU_MAX = RPG_ETAL_NIVEAUX.length;

export const etalActif = (duel) => Boolean(duel?.etal);

export const rpgNiveauEtal = (camp) => Math.max(1, Math.min(RPG_ETAL_NIVEAU_MAX, Math.trunc(Number(camp?.etalNiveau) || 1)));

/** Quatre cartes pour chaque camp, gardiens de Tour compris. Le boss qui attend
 * dans l'étal de son gardien occupe une de ces quatre places. */
export function rpgTailleEtal(duel, cote = 'joueur') {
  return RPG_ETAL_TAILLE - (duel?.[cote]?.reserveBoss?.length ? 1 : 0);
}

/** Places vides, sans compter le paquet. */
export function rpgPlacesLibresEtal(duel, cote = 'joueur') {
  const camp = duel?.[cote];
  return Math.max(0, rpgTailleEtal(duel, cote) - (camp?.main?.length ?? 0));
}

const cout = (id) => Math.max(0, Number(duelCardById(id)?.cost) || 0);

/** Le paquet contient-il une carte que seul le niveau suivant peut proposer ? */
export function rpgEtalSuivantUtile(camp) {
  const niveau = rpgNiveauEtal(camp);
  const suivant = RPG_ETAL_NIVEAUX[niveau];
  return Boolean(suivant) && (camp.deck ?? []).some((id) => cout(id) > RPG_ETAL_NIVEAUX[niveau - 1].coutMax && cout(id) <= suivant.coutMax);
}

/** Le paquet n'a-t-il plus aucune carte aux coûts du niveau ? Seule une
 * amélioration peut alors remplir l'étal. */
export function rpgEtalEpuise(camp) {
  const { coutMax } = RPG_ETAL_NIVEAUX[rpgNiveauEtal(camp) - 1];
  return Boolean(camp?.deck?.length) && !camp.deck.some((id) => cout(id) <= coutMax);
}

/** Tire l'indice d'une carte du paquet pour ce niveau d'étal, ou -1 : jamais une
 * carte plus chère que le niveau, quitte à laisser la place vide. */
export function rpgTirerIndexEtal(deck, niveau, rng = Math.random) {
  const { coutMax, favori, poids } = RPG_ETAL_NIVEAUX[niveau - 1];
  const choix = deck.flatMap((id, index) => (cout(id) <= coutMax ? [{ index, poids: cout(id) >= favori ? poids : 1 }] : []));
  if (!choix.length) return -1;
  let reste = rng() * choix.reduce((total, c) => total + c.poids, 0);
  for (const c of choix) {
    reste -= c.poids;
    if (reste < 0) return c.index;
  }
  return choix.at(-1).index;
}
