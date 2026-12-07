import { casesEmpreinte, largeurCarteDuel, largeurEntite } from './rpgEmpreinteBase.js';
import { peutViserEnCombat, possedeClairvoyance } from './rpgClairvoyance.js';
/**
 * Le Sablier — les **deux lignes** du champ de bataille.
 *
 * Le champ de quatre places devient un champ de **deux lignes de quatre cases** :
 * une ligne de **front**, face à l'adversaire, et une ligne du **fond**,
 * derrière elle. La ligne n'est pas un choix : elle vient de la **carte**.
 *
 * - une créature **À distance** (`carte.distance`) se tient au fond ;
 * - une créature à l'**Attaque ciblée** (`coupRapide`) aussi : frapper sans
 *   recevoir de coup en retour, c'est frapper de loin — Salem, Fériel,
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
 * **Tant qu'une créature accessible tient le front, le fond est hors de portée**
 * des attaques ordinaires. En duel individuel classique, l’appelant ne fournit
 * que les créatures de la colonne de l’attaquant. Une infiltrée qu'on ne peut pas viser ne protège
 * pas le fond : sinon il serait impossible de dégager la ligne. Avec
 * Clairvoyance ou Infiltration, elle est visible et fait à nouveau écran.
 * **Envol** et l'**Attaque ciblée** (`coupRapide`) passent la ligne. L'Infiltration ignore
 * la priorité des Défenseurs, mais ne donne pas de portée supplémentaire.
 *
 * Le **Défenseur** attire les attaques accessibles depuis sa ligne — les
 * deux règles se composent, le filtre de
 * ligne s'applique **avant** la priorité des Défenseurs (voir
 * `rpgCiblesIndividuellesClassique`).
 *
 * ## Ce que la règle ne fait pas
 *
 * - **Les sorts ne sont pas concernés** : une magie garde toutes ses cibles.
 *   Seules les attaques de créature suivent la ligne, sinon le fond serait
 *   invulnérable.
 * - **Front tombé, plus de protection** : dès qu'aucune créature ne tient le
 *   front, le fond redevient une cible ordinaire. C'est ce qui empêche la
 *   règle de figer une partie — un camp réduit à ses archers reste attaquable.
 * - **Hors duel à lignes** (`duel.lignes !== true`) : aucune créature n'a de
 *   case de fond, `ligneDe` rend toujours `front`, et le filtre ne retire rien.
 *   Les modes historiques, le MOBA et les parties sauvegardées d'avant les
 *   lignes gardent donc exactement leur comportement.
 *
 * ## La géométrie
 *
 * Une seule source de vérité : la **case** de la créature (`entite.emplacement`,
 * 0 à 7, comme avant mais sur huit places). Les cases 0 à 3 sont le front, les
 * cases 4 à 7 le fond. Rien d'autre n'est stocké : une créature déplacée de
 * ligne change de case, et une sauvegarde relue retrouve sa ligne toute seule.
 */

import { campDeLaCreature } from './rpgChamp.js';
import { attaqueDirectePermise, estDefenseur, defenseurImposePriorite } from './rpgDefenseur.js';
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
 * carte le dit, sans temps de mise en place. Le pas reste possible ensuite
 * (`rpgMouvement.js`) : un tireur peut monter au front, un corps à corps
 * reculer au fond, et le Défenseur ne quitte jamais son camp.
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

/** Une créature vivante tient-elle le front de ce camp ? */
export function frontTient(creatures = []) {
  return creatures.some((entite) => ligneDe(entite) === RPG_LIGNE_FRONT);
}

/** Cette cible est-elle abritée derrière la ligne de son camp, pour cet
 *  attaquant-là ? Une infiltrée invisible ne fait pas écran : on ne peut
 *  pas la combattre pour dégager le fond. Clairvoyance (ou Infiltration)
 *  la rend visible et rétablit sa protection. Envol et l’Attaque ciblée
 *  passent au-dessus de cette ligne. */
export function ligneProtege(attaquant, cible, creaturesCible = []) {
  if (ligneDe(cible) !== RPG_LIGNE_FOND) return false;
  if (attaquant?.coupRapide || attaquant?.envol) return false;
  return creaturesCible.some((entite) => ligneDe(entite) === RPG_LIGNE_FRONT
    && peutViserEnCombat(attaquant, entite) && (attaquant?.envol || attaquant?.distance || !entite?.envol));
}

/** Les cibles que cet attaquant peut réellement désigner, une fois le fond
 *  retiré. En duel individuel, les listes sont déjà limitées à la colonne
 *  et aux créatures accessibles. L'ordre des cibles survivantes est conservé : les appelants
 *  gardent leurs priorités (Défenseur, voie du MOBA, protection d'élément). */
export function filtreLigne(attaquant, creaturesCible = [], cibles = []) {
  if (!frontTient(creaturesCible)) return cibles;
  return cibles.filter((cible) => !ligneProtege(attaquant, cible, creaturesCible));
}

