/** Géographie de l’expédition, séparée de l’Atlas de Bab El. Les coordonnées
 * normalisées fixent les repères et le trajet sur le fond 4K; la feuille de style
 * recale l’illustration dans son socle sans déplacer ces ancres. */

import { RPG_MONDE_SAUVAGE_TOUR_IDS } from './rpgToursMondeSauvage.js';
export { RPG_MONDE_SAUVAGE_TOUR_IDS };

export const RPG_CARTE_MONDE_SAUVAGE_FICHIER = 'sablier-conquete/carte-monde-sauvage-4k.webp';
export const RPG_CARTE_MONDE_SAUVAGE_REVISION = 'monde-sauvage-4k-v2';
export const RPG_CARTE_MONDE_SAUVAGE_LARGEUR = 3840;
export const RPG_CARTE_MONDE_SAUVAGE_HAUTEUR = 2160;

/** Point d’arrivée à la côte, avant la première tour. */
export const RPG_MONDE_SAUVAGE_DEBARQUEMENT = Object.freeze({
  x: 91.5,
  y: 85.5,
  nom: 'Débarquement',
  region: 'LA CÔTE INCONNUE',
});

/** Haltes par biome : forêt verte, chasseurs, gué, puis haute mer. */
export const RPG_CONQUETE_LIEUX_MONDE_SAUVAGE = Object.freeze({
  'tour-de-la-sylve': Object.freeze({
    x: 34,
    y: 57,
    nom: 'La Sylve',
    region: 'LA FORÊT DES ANCIENS',
    couleur: '#b5d58e',
    type: 'sylve',
  }),
  'tour-des-predateurs': Object.freeze({
    x: 63,
    y: 79,
    nom: 'La Canopée',
    region: 'LA PISTE ROUGE',
    couleur: '#ee9471',
    type: 'predateurs',
  }),
  'tour-des-colosses': Object.freeze({
    x: 48,
    y: 67,
    nom: 'Les Colosses',
    region: 'LES EAUX INTÉRIEURES',
    couleur: '#8dd0c3',
    type: 'colosses',
  }),
  'tour-des-marees': Object.freeze({
    x: 87,
    y: 65,
    nom: 'Les Marées',
    region: 'LE SANCTUAIRE DU LARGE',
    couleur: '#73d8e0',
    type: 'marees',
  }),
});

export const RPG_MONDE_SAUVAGE_TRAJET = Object.freeze([
  RPG_MONDE_SAUVAGE_DEBARQUEMENT,
  ...RPG_MONDE_SAUVAGE_TOUR_IDS.map((tourId) => RPG_CONQUETE_LIEUX_MONDE_SAUVAGE[tourId]),
]);

/** Courbe normalisée entre deux jalons successifs. Chaque arrivée devient le
 * départ exact du segment suivant, de la côte au gué, puis vers le large. */
export function cheminMondeSauvage(depart, arrivee) {
  if (!depart || !arrivee) return '';
  const milieuX = (depart.x + arrivee.x) / 2;
  return `M ${depart.x} ${depart.y} C ${milieuX} ${depart.y}, ${milieuX} ${arrivee.y}, ${arrivee.x} ${arrivee.y}`;
}

export const RPG_MONDE_SAUVAGE_SEGMENTS = Object.freeze(
  RPG_MONDE_SAUVAGE_TRAJET.slice(1).map((arrivee, index) => Object.freeze({
    id: index === 0 ? 'debarquement' : RPG_MONDE_SAUVAGE_TOUR_IDS[index - 1],
    vers: RPG_MONDE_SAUVAGE_TOUR_IDS[index],
    depart: RPG_MONDE_SAUVAGE_TRAJET[index],
    arrivee,
  })),
);
