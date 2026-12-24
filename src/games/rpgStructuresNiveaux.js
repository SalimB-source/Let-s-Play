/** Les Structures évolutives : le cœur de l'économie du duel.
 *
 * Le revenu de base reste à 1 or par tour. Chaque camp commence avec une
 * Structure de niveau 1 de l'élément de son deck, et paie pour la faire monter :
 * une Structure produit autant d'or par tour que son niveau. Détruite, elle
 * emporte ses niveaux.
 *
 * L'état tient dans `duel.structuresEvolutives` (posé par la fabrique : une
 * partie déjà commencée garde le revenu par paliers), `entite.niveauStructure`
 * et `camp.structureAmelioree`. */
import { duelCardById } from './rpgCards.js';
import { RPG_STRUCTURES } from './rpgStructures.js';

export const RPG_STRUCTURE_NIVEAU_MAX = 3;
/** Prix du passage au niveau indiqué. */
export const RPG_STRUCTURE_PRIX = Object.freeze({ 2: 3, 3: 5 });

export const structuresEvolutives = (duel) => Boolean(duel?.structuresEvolutives);

/** Niveau d'une Structure posée ; 0 pour toute autre carte. */
export function rpgNiveauStructure(entite) {
  if (!duelCardById(entite?.carteId)?.structure) return 0;
  return Math.max(1, Math.min(RPG_STRUCTURE_NIVEAU_MAX, Math.trunc(Number(entite.niveauStructure) || 1)));
}

/** Prix de la prochaine amélioration, ou null au niveau maximal. */
export function rpgPrixAmelioration(entite) {
  const niveau = rpgNiveauStructure(entite);
  return niveau ? RPG_STRUCTURE_PRIX[niveau + 1] ?? null : null;
}

/** La Structure de départ : celle de l'élément le plus présent dans le deck. */
export function rpgStructureDeDepart(deck = [], couleurs = null) {
  const compte = new Map();
  for (const id of deck) {
    const element = duelCardById(id)?.element;
    if (element) compte.set(element, (compte.get(element) ?? 0) + 1);
  }
  const possibles = RPG_STRUCTURES.filter((s) => compte.has(s.element) || couleurs?.includes(s.element));
  return (possibles.length ? possibles : RPG_STRUCTURES)
    .reduce((mieux, s) => ((compte.get(s.element) ?? 0) > (compte.get(mieux.element) ?? 0) ? s : mieux)).id;
}

/** La carte telle qu'elle se lit à son niveau : seul l'or produit change. */
export function rpgCarteAuNiveau(carte, entite) {
  const niveau = carte?.structure ? rpgNiveauStructure(entite) : 0;
  return niveau > 1 ? { ...carte, text: carte.text.replace('gagnez 1 or', `gagnez ${niveau} or`) } : carte;
}
