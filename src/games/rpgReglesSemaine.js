/**
 * Les règles spéciales de la Tour de la semaine.
 *
 * Une règle vaut toujours pour les deux sorciers : elle change la façon de
 * jouer, jamais l'équité. La fabrique du duel pose son identifiant dans
 * `duel.regle`, donc une partie sauvegardée la retrouve. Module pur, lu par le
 * moteur (`rpgDuel.js`), le revenu (`rpgRevenuOr.js`) et les écrans.
 *
 * Leviers : `pv` et `or` au départ, `etal` et `structure` (niveau de départ),
 * `revenu` (or en plus à chaque tour), `usure` (PV perdus au début de ses tours).
 */
export const RPG_REGLES_SEMAINE = Object.freeze([
  { id: 'coffres-pleins', nom: 'Coffres pleins', texte: 'Chaque sorcier commence avec 4 or de plus.', or: 4 },
  { id: 'sang-verse', nom: 'Sang versé', texte: 'Chaque sorcier commence avec 10 PV de moins.', pv: -10 },
  { id: 'grand-marche', nom: 'Grand marché', texte: 'Les deux étals commencent au niveau 3 : les cartes chères arrivent dès le premier tour.', etal: 3 },
  { id: 'sable-brulant', nom: 'Sable brûlant', texte: 'À partir du deuxième tour, chaque sorcier perd 1 PV au début de son tour.', usure: 1 },
  { id: 'fondations', nom: 'Fondations anciennes', texte: 'Les deux Structures commencent au niveau 3.', structure: 3 },
  { id: 'longue-veille', nom: 'Longue veille', texte: 'Chaque sorcier commence avec 15 PV de plus.', pv: 15 },
  { id: 'pluie-d-or', nom: 'Pluie d’or', texte: 'Chaque sorcier gagne 1 or de plus au début de ses tours.', revenu: 1 },
].map((regle) => Object.freeze(regle)));

const PAR_ID = new Map(RPG_REGLES_SEMAINE.map((regle) => [regle.id, regle]));
const SANS_REGLE = Object.freeze({});

export const regleSemaineParId = (id) => PAR_ID.get(id) ?? null;

/** La règle du duel, ou un objet vide : chaque levier absent vaut zéro. */
export const regleDuDuel = (duel) => PAR_ID.get(duel?.regle) ?? SANS_REGLE;