/**
 * Le **sorcier adverse** se frappe **à portée**, comme une créature.
 *
 * L'attaque directe — celle qui frappe le sorcier lui-même plutôt qu'une
 * créature — garde ses conditions de base (`attaqueDirectePermise` : plus rien
 * à frapper, envol sans Défenseur, infiltration seule). Les lignes y ajoutent
 * une règle de **portée** : le sorcier se tient derrière le fond de son camp,
 * et ce qui le protège dépend de la nature de l'attaquant.
 *
 * - **Envol** survole ces écrans, sous réserve de Défenseur et Clairvoyance ;
 * - une **mêlée au sol** ne le frappe pas tant qu'un **tireur** adverse se tient
 *   derrière — le tireur au sol couvre le sorcier, même s'il y a une volante
 *   devant. Un tireur volant ne couvre pas contre une mêlée au sol : elle ne
 *   peut pas le viser ;
 * - un **tireur** sans Attaque ciblée ne le frappe pas tant que des **mêlées**
 *   au sol font écran en face ;
 * - l'**Attaque ciblée** choisit sa cible : elle passe les lignes, mais une
 *   volante ou un Défenseur adverse attire toujours les coups.
 *
 * « Tireur » se lit comme partout ailleurs (`porteeDe`, `ligneObligee`) :
 * marqué « À distance » **ou** porteur de l'Attaque ciblée — Salem et Fériel
 * tirent sans le mot-clé « À distance », et couvrent leur sorcier comme les
 * autres tireurs, dont la Chevalière à l’arbalète.
 *
 * Hors des lignes (`duel.lignes !== true`) ou au MOBA (qui a des voies, pas de
 * front ni de fond), la fonction rend exactement ce que rendait
 * `attaqueDirectePermise`.
 */
const estTireur = (entite) => Boolean(entite?.distance || entite?.coupRapide);

// `cote` fait partie de la signature des appelants : la couverture se lit sur
// les créatures adverses reçues, pas sur le camp.
export function attaqueDirecteSurLesLignes(duel, attaquant, creaturesAdverses = [], ciblesAtteignables = null, cote = null) {
  if (estDefenseur(attaquant)) return false;
  const adverses = (creaturesAdverses ?? []).filter(Boolean);
  const contexte = { duel, cote: cote === 'joueur' ? 'sorcier' : cote === 'sorcier' ? 'joueur' : null };
  const defenseurPrioritaire = (e) => defenseurImposePriorite(e, adverses, contexte);
  if (!lignesActives(duel) || duel?.moba) return attaqueDirectePermise(attaquant, adverses, ciblesAtteignables, contexte);
  if (attaquant?.envol && adverses.some(possedeClairvoyance)) return false;
  if (attaquant?.coupRapide) {
    const atteignables = Array.isArray(ciblesAtteignables) ? ciblesAtteignables : adverses;
    return !(atteignables.length && adverses.some(defenseurPrioritaire));
  }
  if (!attaqueDirectePermise(attaquant, adverses, ciblesAtteignables, contexte)) return false;
  // Envol survole les écrans du front et du fond. Défenseur et Clairvoyance
  // ont déjà été vérifiés : un tireur ordinaire ne couvre pas le sorcier.
  if (attaquant?.envol) return true;
  // À distance : les mêlées au sol font écran au sorcier. Une mêlée volante ne
  // fait pas écran — elle ne couvre pas le sol. Les cibles atteignables
  // restent soumises aux conditions de frappe directe, plus haut.
  if (estTireur(attaquant)) return !adverses.some((entite) => peutViserEnCombat(attaquant, entite) && !estTireur(entite) && !entite.envol);
  // Mêlée : un tireur au sol protège le sorcier, même derrière une volante.
  // Mais une mêlée terrestre ne peut pas viser un tireur volant : lui seul
  // ne doit pas empêcher la frappe directe. Les volantes sont traitées plus haut.
  return !adverses.some((entite) => peutViserEnCombat(attaquant, entite) && estTireur(entite) && (attaquant?.envol || !entite.envol));
}

/** Le nombre de cases du champ de ce duel : huit quand les lignes sont
 *  ouvertes, quatre sinon. Une seule question à poser partout où le moteur
 *  compte les places. */
export function champMax(duel) {
  return lignesActives(duel) ? RPG_LIGNES_CHAMP_MAX : RPG_LIGNES_CASES;
}

/** L'ordonnée d'une case pour les règles de **voisinage** (auras de Tarek,
 *  liens, adjacence) : les deux lignes sont deux rangées séparées, donc la
 *  case 3 (bout du front) et la case 4 (début du fond) ne sont pas voisines,
 *  alors qu'elles se suivent dans la numérotation. */
export function positionDeCase(index) {
  const ligne = ligneDeCase(index);
  const colonne = ligne === RPG_LIGNE_FOND ? index - RPG_LIGNES_CASES : index;
  return ligne === RPG_LIGNE_FOND ? 100 + colonne : colonne;
}
