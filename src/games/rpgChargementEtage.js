import { cardArt, cardArtPaysage } from './rpgCardArt.js';
import { illustrationEtageTour } from './rpgEtageMiniature.js';
import { personnageEtage, portraitHistoire, RPG_STORY_OPPONENT_PORTRAITS } from './rpgStoryCast.js';

const ETAGE_ART_BASE_URL = import.meta.env?.BASE_URL ?? '/';

/** Fonds panoramiques 16:9 des trois tours sauvages, partagés par leurs étages.
 * Ces fichiers sont dédiés au chargement : les portraits de gardiens et les
 * miniatures des tours restent inchangés dans leurs écrans respectifs.
 */
export const RPG_ETAGES_ILLUSTRATIONS_MONDE_SAUVAGE = Object.freeze({
  'sylve-1': 'tour-de-la-sylve-chargement.jpg',
  'sylve-2': 'tour-de-la-sylve-chargement.jpg',
  'sylve-3': 'tour-de-la-sylve-chargement.jpg',
  'predateurs-1': 'tour-des-predateurs-chargement.jpg',
  'predateurs-2': 'tour-des-predateurs-chargement.jpg',
  'predateurs-3': 'tour-des-predateurs-chargement.jpg',
  'colosses-1': 'tour-des-colosses-chargement.jpg',
  'colosses-2': 'tour-des-colosses-chargement.jpg',
  'colosses-3': 'tour-des-colosses-chargement.jpg',
});

/** Variantes réellement panoramiques réservées à l’écran de chargement d’étage.
 * Les portraits de l’atelier de deck et leurs sélections ne sont pas concernés.
 */
export const RPG_ETAGES_ILLUSTRATIONS_PANORAMIQUES = Object.freeze([
  'guetteur-du-beffroi',
  'scribe-de-la-liste',
  'veilleur-des-citernes',
  'feriel',
  'faiseur-de-passage',
  'amani-des-ksour',
  'djinn-des-braises-voilees',
  'fennec-des-decombres',
  'sahir-des-braises',
  'veilleuse-des-citernes',
  'bakunawa',
  'sonneur-fele',
  'mousse-des-galiotes',
  'negociant-des-ranscons',
  'rais-de-la-galiote',
  'guerrier-au-bouclier-rond',
  'loup-des-neiges',
  'ashigaru-des-braises',
  'samourai-du-torii',
  'ouvrier-du-natron',
  'chacal-du-seuil',
  'celle-qui-pese',
  'corbeau-de-givre',
  'veilleuse-au-corbeau-noir',
  'dame-des-neuf-mondes',
  'rodeur-des-fosses',
  'dame-aux-crocs-longs',
  'ronin-du-soleil-rouge',
  'bou-jeloud',
  'aicha-kandicha',
  'teryel-aux-sept-cornes',
  'l-oublie',
  'salem',
]);
const ETAGES_PANORAMIQUES = new Set(RPG_ETAGES_ILLUSTRATIONS_PANORAMIQUES);

/** Présentation uniquement : le délai ne crée aucun duel et ne donne aucun gain. */
export const RPG_CHARGEMENT_ETAGE_MS = 3000;
export const RPG_CONSEILS_ETAGE = Object.freeze([
  'Votre main peut contenir six cartes au maximum. Gardez de la place pour vos prochaines pioches.',
  'Les armes se commandent depuis le menu d’action de la créature qui les porte.',
  'Une créature étourdie ne peut effectuer aucune action tant que l’étourdissement est actif.',
  'Les Structures ne combattent pas. Améliorez la vôtre pour gagner plus d’or à chaque tour.',
  'Avant d’attaquer, comparez l’attaque, la défense et les capacités des créatures en présence.',
  'Vous pouvez consulter les détails d’une carte pour relire ses capacités avant de prendre votre décision.',
]);

/** Illustration d'identité du gardien, conservée pour les vues récit et duel. */
export function illustrationChargementEtage(etage) {
  const personnage = personnageEtage(etage?.id);
  if (personnage && Object.hasOwn(RPG_STORY_OPPONENT_PORTRAITS, personnage)) {
    return portraitHistoire(personnage, ETAGE_ART_BASE_URL);
  }
  const adversaireId = illustrationEtageTour(etage);
  if (ETAGES_PANORAMIQUES.has(adversaireId)) {
    return `${ETAGE_ART_BASE_URL}cards/landscape/${adversaireId}.jpg?v=etage-panorama-v1`;
  }
  return cardArtPaysage({ carteId: adversaireId }) ?? cardArt(adversaireId);
}

/** Image plein écran du dialogue de préparation ; les autres vues conservent
 * le portrait canonique du gardien via illustrationChargementEtage.
 */
export function illustrationEcranChargementEtage(etage) {
  const panoramaSauvage = RPG_ETAGES_ILLUSTRATIONS_MONDE_SAUVAGE[etage?.id];
  if (panoramaSauvage) {
    return `${ETAGE_ART_BASE_URL}sablier-conquete/tours/${panoramaSauvage}?v=monde-sauvage-16x9-v1`;
  }
  return illustrationChargementEtage(etage);
}

export function conseilChargementEtage(etageId) {
  const graine = [...String(etageId ?? '')].reduce((total, lettre) => total + lettre.codePointAt(0), 0);
  return RPG_CONSEILS_ETAGE[graine % RPG_CONSEILS_ETAGE.length];
}
