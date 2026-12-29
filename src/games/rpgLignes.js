import { casesEmpreinte, largeurCarteDuel, largeurEntite } from './rpgEmpreinteBase.js';
/**
 * Le Sablier — les **deux lignes** du champ de bataille.
 *
 * Le champ de quatre places devient un champ de **deux lignes de quatre cases** :
 * une ligne de **front**, face à l'adversaire, et une ligne du **fond**,
 * derrière elle. La ligne n'est pas un choix : elle vient de la **carte**.
 *
 * - une créature **À distance** (`carte.distance`) se tient au fond ;
 * - une créature à l'**Attaque ciblée** (`coupRapide`) aussi : frapper sans
 *   recevoir de coup en retour, c'est frapper de loin — Fériel,
 *   l'Ifrit al-Ahmar et les autres tireurs se rangent donc derrière ;
 * - les autres — les corps à corps — tiennent le front ;
 * - **Défenseur** ne change pas la ligne de pose : un Défenseur à distance
 *   arrive au fond, un Défenseur de mêlée au front.
 *
 * `poserCarte(…, emplacement)` peut encore désigner une case précise (glisser
 * une carte sur une case, raccourci) : la case est refusée si elle n'est pas
 * dans la ligne de la carte, et la pose se rabat alors sur la première case
 * libre de cette ligne (`caseParDefaut`).
 *
 * ## La règle
 *
 * Les lignes rangent les créatures, elles ne les protègent pas : une mêlée au
 * front ne couvre ni une créature du fond, ni son sorcier. Seuls les
 * **Défenseurs** arrêtent les attaques, où qu'ils se tiennent (voir
 * `choixAttaque` dans `rpgDefenseur.js`).
 *
 * Les sorts et les effets qui désignent une ligne continuent de la lire.
 *
 * ## La géométrie
 *
 * Une seule source de vérité : la **case** de la créature (`entite.emplacement`,
 * 0 à 7, comme avant mais sur huit places). Les cases 0 à 3 sont le front, les
 * cases 4 à 7 le fond. Rien d'autre n'est stocké : une créature déplacée de
 * ligne change de case, et une sauvegarde relue retrouve sa ligne toute seule.
 */

import { duelCardById } from './rpgCards.js';

export const RPG_LIGNE_FRONT = 'front';
export const RPG_LIGNE_FOND = 'fond';
export const RPG_LIGNES = Object.freeze([RPG_LIGNE_FRONT, RPG_LIGNE_FOND]);

/** Quatre cases par ligne (front 0-3, fond 4-7). */
export const RPG_LIGNES_CASES = 4;
/** Les huit cases du champ à deux lignes (front 0-3, fond 4-7). */
export const RPG_LIGNES_CHAMP_MAX = RPG_LIGNES_CASES * 2;

/** Les lignes sont une variante de partie, portée par le duel lui-même —
 *  comme `duel.moba` ou `duel.modeMana`. Sans ce drapeau, tout est en front. */
export function lignesActives(duel) {
  return Boolean(duel?.lignes);
}

/** La ligne d'une case. Hors bornes (sauvegarde retouchée, case inconnue),
 *  la case est traitée comme du front : on ne cache jamais une créature
 *  derrière une protection qu'elle n'a pas. */
export function ligneDeCase(index) {
  return Number.isInteger(index) && index >= RPG_LIGNES_CASES && index < RPG_LIGNES_CHAMP_MAX
    ? RPG_LIGNE_FOND
    : RPG_LIGNE_FRONT;
}

/** La ligne d'une créature — `front` par défaut, y compris pour une entité
 *  sans case (mode historique, jeton pas encore placé). */
export function ligneDe(entite) {
  return ligneDeCase(entite?.emplacement);
}

/** Les cases d'une ligne, dans l'ordre. */
export function casesDeLigne(ligne) {
  const debut = ligne === RPG_LIGNE_FOND ? RPG_LIGNES_CASES : 0;
  return Array.from({ length: RPG_LIGNES_CASES }, (_, index) => debut + index);
}

/**
 * La ligne où **cette** carte entre en jeu : celle que sa fiche porte.
 *
 * Un corps à corps arrive **devant**, une créature « À
 * distance » ou à l'Attaque ciblée **derrière** — le champ se lit comme la
 * carte le dit, sans temps de mise en place. Les créatures conservent leur
 * case après la pose : aucun déplacement ni recul ne la change.
 */
export function ligneDePose(carte) {
  const fiche = typeof carte === 'string' ? duelCardById(carte) : carte;
  return fiche ? ligneObligee(fiche) : RPG_LIGNE_FRONT;
}

/** La ligne d'une carte, telle que sa fiche la décrit : **À distance** et
 *  **Attaque ciblée** derrière, les corps à corps devant, Défenseur compris.
 *  Ce n'est plus une contrainte de pose : c'est le repère de lecture d'une
 *  carte qui n'a pas encore de case (voir `ligneDePose`).
 *
 *  L'**Attaque ciblée** est un tir, pas une mêlée : la créature choisit sa
 *  cible et frappe sans recevoir de coup en retour. Elle se range donc au fond
 *  comme une carte marquée « À distance », sans qu'il faille imprimer les deux
 *  mots-clés sur la même fiche. **Défenseur** ne modifie pas cette ligne. */
