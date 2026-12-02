/**
 * Le pas de côté de l'IA — le **déplacement latéral**.
 *
 * Chaque créature peut glisser d'une case sur sa ligne, une fois par tour,
 * sans perdre son attaque (`rpgDeplacerCreatureLateralement`). Le joueur le
 * fait à la main ; le sorcier doit savoir le faire aussi, sinon il reste figé
 * dans la colonne où il a été posé pendant que le plateau bouge autour de lui.
 *
 * ## Ce que l'IA cherche
 *
 * Un pas de côté ne sert qu'à deux choses, et les deux se lisent dans la
 * portée :
 *
 * 1. **Atteindre ce qu'elle ne touche pas** — une mêlée ne frappe que sa
 *    colonne et ses diagonales ; changer de colonne ouvre d'autres proies, ou
 *    libère la frappe directe qu'un écran lui fermait.
 * 2. **Échapper à un Défenseur** — un Défenseur impose sa cible à toute
 *    créature adverse de sa colonne et des deux voisines
 *    (`rpgDefenseursPrioritairesClassique`). S'écarter de deux colonnes rend
 *    la liberté de choisir, et souvent celle de passer au visage.
 *
 * ## La règle
 *
 * Pour chaque créature, on mesure la meilleure frappe disponible **ici**, puis
 * la meilleure frappe disponible **une case à gauche** et **une case à
 * droite**. On ne bouge que si l'une des deux est *strictement* meilleure : à
 * égalité, rester en place est plus sûr — un pas de côté inutile expose la
 * créature et brouille la lecture du joueur.
 *
 * La mesure est celle du choix d'attaque lui-même
 * (`scoreFrappeIndividuelle`, `scoreFrappeDirecteIndividuelle`) : l'IA ne se
 * déplace donc jamais vers une case d'où elle refuserait ensuite de frapper.
 *
 * ## Qui ne bouge jamais
 *
 * Un Site, un Défenseur (il tient sa ligne), une créature qui ne peut pas
 * attaquer, celle qui a préparé son œil de contre ou sa défense, et bien sûr
 * celle qui est gelée ou a déjà glissé ce tour. Sans force d'attaque, un pas
 * de côté ne rapporte rien non plus : on ne bouge pas pour bouger.
 */

import { campAdverse } from './rpgChamp.js';
import { duelCardById } from './rpgCards.js';
import {
  rpgCiblesIndividuellesClassique,
  scoreFrappeDirecteIndividuelle,
  scoreFrappeIndividuelle,
} from './rpgCombatIndividuelClassique.js';
import { estDefenseur } from './rpgDefenseur.js';
import { rpgCaseLateraleLibre, rpgDeplacerCreatureLateralement } from './rpgDuel.js';

const creature = (entite) => Boolean(entite && duelCardById(entite.carteId)
  && duelCardById(entite.carteId).kind !== 'site');

/** Cette créature a-t-elle un pas de côté à jouer ? La légalité vient du
 * moteur (`rpgCaseLateraleLibre`) : l'IA n'envisage jamais un pas refusé. */
function peutFaireUnPas(duel, cote, entite) {
  const carte = duelCardById(entite?.carteId);
  if (!creature(entite) || estDefenseur(entite) || entite.mur || carte?.nePeutPasAttaquer) return false;
  if (entite.contrePrepare || entite.defensePreparee) return false;
  if ((entite.empecheAttaqueToursRestants ?? 0) > 0) return false;
  // Sans force, un pas de côté ne rapporte rien : ni dégâts, ni mise à mort.
  if (!(Number(entite.atk) > 0)) return false;
  return rpgCaseLateraleLibre(duel, cote, entite, -1) !== null
    || rpgCaseLateraleLibre(duel, cote, entite, 1) !== null;
}

/** Le même duel avec cette créature posée ailleurs : une vue jetable qui sert
 * seulement à relire la portée, sans toucher au duel affiché. */
function vueAvecDeplacement(duel, cote, entite, caseCible) {
  const sonde = { ...entite, emplacement: caseCible };
  return {
    ...duel,
    [cote]: { ...duel[cote], creatures: duel[cote].creatures.map((e) => (e.id === entite.id ? sonde : e)) },
  };
}

/** La meilleure frappe que cette créature peut déclarer depuis la case où elle
 * se trouve : le visage adverse si le passage est ouvert, sinon sa meilleure
 * proie. Zéro quand rien n'est atteignable. */
function meilleureFrappe(duel, cote, entite) {
  const adversaire = campAdverse(cote);
  const { cibles, directe } = rpgCiblesIndividuellesClassique(duel, cote, entite.id);
  let meilleur = directe ? scoreFrappeDirecteIndividuelle(duel, cote, entite) : 0;
  for (const cibleId of cibles) {
    const cible = duel[adversaire].creatures.find((e) => e.id === cibleId);
    if (!cible) continue;
    // La meute n'est pas comptée ici : la question est « que vaut cette case
    // pour cette créature », pas « que vaut le tour entier du camp ».
    const score = scoreFrappeIndividuelle(duel, cote, entite, cible);
    if (score > meilleur) meilleur = score;
  }
  return meilleur;
}

/**
 * Le pas de côté que l'IA choisit pour cette créature, ou `null` si elle reste
 * où elle est. Rend `{ direction, caseCible, gain }`, `gain` étant l'écart de
 * valeur de frappe entre la nouvelle case et l'ancienne.
 */
export function choixDeplacementLateralIA(duel, cote, entite) {
  if (!peutFaireUnPas(duel, cote, entite)) return null;
  const surPlace = meilleureFrappe(duel, cote, entite);
  let retenu = null;
  for (const direction of [-1, 1]) {
    const caseCible = rpgCaseLateraleLibre(duel, cote, entite, direction);
    if (caseCible === null) continue;
    const sonde = { ...entite, emplacement: caseCible };
    const gain = meilleureFrappe(vueAvecDeplacement(duel, cote, entite, caseCible), cote, sonde) - surPlace;
    if (gain > 0 && (!retenu || gain > retenu.gain)) retenu = { direction, caseCible, gain };
  }
  return retenu;
}

/** Ce camp a-t-il encore une créature qui gagnerait à glisser d'une case ? La
 * question se pose sans rien déplacer : l'écran l'interroge avant d'ouvrir sa
 * file de pas. */
export function rpgIADeplacementLateralEnAttente(duel, cote) {
  return (duel?.[cote]?.creatures ?? []).some((entite) => Boolean(choixDeplacementLateralIA(duel, cote, entite)));
}

/** Fait glisser **une** créature de ce camp — celle dont le pas rapporte le
 * plus. Rend `{ entiteId, direction }`, ou `null` quand plus rien ne bouge.
 *
 * L'écran enchaîne ces pas un par un (`RpgDuelPage`) : le joueur voit chaque
 * créature glisser avant que la suivante ne parte. Chaque pas marque
 * `deplacementLateralUtilise`, donc la file s'arrête d'elle-même. */
export function rpgIADeplacerLateralementUneCreature(duel, cote) {
  if (!duel || duel.tour !== cote) return null;
  let meilleur = null;
  for (const entite of [...(duel[cote]?.creatures ?? [])]) {
    const choix = choixDeplacementLateralIA(duel, cote, entite);
    if (choix && (!meilleur || choix.gain > meilleur.choix.gain)) meilleur = { entite, choix };
  }
  if (!meilleur) return null;
  const { entite, choix } = meilleur;
  if (!rpgDeplacerCreatureLateralement(duel, cote, entite.id, choix.direction)) return null;
  return { entiteId: entite.id, direction: choix.direction };
}
