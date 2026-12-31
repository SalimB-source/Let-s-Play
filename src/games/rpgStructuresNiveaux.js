/** Les Structures évolutives : le cœur de l'économie du duel.
 *
 * Le revenu de base reste à 1 or par tour. Chaque camp commence avec la
 * Structure de son deck au niveau 1, éteinte : elle ne produit rien. Il paie pour
 * la faire monter : chaque niveau gagné augmente l'or par tour (`RPG_STRUCTURE_OR`),
 * puis le niveau maximal débloque son bonus continu de camp (6 pour le joueur,
 * 10 pour la Structure Nature des gardiens du Monde sauvage).
 *
 * Elle vit dans `camp.structure`, jamais parmi `camp.creatures` : aucune
 * attaque, aucun sort ni aucun effet ne peut l'atteindre. L'état tient dans
 * `duel.structuresEvolutives` (posé par la fabrique : les leçons gardent le
 * revenu par paliers), `structure.niveauStructure` et `camp.structureAmelioree`. */
import { duelCardById } from './rpgCards.js';
import { RPG_STRUCTURE_OR, RPG_STRUCTURE_PRIX, RPG_STRUCTURES } from './rpgStructures.js';

export { RPG_REVENU_FIXE_OR, RPG_STRUCTURE_OR, RPG_STRUCTURE_PRIX } from './rpgStructures.js';

export const RPG_STRUCTURE_NIVEAU_MAX = 6;
const ficheStructure = carteOuEntite => carteOuEntite?.carteId ? duelCardById(carteOuEntite.carteId) : carteOuEntite;
export const rpgNiveauMaxStructure = carteOuEntite => ficheStructure(carteOuEntite)?.niveauMaxStructure ?? RPG_STRUCTURE_NIVEAU_MAX;
export const rpgFaveurStructure = carte => carte?.bonusNiveauMax ?? carte?.bonusNiveau6 ?? null;
export const rpgPrixNiveauStructure = (carteOuEntite, niveau) => (ficheStructure(carteOuEntite)?.prixStructure ?? RPG_STRUCTURE_PRIX)[niveau] ?? null;
export const structuresEvolutives = (duel) => Boolean(duel?.structuresEvolutives);

/** Niveau d'une Structure posée ; 0 pour toute autre carte. */
export function rpgNiveauStructure(entite) {
  if (!duelCardById(entite?.carteId)?.structure) return 0;
  return Math.max(1, Math.min(rpgNiveauMaxStructure(entite), Math.trunc(Number(entite.niveauStructure) || 1)));
}

/** Or produit chaque tour à un niveau donné, en plus du revenu de base. */
export const rpgOrDuNiveau = (niveau, carteOuEntite = null) => (ficheStructure(carteOuEntite)?.orStructure ?? RPG_STRUCTURE_OR)[niveau] ?? 0;
export const rpgOrParTour = (niveau, carteOuEntite = null) => 1 + rpgOrDuNiveau(niveau, carteOuEntite);

/** Prix de la prochaine amélioration, ou null au niveau maximal. */
export function rpgPrixAmelioration(entite) {
  const niveau = rpgNiveauStructure(entite);
  return niveau && niveau < rpgNiveauMaxStructure(entite) ? rpgPrixNiveauStructure(entite, niveau + 1) : null;
}

export const estStructure = (id) => RPG_STRUCTURES.some(carte => carte.id === id);

/** La Structure d'un deck : celle qu'il a choisie, sinon celle de l'élément le
 * plus présent dans ses cartes. */
export function rpgStructureDuDeck(deck = [], choix = null, couleurs = null) {
  if (estStructure(choix)) return choix;
  const compte = new Map();
  for (const id of deck) {
    const element = duelCardById(id)?.element;
    if (element) compte.set(element, (compte.get(element) ?? 0) + 1);
  }
  const possibles = RPG_STRUCTURES.filter((s) => compte.has(s.element) || couleurs?.includes(s.element));
  return (possibles.length ? possibles : RPG_STRUCTURES)
    .reduce((mieux, s) => ((compte.get(s.element) ?? 0) > (compte.get(mieux.element) ?? 0) ? s : mieux)).id;
}

/** L'arbitre range le deck d'une invitation en une seule liste : les trente
 * cartes, puis la Structure choisie. */
export function rpgSeparerStructure(liste = []) {
  return { cardIds: liste.filter((id) => !estStructure(id)), structure: liste.find(estStructure) ?? null };
}

/** Le bonus reste sur la fiche, pas sur la Structure comme un ancien Site. */
export function rpgBonusStructure(entite) {
  return rpgNiveauStructure(entite) === rpgNiveauMaxStructure(entite) && !entite?.silence && entite?.pv > 0
    ? rpgFaveurStructure(duelCardById(entite.carteId)) : null;
}

/** La carte telle qu'elle se lit à son niveau : l'or reçu par tour, revenu fixe compris. */
export function rpgCarteAuNiveau(carte, entite) {
  const niveau = carte?.structure ? rpgNiveauStructure(entite) : 0;
  const bonus = rpgFaveurStructure(carte)?.texte;
  const maximum = rpgNiveauMaxStructure(carte);
  return niveau > 1 ? { ...carte, text: `Au début de votre tour : gagnez ${rpgOrParTour(niveau, carte)} or.`
    + (bonus ? ` ${niveau === maximum ? 'Bonus continu' : `NIV.${maximum}`} — ${bonus}` : '') } : carte;
}