export function ligneObligee(carte) {
  return carte?.distance || carte?.coupRapide ? RPG_LIGNE_FOND : RPG_LIGNE_FRONT;
}

/** Une case que cette carte a le droit d'occuper à la pose : sa ligne.
 *  Un **site** ne combat pas : il peut être posé sur n'importe quelle case
 *  libre, front ou fond. Les créatures et héros restent soumises à leur ligne. */
export function caseAutorisee(carte, index) {
  return carte?.kind === 'site' || ligneDeCase(index) === ligneDePose(carte);
}

/**
 * Cette case est-elle **choisissable** à la pose ? Le joueur choisit la
 * colonne, la **ligne est imposée par la carte** : les quatre cases du front
 * s'allument pour un corps à corps, celles du fond pour une
 * créature « À distance » ou à l'Attaque ciblée. L'**Envol** n'y change rien :
 * il décide du passage au-dessus des corps (`rpgCheminLibre`), pas du
 * placement. Un **site** ne combat pas : toutes les cases libres, front ou
 * fond, sont choisissables.
 */
export function caseChoisissable(carte, index) {
  if (!Number.isInteger(index) || index < 0 || index >= RPG_LIGNES_CHAMP_MAX) return false;
  return caseAutorisee(carte, index);
}

/** La ligne que l'interface doit allumer à la pose — ou `null` quand la carte
 *  n'en a pas. Un **site** ne combat pas : les deux lignes s'allument, sinon
 *  `ligneDePose` (qui lit la fiche comme celle d'une créature) renverrait
 *  `front` et le fond resterait éteint alors que le moteur l'accepte. C'est le
 *  pendant, pour l'affichage, de `caseChoisissable`. */
export function ligneChoisissable(carte) {
  const fiche = typeof carte === 'string' ? duelCardById(carte) : carte;
  return fiche?.kind === 'site' ? null : ligneDePose(fiche);
}

/** Les cases encore libres pour cette carte : les places non prises de sa
 *  ligne, les seules où elle entre en jeu. `sansIds` retire des
 *  occupants du calcul — les victimes d'un sacrifice libèrent leur case avant
 *  que la créature n'arrive. */
export function casesLibresPour(camp, carte, maximum = RPG_LIGNES_CHAMP_MAX, sansIds = []) {
  const prises = new Set();
  for (const entite of camp?.creatures ?? []) {
    if (sansIds.includes(entite?.id)) continue;
    const index = entite?.emplacement;
    if (Number.isInteger(index) && index >= 0 && index < maximum) {
      for (const i of (maximum > RPG_LIGNES_CASES ? casesEmpreinte(index, largeurEntite(entite)) : [index]) ?? [index]) prises.add(i);
    }
  }
  const libres = [];
  for (let index = 0; index < maximum; index += 1) {
    const largeur = maximum > RPG_LIGNES_CASES ? largeurCarteDuel({ lignes: true }, carte) : 1;
    const empreinte = maximum > RPG_LIGNES_CASES ? casesEmpreinte(index, largeur) : [index];
    if (empreinte && empreinte.every((i) => !prises.has(i)) && caseChoisissable(carte, index)) libres.push(index);
  }
  return libres;
}

/** La case qu'une créature prend quand personne n'a choisi : la première case
 *  libre **de sa ligne**. `null` quand sa ligne est pleine — la créature
 *  n'entre pas, plutôt que d'aller se cacher derrière la ligne du joueur. */
export function caseParDefaut(carte, libres = []) {
  return libres.find((index) => caseAutorisee(carte, index)) ?? null;
}

/** Le nombre de cases du champ de ce duel : huit quand les lignes sont
 *  ouvertes, quatre sinon. Une seule question à poser partout où le moteur
 *  compte les places. */
export function champMax(duel) {
  return lignesActives(duel) ? RPG_LIGNES_CHAMP_MAX : RPG_LIGNES_CASES;
}

/** Les corps d'un camp : hors des trois voies, un Site ou une Structure vit
 * dans sa réserve latérale et ne prend aucune place de créature. */
export const nombreCorps = (duel, camp) => (duel?.moba ? camp.creatures : camp.creatures.filter((e) => !e.site)).length;

/** L'ordonnée d'une case pour les règles de **voisinage** (auras de Tarek,
 *  liens, adjacence) : les deux lignes sont deux rangées séparées, donc la
 *  case 3 (bout du front) et la case 4 (début du fond) ne sont pas voisines,
 *  alors qu'elles se suivent dans la numérotation. */
export function positionDeCase(index) {
  const ligne = ligneDeCase(index);
  const colonne = ligne === RPG_LIGNE_FOND ? index - RPG_LIGNES_CASES : index;
  return ligne === RPG_LIGNE_FOND ? 100 + colonne : colonne;
}
