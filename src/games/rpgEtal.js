/** L'étal : la main devient une boutique personnelle.
 *
 * Chaque camp voit ses propres cartes en vente. Acheter une carte, c'est la
 * payer et la jouer aussitôt : sa place reste vide. Aucune carte n'arrive
 * gratuitement au début du tour. Une fois par tour, il peut payer pour
 * renouveler tout l'étal ; aucune carte ne peut être gardée.
 *
 * L'étal a trois niveaux. Il ouvre avec des cartes de coût 1 à 3 ; chaque
 * amélioration, payée 2 or, élargit les coûts tirés au prochain renouvellement
 * et favorise les plus chers. Les cartes déjà en vente ne changent pas.
 * Il n'y a pas de mulligan : le premier tour s'ouvre aussitôt.
 *
 * L'état tient dans `duel.etal` (posé par la fabrique : les parties déjà
 * commencées gardent la pioche d'une carte), `camp.etalNiveau` (absent au
 * niveau 1) et `camp.etalRenouvele`. */
import { duelCardById } from './rpgCards.js';

export const RPG_ETAL_TAILLE = 4;
/** Même plafond que la main en fin de tour. */
export const RPG_ETAL_TAILLE_MAX = 6;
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

/** Un pacte de Tour qui donnait des cartes de départ en plus agrandit l'étal
 * du gardien : sinon elles disparaîtraient au premier renouvellement. */
export function rpgTailleEtal(duel, cote = 'joueur') {
  const bonus = Math.max(0, Math.floor(Number(duel?.[cote]?.atouts?.main) || 0));
  return Math.min(RPG_ETAL_TAILLE_MAX, RPG_ETAL_TAILLE + bonus);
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

/** Tire l'indice d'une carte du paquet pour ce niveau d'étal, ou -1. Avec
 * `depasser`, un paquet sans carte assez bon marché propose sa moins chère :
 * un deck de cartes chères n'ouvre jamais sur un étal vide. */
export function rpgTirerIndexEtal(deck, niveau, rng = Math.random, depasser = false) {
  const { coutMax, favori, poids } = RPG_ETAL_NIVEAUX[niveau - 1];
  let choix = deck.flatMap((id, index) => (cout(id) <= coutMax ? [{ index, poids: cout(id) >= favori ? poids : 1 }] : []));
  if (!choix.length && depasser && deck.length) {
    const minimum = Math.min(...deck.map(cout));
    choix = deck.flatMap((id, index) => (cout(id) === minimum ? [{ index, poids: 1 }] : []));
  }
  if (!choix.length) return -1;
  let reste = rng() * choix.reduce((total, c) => total + c.poids, 0);
  for (const c of choix) {
    reste -= c.poids;
    if (reste < 0) return c.index;
  }
  return choix.at(-1).index;
}
