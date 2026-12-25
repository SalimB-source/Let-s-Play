/** Les Structures évolutives : le cœur de l'économie du duel.
 *
 * Le revenu de base reste à 1 or par tour. Chaque camp commence avec la
 * Structure de son deck au niveau 1, éteinte : elle ne produit rien. Il paie pour
 * la faire monter : chaque niveau gagné augmente l'or par tour (`RPG_STRUCTURE_OR`)
 * et le bonus de ses créatures (`site.effetsParNiveau`).
 *
 * Elle vit dans `camp.structure`, jamais parmi `camp.creatures` : aucune
 * attaque, aucun sort ni aucun effet ne peut l'atteindre. L'état tient dans
 * `duel.structuresEvolutives` (posé par la fabrique : les leçons gardent le
 * revenu par paliers), `structure.niveauStructure` et `camp.structureAmelioree`. */
import { duelCardById } from './rpgCards.js';
import { RPG_STRUCTURES } from './rpgStructures.js';

export const RPG_STRUCTURE_NIVEAU_MAX = 6;
/** Prix du passage au niveau indiqué. Chaque niveau coûte plus que le précédent : en
 * épargnant tout, les niveaux 2 à 6 arrivent aux tours 1, 3, 5, 7 et 9. */
export const RPG_STRUCTURE_PRIX = Object.freeze({ 2: 1, 3: 3, 4: 5, 5: 8, 6: 12 });
/** Or produit chaque tour par la Structure au niveau indiqué. */
export const RPG_STRUCTURE_OR = Object.freeze({ 1: 0, 2: 1, 3: 2, 4: 4, 5: 6, 6: 8 });

export const structuresEvolutives = (duel) => Boolean(duel?.structuresEvolutives);

/** Niveau d'une Structure posée ; 0 pour toute autre carte. */
export function rpgNiveauStructure(entite) {
  if (!duelCardById(entite?.carteId)?.structure) return 0;
  return Math.max(1, Math.min(RPG_STRUCTURE_NIVEAU_MAX, Math.trunc(Number(entite.niveauStructure) || 1)));
}

/** Or produit chaque tour à un niveau donné, en plus du revenu de base. */
export const rpgOrDuNiveau = (niveau) => RPG_STRUCTURE_OR[niveau] ?? 0;

/** Prix de la prochaine amélioration, ou null au niveau maximal. */
export function rpgPrixAmelioration(entite) {
  const niveau = rpgNiveauStructure(entite);
  return niveau ? RPG_STRUCTURE_PRIX[niveau + 1] ?? null : null;
}

export const estStructure = (id) => Boolean(duelCardById(id)?.structure);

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

/** L'arbitre range le deck d'une invitation en une seule liste : les vingt
 * cartes, puis la Structure choisie. */
export function rpgSeparerStructure(liste = []) {
  return { cardIds: liste.filter((id) => !estStructure(id)), structure: liste.find(estStructure) ?? null };
}

/** Effets de présence d'une Structure à son niveau ; ceux du Site sinon. */
export function rpgEffetsSite(carte, entite) {
  return carte?.site?.effetsParNiveau?.[rpgNiveauStructure(entite) - 1] ?? carte?.site?.effets ?? [];
}

/** La carte telle qu'elle se lit à son niveau : bonus du niveau et or produit. */
export function rpgCarteAuNiveau(carte, entite) {
  const niveau = carte?.structure ? rpgNiveauStructure(entite) : 0;
  return niveau > 1 ? { ...carte, text: `Au début de votre tour : gagnez ${rpgOrDuNiveau(niveau)} or. ${carte.textesParNiveau?.[niveau - 1] ?? carte.text}` } : carte;
}
