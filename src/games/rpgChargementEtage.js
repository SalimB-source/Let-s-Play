import { cardArt, cardArtPaysage } from './rpgCardArt.js';
import { illustrationEtageTour } from './rpgEtageMiniature.js';
import { personnageEtage, portraitHistoire, RPG_STORY_OPPONENT_PORTRAITS } from './rpgStoryCast.js';

const ETAGE_ART_BASE_URL = import.meta.env?.BASE_URL ?? '/';

/** Sources panoramiques d’identité des étages, utilisées sur les fonds plein écran
 * du chargement et des dialogues. Les portraits de l’atelier de deck et leurs
 * sélections ne sont pas concernés.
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

/** Panoramas historiques en 2,35:1 recomposés en 16:9 sans couper leur scène. */
export const RPG_ETAGES_ILLUSTRATIONS_PANORAMIQUES_RECOMPOSEES = Object.freeze([
  'tin-hinan-des-pistes',
  'leviathan',
  'valkyrie-des-glaces',
  'pere-des-corbeaux',
  'daimyo-du-soleil-rouge',
  'maitre-des-corbeaux',
  'dame-aux-ailes-d-or',
  'kagutsuchi-flamme-originelle',
  'jormungandr',
  'passeur-au-masque-de-chacal',
]);
const ETAGES_PANORAMIQUES_RECOMPOSEES = new Set(RPG_ETAGES_ILLUSTRATIONS_PANORAMIQUES_RECOMPOSEES);

/** Les gardiens sauvages gardent leur portrait vertical sur mobile ;
 * chargement et dialogues plein écran utilisent une peinture panoramique
 * originale, recomposée pour chaque étage (révision v2).
 */
export const RPG_ETAGES_SAUVAGES_ILLUSTRATIONS_PANORAMIQUES = Object.freeze([
  'sylve-1', 'sylve-2', 'sylve-3',
  'predateurs-1', 'predateurs-2', 'predateurs-3',
  'colosses-1', 'colosses-2', 'colosses-3',
  'marees-1', 'marees-2', 'marees-3',
]);
const ETAGES_SAUVAGES_PANORAMIQUES = new Set(RPG_ETAGES_SAUVAGES_ILLUSTRATIONS_PANORAMIQUES);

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

/** Composition 16:9 plein écran (chargement et dialogue de préparation) :
 * le gardien de cet étage, jamais une illustration générique partagée par sa tour.
 */
export function illustrationEcranChargementEtage(etage) {
  const illustration = illustrationChargementEtage(etage);
  if (ETAGES_SAUVAGES_PANORAMIQUES.has(etage?.id)) {
    const revision = etage.id.startsWith('marees-') ? 'marees-mutantes-16-9-v2' : 'monde-sauvage-16-9-v2';
    return `${ETAGE_ART_BASE_URL}sablier-conquete/tours/chargement-16-9/${etage.id}.jpg?v=${revision}`;
  }
  const fichier = typeof illustration === 'string'
    ? illustration.split(/[?#]/, 1)[0].split('/').at(-1)
    : '';
  const identifiant = fichier.replace(/\.(?:jpe?g|png|webp)$/i, '');
  if (ETAGES_PANORAMIQUES_RECOMPOSEES.has(identifiant)) {
    return `${ETAGE_ART_BASE_URL}cards/landscape/chargement-16-9/${identifiant}.jpg?v=chargement-16-9-v1`;
  }
  return illustration;
}

/** Où se tient le gardien dans son panorama (0 = bord gauche, 1 = bord droit).
 * Absent d'ici, il est au milieu de la peinture. */
const REGARD_PANORAMA = Object.freeze({
  'listes-3': .62, 'souk-4': .66, 'sables-1': .58, 'fjord-4': .48, 'corsaires-3': .64, 'soleil-4': .56, 'souverains-6': .56,
  'necropole-3': .5, 'sablier-4': .55, 'souverains-2': .55, 'corbeau-2': .46,
  'sylve-1': .23, 'sylve-2': .74, 'predateurs-1': .36, 'predateurs-2': .78, 'predateurs-3': .74,
  'colosses-1': .54, 'colosses-2': .7, 'colosses-3': .6,
});
export const ZOOM_FACE_A_FACE = 1.2;

/** Le décalage du panorama, en fraction de sa largeur, qui amène le gardien
 * dans la moitié droite. Le bord droit de l'écran reste toujours couvert. */
export function decalageFaceAFace(etageId) {
  const regard = REGARD_PANORAMA[etageId] ?? .5;
  const marge = (ZOOM_FACE_A_FACE - 1) / 2;
  const voulu = .72 - (.5 + (regard - .5) * ZOOM_FACE_A_FACE);
  return Math.round(Math.max(-marge, Math.min(.5, voulu)) * 1000) / 1000;
}

export function conseilChargementEtage(etageId) {
  const graine = [...String(etageId ?? '')].reduce((total, lettre) => total + lettre.codePointAt(0), 0);
  return RPG_CONSEILS_ETAGE[graine % RPG_CONSEILS_ETAGE.length];
}
