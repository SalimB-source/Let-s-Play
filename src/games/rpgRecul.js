import { casesEmpreinte, largeurEntite } from './rpgEmpreinteBase.js';
/**
 * Anciennes fonctions de recul conservées pour la compatibilité des outils et
 * des sauvegardes. Le jeu ne les déclenche plus lors des attaques ou poses ;
 * la lecture d'occupation ci-dessous continue à voir les anciens envahisseurs.
 */

import {
  RPG_RANGEE_JOUEUR_FOND, RPG_RANGEE_SORCIER_FOND,
  caseLocale, positionDe,
} from './rpgChamp.js';
import { champMax, ligneDeCase, lignesActives, RPG_LIGNE_FOND } from './rpgLignes.js';

/** Une case de recul. */
export const RPG_RECUL_CASES = 0;

/** La rangée du bout du plateau pour ce camp : celle qui touche le sorcier
 *  adverse. Le joueur le frappe depuis le fond du sorcier, le sorcier depuis
 *  le nôtre. */
export function rangeeDuBout(cote) {
  return cote === 'joueur' ? RPG_RANGEE_SORCIER_FOND : RPG_RANGEE_JOUEUR_FOND;
}

/** Le sens du recul : on s'éloigne du sorcier que l'on vient de frapper — et
 *  un envahisseur poussé retourne vers son propre camp, dans le même sens. */
export function sensDuRecul(cote) {
  return cote === 'joueur' ? 1 : -1;
}

/** Cette créature se tient-elle sur le bout du plateau, face au sorcier
 *  adverse ? */
export function rpgAuBoutDuPlateau(duel, cote, entite) {
  if (!entite || !lignesActives(duel) || duel?.moba) return false;
  const position = positionDe(entite, cote);
  return Boolean(position) && position.rangee === rangeeDuBout(cote);
}

/** Qui tient quelle case des rangées de `cote` — les deux camps confondus,
 *  indexés par la case **locale** de ce camp. Une chaîne traverse les deux
 *  propriétaires sans s'en soucier. */
export function rpgOccupationsRangee(duel, cote) {
  const occupations = new Map();
  for (const proprietaire of ['joueur', 'sorcier']) {
    for (const entite of duel?.[proprietaire]?.creatures ?? []) {
      const position = positionDe(entite, proprietaire);
      if (!position) continue;
      for (const caseIndex of casesEmpreinte(position.index, largeurEntite(entite)) ?? [position.index]) {
        const colonne = caseIndex % 4;
        const index = caseLocale(cote, position.rangee, colonne);
        if (index === null) continue;
        occupations.set(index, { entite, cote: proprietaire, rangee: position.rangee, colonne: position.colonne });
      }
    }
  }
  return occupations;
}

/** Les anciennes poussées ne déplacent plus personne, même par appel direct. */
export const rpgReculerApresFrappe = () => ({ ok: false, raison: 'deplacements-retires', reculs: [] });
export const rpgPousserEnvahisseur = () => ({ ok: false, raison: 'deplacements-retires', reculs: [] });

/** La ligne d'arrivée et ses occupants physiques. La propriété historique
 * `poussable` reste présente pour les appelants, mais vaut toujours false :
 * une invocation ne repousse plus une créature pour occuper sa case. */
export function rpgCasesPose(duel, cote, ligne = RPG_LIGNE_FOND) {
  if (!duel || duel.moba || !lignesActives(duel)) return [];
  const occupations = rpgOccupationsRangee(duel, cote);
  const maximum = champMax(duel);
  const cases = [];
  for (let index = 0; index < maximum; index += 1) {
    // Seules les cases de la ligne d'arrivée sont des cases d'arrivée.
    if (ligneDeCase(index) !== ligne) continue;
    const occupant = occupations.get(index) ?? null;
    if (!occupant) { cases.push({ index, occupant: null, propre: false, poussable: false }); continue; }
    const propre = occupant.cote === cote;
    // La pose ne déplace plus les occupants, y compris dans une ancienne sauvegarde.
    cases.push({ index, occupant: occupant.entite, propre, poussable: false });
  }
  return cases;
}
