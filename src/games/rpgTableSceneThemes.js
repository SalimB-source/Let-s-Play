/**
 * Le Sablier — le décor 3D de la table (données pures).
 *
 * La table du duel reste une peinture plein cadre sous des cartes en DOM. Le
 * décor 3D ne remplace ni l'une ni les autres : il **donne du relief à la
 * peinture** (une carte de relief tirée de sa luminance, un bord de table
 * relevé), la **fait vivre** (lumière qui bouge, ombres de nuages, poussière,
 * neige, bulles, braises). La caméra respire doucement, sans suivre la souris.
 * Rien de ce qui se joue n'y est dessiné : les cartes,
 * les compteurs et les commandes restent du HTML, au-dessus.
 *
 * Ce fichier ne dépend ni de Three.js, ni du DOM : le catalogue, les budgets
 * et le déplacement des particules se testent donc sous Node
 * (`tests/rpg-table-3d.test.js`). `rpgTableScene.js` les met en scène.
 *
 * Coordonnées des lumières : `x` et `y` valent ±1 aux bords **visibles** de la
 * table (x vers la droite, y vers le haut) ; `z` est la hauteur au-dessus de
 * la table, en unités de scène (la table fait environ 5 de haut).
 */

import { RPG_PLATEAUX } from './rpgPlateaux.js';

/** Réglage mémorisé sur l'appareil : le décor 3D se coupe depuis la barre du duel. */
export const RPG_TABLE_3D_KEY = 'letsplay_sablier_decor3d_v1';

export function readRpgTable3dPref(storage) {
  try {
    const store = storage ?? (typeof window !== 'undefined' ? window.localStorage : null);
    return store?.getItem(RPG_TABLE_3D_KEY) !== 'off';
  } catch {
    return true;
  }
}

export function writeRpgTable3dPref(value, storage) {
  try {
    const store = storage ?? (typeof window !== 'undefined' ? window.localStorage : null);
    store?.setItem(RPG_TABLE_3D_KEY, value ? 'on' : 'off');
  } catch { /* stockage indisponible */ }
}

/**
 * Le jeu de lumières commun : l'ambiance garde la peinture à sa luminosité
 * d'origine (face à la table, `ambiante + clé ≈ 1`), la clé rasante fait
 * ressortir le relief.
 */
const base = Object.freeze({
  ambient: '#ffffff',
  ambientIntensity: 0.58,
  key: '#fff1d6',
  keyIntensity: 0.52,
  keyDirection: Object.freeze([-0.55, 0.65, 1]),
  relief: 1,
  roughness: 0.85,
  paintZoom: 1,
  lights: Object.freeze([]),
  overlay: null,
  // Les objets 3D posés sur la table, et la peinture « vide » sans eux. Sans
  // objets, c'est la peinture du plateau (`fichier`) qui sert de plan.
  plaque: null,
  objets: Object.freeze([]),
  // Reliefs verticaux ajoutés au-dessus de la peinture, sans remplacer sa texture.
  reliefs: Object.freeze([]),
});

const theme = (overrides) => Object.freeze({
  ...base,
  ...overrides,
  objets: Object.freeze((overrides.objets ?? []).map((objet) => Object.freeze(objet))),
  reliefs: Object.freeze((overrides.reliefs ?? []).map((objet) => Object.freeze(objet))),
});

/**
 * Une particule : `vx`/`vy` en unités de scène par seconde, `sway` l'oscillation
 * latérale, `z` la hauteur moyenne — c'est elle qui crée la parallaxe.
 */
const motes = (options) => Object.freeze({
  count: 60, size: 0.04, opacity: 0.6, vx: 0, vy: 0.03, sway: 0.15, swayHz: 0.25, z: 0.9, zSpread: 0.6, color: '#ffffff', ...options,
});

/**
 * Un lumière ponctuelle animée : `flicker` (0–1) est la variation aléatoire
 * (bougie), `pulse` l'oscillation lente, `orbit` un déplacement circulaire.
 */
const light = (options) => Object.freeze({
  color: '#ffffff', intensity: 3, distance: 6.5, decay: 1.6, x: 0, y: 0, z: 1.2, flicker: 0, pulse: 0, pulseHz: 0.2, orbit: 0, orbitHz: 0.03, jitter: 0, ...options,
});

const TABLE_SCENE_THEMES = {
  // La galaxie au fond d'un puits, vue de dessus : anneau, dalles et ruines en
  // relief modelé, ciel en creux qui brille seul. Vie : `rpgCosmosVivant.js`.
  'galaxie-des-heures': theme({
    ambient: '#e4e8ff', key: '#ffe9cf', keyIntensity: 0.56, ambientIntensity: 0.62,
    keyDirection: [-0.7, 0.75, 1], relief: 0.4, roughness: 0.82,
    cameraFixe: true,
    terrainModele: Object.freeze({ fichier: 'plateau-galaxie-des-heures-relief.png', bas: -0.036, haut: 0.08 }),
    lights: [
      ...[[-0.6, -0.5], [0.71, -0.28], [0.83, 0.24], [-0.67, 0.55]].map(([x, y]) => (
        light({ color: '#5f9dff', intensity: 0.8, distance: 1.8, x, y, z: 0.45, pulse: 0.35, pulseHz: 0.14 }))),
    ],
    particles: motes({ count: 44, color: '#cfdcff', size: 0.02, opacity: 0.45, vx: 0.015, vy: 0.03, sway: 0.12, swayHz: 0.12, z: 0.9, zSpread: 0.7 }),
    overlay: null,
  }),
  'cour-du-fleau': theme({
    ambient: '#e2d6d4', ambientIntensity: 0.57, key: '#e8c7b2', keyIntensity: 0.46,
    relief: 1.15, roughness: 0.92,
    lights: [light({ color: '#a73936', intensity: 1.1, distance: 5, x: 0.65, y: 0.6, z: 1, pulse: 0.12, pulseHz: 0.08 })],
    particles: motes({ count: 32, color: '#a66b57', size: 0.025, opacity: 0.25, vx: 0.03, vy: 0.02 }),
    overlay: null,
  }),
  // La salle haute de la Chambre : bois sombre, astrolabe, quatre bougies.
  // Vue de dessus : astrolabe en gradins et objets du bord en relief modelé.
  // Les anneaux tournent dans `rpgAstrolabeVivant.js`, la caméra reste fixe.
  'table-des-heures': theme({
    ambient: '#fff1dc', key: '#ffe2ba', keyIntensity: 0.5, ambientIntensity: 0.62,
    keyDirection: [-0.6, 0.7, 1], relief: 0.4, roughness: 0.8,
    cameraFixe: true,
    terrainModele: Object.freeze({ fichier: 'plateau-table-des-heures-relief.png', bas: -0.014, haut: 0.085 }),
    lights: [[-0.92, 0.88], [0.94, 0.8], [0.92, -0.84]].map(([x, y]) => (
      light({ color: '#ffb35a', intensity: 1, distance: 3, x, y, z: 0.7, flicker: 0.32, jitter: 0.02 }))),
    particles: motes({ count: 48, color: '#ffd89a', size: 0.026, opacity: 0.45, vy: 0.035, sway: 0.1 }),
    overlay: null,
  }),
  // Le grand désert : soleil rasant, sable soufflé, ombres de nuages.
  'erg-du-sahara': theme({
    key: '#fff0c8', keyIntensity: 0.55, keyDirection: [-0.85, 0.5, 0.9], relief: 1.5, roughness: 0.96,
    // La peinture 4K contient ses accessoires : ne pas réafficher la vieille plaque ni doubler les objets.
    particles: motes({ count: 80, color: '#f6d9a0', size: 0.03, opacity: 0.5, vx: 0.32, vy: 0.012, sway: 0.05, swayHz: 0.6, z: 0.5, zSpread: 0.4 }),
    overlay: { kind: 'ombre', color: '#3a2410', opacity: 0.16, speed: 0.011, scale: 1.6 },
  }),
  // Le lit d'oued : même vent, poussière plus rouge, moins dense.
  'caravane-de-gourara': theme({
    key: '#ffdcb0', keyIntensity: 0.54, keyDirection: [-0.8, 0.55, 0.9], relief: 1.4, roughness: 0.96,
    // La peinture 4K contient ses accessoires : ne pas réafficher la vieille plaque ni doubler les objets.
    particles: motes({ count: 56, color: '#e8b98a', size: 0.03, opacity: 0.45, vx: 0.24, vy: 0.01, sway: 0.05, swayHz: 0.5, z: 0.5, zSpread: 0.4 }),
    overlay: { kind: 'ombre', color: '#3b1d10', opacity: 0.15, speed: 0.009, scale: 1.4 },
  }),
  // La place du Souk, la nuit, vue de dessus : toiles, jarres et caisses sont
  // modelées dans le terrain, la place reste plate, les rigoles sont en creux.
  // La brise, l'eau et les lanternes : `rpgSoukVivant.js`.
  'place-du-souk': theme({
    ambient: '#eaeaff', ambientIntensity: 0.56, key: '#eef0ff', keyIntensity: 0.6,
    keyDirection: [-0.6, 0.64, 0.8], relief: 0.4, roughness: 0.86, cameraFixe: true,
    terrainModele: { fichier: 'plateau-place-du-souk-relief.png', bas: -0.025, haut: 0.085 },
    lights: [
      // Une lampe 3D pour quatre des six lanternes peintes.
      light({ color: '#ffb052', intensity: 0.5, distance: 1.3, x: -0.45, y: 0.68, z: 0.3, flicker: 0.23 }),
      light({ color: '#ffb052', intensity: 0.5, distance: 1.3, x: 0.447, y: 0.69, z: 0.3, flicker: 0.23 }),
      light({ color: '#ffb052', intensity: 0.5, distance: 1.3, x: -0.523, y: -0.26, z: 0.3, flicker: 0.23 }),
      light({ color: '#ffb052', intensity: 0.5, distance: 1.3, x: 0.517, y: -0.28, z: 0.3, flicker: 0.23 }),
    ],
    particles: motes({ count: 48, color: '#ffd7a2', size: 0.022, opacity: 0.42, vx: 0.06, vy: 0.03, sway: 0.12, swayHz: 0.28, z: 0.8, zSpread: 0.55 }),
    overlay: null,
  }),
  // Tipasa, vue de dessus : un promontoire en relief modelé (rochers, colonnes
  // brisées, blocs, braseros ; place plate, mer en creux) entre deux mers. La
  // lumière vient de la droite, comme dans la peinture. Caméra fixe : la houle
  // (calque SVG) reste calée sur l'eau peinte.
  'ruines-de-tipaza': theme({
    ambient: '#fff4e4', key: '#ffeccb', keyIntensity: 0.55, ambientIntensity: 0.59,
    keyDirection: [0.8, 0.42, 1], relief: 0.4, roughness: 0.88,
    cameraFixe: true,
    terrainModele: Object.freeze({ fichier: 'plateau-ruines-de-tipaza-relief.png', bas: -0.036, haut: 0.085 }),
    lights: [[0.4, 0.82], [-0.56, 0.13], [-0.42, -0.7], [0.41, -0.7]].map(([x, y]) => (
      light({ color: '#ff9f45', intensity: 0.8, distance: 2.4, x, y, z: 0.6, flicker: 0.34, jitter: 0.016 }))),
    particles: motes({ count: 40, color: '#f1ead8', size: 0.024, opacity: 0.42, vx: 0.1, vy: 0.03, sway: 0.12, swayHz: 0.3 }),
    overlay: null,
  }),
  // Le village viking : vu strictement de dessus, place élargie, sous la neige qui tombe, la grande
  // place dégagée au milieu et les deux braseros enflammés en bas à droite.
  // Les maisons longues et la halle du Jarl prennent du volume en 3D.
  // Les autres accessoires restent peints, et la place centrale reste libre.
  'village-viking': theme({
    ambient: '#eaf2ff', ambientIntensity: 0.52, key: '#fff0d8', keyIntensity: 0.66, keyDirection: [-0.62, 0.76, 1], relief: 1.42, roughness: 0.72,
    lights: [
      light({ color: '#ff9e42', intensity: 2.1, distance: 3.8, x: 0.78, y: -0.60, z: 0.75, flicker: 0.28 }),
      light({ color: '#ff9e42', intensity: 2.1, distance: 3.8, x: 0.68, y: -0.79, z: 0.75, flicker: 0.28 }),
    ],
    particles: motes({ count: 125, color: '#ffffff', size: 0.032, opacity: 0.86, vx: 0.055, vy: -0.19, sway: 0.22, swayHz: 0.34, z: 1.25, zSpread: 0.95 }),
    overlay: { kind: 'nuages', color: '#0b1728', opacity: 0.36, speed: 0.06, scale: 1.5 },
  }),
  // La lice des clans : pierre froide, lumière de ciel couvert et givre au vent.
  // Sans braseros ni flammes ; plumes et étincelles restent animées par leurs
  // calques 2D, même sur les tables partagées et sans WebGL.
  'champ-de-bataille-viking': theme({
    ambient: '#dce9f5', ambientIntensity: 0.57, key: '#d2e5f7', keyIntensity: 0.47,
    keyDirection: [-0.7, 0.5, 1], relief: 1.5, roughness: 0.92,
    particles: motes({ count: 38, color: '#e4f1fa', size: 0.022, opacity: 0.36, vx: 0.13, vy: -0.06, sway: 0.18, swayHz: 0.24, z: 0.85, zSpread: 0.65 }),
    overlay: { kind: 'ombre', color: '#182e42', opacity: 0.12, speed: 0.008, scale: 1.7 },
  }),
  // La cour de l'Empereur : l'encre, les aplats et l'or d'une peinture
  // japonaise. Le grand parvis de gravier clair occupe le milieu du cadre, que
  // gardent la véranda du trône et ses tuiles turquoise ; les deux lanternes de
  // pierre veillent aux bords, et les pétales de cerisier dérivent vers le bas.
  // La Cour reçoit maintenant ses volumes architecturaux sur les bordures :
  // galerie impériale au nord, lanternes tōrō sur les flancs et pins sculptés.
  // Le parvis central reste libre, plat et lisible pour les cartes.
  'cour-de-l-empereur': theme({
    ambient: '#fdf3e6', ambientIntensity: 0.56, key: '#ffe1c5', keyIntensity: 0.58,
    keyDirection: [0.72, 0.55, 1], relief: 1.48, roughness: 0.94,
    paintZoom: 1, boardThickness: true,
    reliefs: [
      { kind: 'japanese-palace-gallery-3d', u: 0.5, v: 0.075, size: 0.3, angle: 0 },
      { kind: 'japanese-stone-lantern-3d', u: 0.075, v: 0.48, size: 0.105, angle: 0 },
      { kind: 'japanese-stone-lantern-3d', u: 0.925, v: 0.48, size: 0.105, angle: 0 },
      { kind: 'japanese-pine-3d', u: 0.12, v: 0.13, size: 0.13, angle: 0 },
      { kind: 'japanese-pine-3d', u: 0.88, v: 0.13, size: 0.13, angle: 0 },
    ],
    lights: [
      light({ color: '#ffb45e', intensity: 1.7, distance: 3.6, x: -0.74, y: -0.72, z: 0.7, flicker: 0.22 }),
      light({ color: '#ffb45e', intensity: 1.7, distance: 3.6, x: 0.72, y: -0.72, z: 0.7, flicker: 0.22 }),
    ],
    particles: motes({ count: 64, color: '#f7cfd8', size: 0.05, opacity: 0.72, vx: 0.16, vy: -0.1, sway: 0.24, swayHz: 0.22, z: 1.1, zSpread: 0.7 }),
    overlay: { kind: 'ombre', color: '#4a3550', opacity: 0.12, speed: 0.012, scale: 2.2 },
  }),
  // Les Plaines de Yōtei : lumière dorée venue d'en haut à gauche, comme dans la
  // peinture, relief modelé (rochers, lanternes, arbres, herbes ; clairière
  // plate) et ombres de nuages. Le vent : `rpgPlaineVivante.js`.
  'plaines-de-yotei': theme({
    ambient: '#fbf4ea', key: '#ffe9c4', keyIntensity: 0.6, ambientIntensity: 0.58,
    keyDirection: [-0.8, 0.6, 1], relief: 0.4, roughness: 0.9,
    cameraFixe: true,
    terrainModele: Object.freeze({ fichier: 'plateau-plaines-de-yotei-relief.png', bas: -0.0199, haut: 0.085 }),
    lights: [[-0.74, 0.53], [0.71, -0.09]].map(([x, y]) => (
      light({ color: '#ffa850', intensity: 0.6, distance: 1.7, x, y, z: 0.5, flicker: 0.3, jitter: 0.01 }))),
    particles: motes({ count: 46, color: '#ffe6ae', size: 0.022, opacity: 0.5, vx: 0.3, vy: 0.09, sway: 0.16, swayHz: 0.24, z: 0.9, zSpread: 0.6 }),
    overlay: { kind: 'nuages', color: '#1b1a2c', opacity: 0.22, speed: 0.012, scale: 0.9 },
  }),
  // La Nécropole des dalles : le plein jour du désert, un soleil de midi qui
  // tombe d'aplomb, la réverbération blanche du calcaire et la poussière en
  // suspension. Aucune lampe : c'est le ciel qui éclaire. Aucun objet 3D — les
  // vases canopes, le khopesh, la balance de Maât et les shabtis sont peints,
  // et la dalle lisse du cercle se suffit à elle-même.
  'necropole-des-dalles': theme({
    ambient: '#fff8e6', key: '#fff2cc', keyIntensity: 0.52, ambientIntensity: 0.6,
    keyDirection: [-0.5, 0.62, 0.85], relief: 0.7, roughness: 0.92,
    // Le plateau en relief : pyramides, dalle du cercle et son anneau gravé,
    // vases canopes, obélisque couché, rive de roseaux et de palmiers, et la
    // berge qui descend vers le Nil, sur le bord droit. Caméra fixe : le
    // courant du Nil (calque SVG) reste calé sur l'eau peinte.
    cameraFixe: true,
    terrainModele: Object.freeze({ fichier: 'plateau-necropole-des-dalles-relief.png', bas: -0.03393, haut: 0.08659 }),
    particles: motes({ count: 58, color: '#fff3cf', size: 0.028, opacity: 0.5, vx: 0.07, vy: 0.05, sway: 0.08, swayHz: 0.18, z: 0.7, zSpread: 0.5 }),
    overlay: { kind: 'ombre', color: '#c08a4a', opacity: 0.1, speed: 0.006, scale: 2.6 },
  }),
  // Le Palais du Pharaon en relief : la peinture choisie est posée sur un
  // terrain modelé (dallage, socles et sphinx, braseros, marches, canaux en
  // creux). La caméra reste fixe, sans poussière ni voile mobile ; seuls les
  // deux braseros éclairent les pierres : leur lumière vacille et tremble, fait
  // danser les ombres des sphinx et des marches et miroite sur l'eau des canaux.
  'palais-du-pharaon': theme({
    ambient: '#ffffff', key: '#fff1dc', keyIntensity: 0.42, ambientIntensity: 0.6,
    keyDirection: [-0.45, 0.7, 1], relief: 0.35, roughness: 0.78,
    cameraFixe: true,
    terrainModele: Object.freeze({ fichier: 'plateau-palais-du-pharaon-relief.png', bas: -0.03443, haut: 0.14599 }),
    lights: [
      light({ color: '#ffa24a', intensity: 1.5, distance: 2.8, x: -0.63, y: 0, z: 0.55, flicker: 0.38, jitter: 0.018 }),
      light({ color: '#ffa24a', intensity: 1.5, distance: 2.8, x: 0.62, y: 0, z: 0.55, flicker: 0.38, jitter: 0.018 }),
    ],
    particles: null, overlay: null,
  }),
  // Le Navire Pirate, à la verticale : la peinture est posée sur un relief modelé
  // (bastingages, canons, tonneaux, coffre, cordages ; pont plat, mer en creux).
  // Caméra fixe : la mer animée (calque SVG) reste calée sur l'eau peinte. Les
  // fanaux des angles éclairent le relief ; ceux du milieu ont leur halo SVG
  // (quatre lampes au plus, pour le coût du shader).
  'navire-pirate': theme({
    ambient: '#f2f6ff', key: '#ffeed2', keyIntensity: 0.62, ambientIntensity: 0.5,
    keyDirection: [-0.75, 0.8, 1], relief: 0.4, roughness: 0.78,
    cameraFixe: true,
    terrainModele: Object.freeze({ fichier: 'plateau-navire-pirate-relief.png', bas: -0.036, haut: 0.09 }),
    lights: [[-0.56, 0.67], [-0.57, -0.55], [0.56, 0.67], [0.56, -0.55]].map(([x, y]) => (
      light({ color: '#ffb050', intensity: 1, distance: 2.6, x, y, z: 0.6, flicker: 0.3, jitter: 0.012 }))),
    particles: motes({ count: 36, color: '#eaf8ff', size: 0.024, opacity: 0.4, vx: 0.05, vy: -0.14, sway: 0.16, swayHz: 0.3, z: 0.9, zSpread: 0.5 }),
    overlay: null,
  }),
  // Le sable vitrifié, vu de dessus : dunes, cristaux et ruines modelés dans le
  // terrain, dalle plate, coulées en creux. L'animation : `rpgVerreVivant.js`.
  'desert-de-verre': theme({
    ambient: '#e4eeff', ambientIntensity: 0.56, key: '#eef4ff', keyIntensity: 0.6,
    keyDirection: [-0.6, 0.64, 0.8], relief: 0.4, roughness: 0.84, cameraFixe: true,
    terrainModele: { fichier: 'plateau-desert-de-verre-relief.png', bas: -0.03, haut: 0.085 },
    lights: [
      // La lueur du verre en fusion sur chaque rive.
      light({ color: '#ff9a3c', intensity: 0.8, distance: 1.8, x: -0.92, y: 0.05, z: 0.35, flicker: 0.1, pulse: 0.2, pulseHz: 0.09 }),
      light({ color: '#ff9a3c', intensity: 0.8, distance: 1.8, x: 0.94, y: -0.05, z: 0.35, flicker: 0.1, pulse: 0.2, pulseHz: 0.11 }),
    ],
    particles: motes({ count: 56, color: '#ffc98a', size: 0.022, opacity: 0.55, additive: true, vx: 0.05, vy: 0.05, sway: 0.2, swayHz: 0.4, z: 0.8 }),
    overlay: null,
  }),
  // Sous la mer : terrain procédural indépendant, caustiques et bulles.
  // Le parvis englouti, vu de dessus : ruines et récifs en relief modelé, place
  // plate, fosses en creux. Lueurs, algues et reflets : `rpgAbysseVivant.js`.
  'abysses-phosphorescentes': theme({
    ambient: '#e6fbff', key: '#dff6ff', keyIntensity: 0.55, ambientIntensity: 0.62,
    keyDirection: [-0.6, 0.7, 1], relief: 0.4, roughness: 0.86,
    cameraFixe: true,
    terrainModele: Object.freeze({ fichier: 'plateau-abysses-phosphorescentes-relief.png', bas: -0.036, haut: 0.085 }),
    lights: [[-0.8, 0.42], [0.73, 0.69], [-0.51, -0.2], [0.75, -0.78]].map(([x, y]) => (
      light({ color: '#5ff0ee', intensity: 0.8, distance: 2.2, x, y, z: 0.5, pulse: 0.3 }))),
    particles: motes({ count: 56, color: '#c9fff8', size: 0.03, opacity: 0.5, vx: 0.01, vy: 0.12, sway: 0.16, swayHz: 0.5, z: 1, zSpread: 0.7 }),
    overlay: null,
  }),
  // Le Cercle des corbeaux : la clairière des neuf nuits, vue de dessus. Aucun
  // objet 3D — les pierres levées, les plumes, la souche et le corbeau de garde
  // sont peints aux bords, et le cercle du centre reste libre pour les cartes.
  // Deux lumières seulement : la lanterne de fer au verre cassé, tout en haut à
  // droite, et le brasero éteint dont les braises se rallument parfois.
  'cercle-des-corbeaux': theme({
    key: '#dfe9ff', keyIntensity: 0.46, ambientIntensity: 0.52, keyDirection: [-0.35, 0.8, 1], relief: 1.25, roughness: 0.66,
    lights: [
      light({ color: '#ffcf8a', intensity: 1.9, distance: 3.4, x: 0.72, y: 0.78, z: 0.85, flicker: 0.34 }),
      light({ color: '#ff8a4c', intensity: 1.4, distance: 3, x: 0.74, y: -0.8, z: 0.6, flicker: 0.3, pulse: 0.18, pulseHz: 0.08 }),
    ],
    particles: motes({ count: 76, color: '#dfe8ff', size: 0.026, opacity: 0.66, vx: 0.06, vy: -0.2, sway: 0.22, swayHz: 0.34, z: 1.15, zSpread: 0.9 }),
    overlay: { kind: 'ombre', color: '#0b1020', opacity: 0.2, speed: 0.008, scale: 2.6 },
  }),
  // Le Sablier renversé : la chambre de verre de la tour terminale. Aucun
  // objet 3D — les paliers de pierre, la bague de laiton et ses cinq gemmes
  // sont peints aux bords, et le dallage du centre reste libre pour les cartes.
  // L'albâtre chaud monte du sol, la taille de verre refroidit le haut du
  // cadre, et les trois sables remontent lentement vers l'heure.
  'sablier-renverse': theme({
    ambient: '#f6e7cf', key: '#ffd9a1', keyIntensity: 0.5, ambientIntensity: 0.56,
    keyDirection: [-0.3, -0.6, 0.9], relief: 1.3, roughness: 0.55,
    lights: [
      // Le feu du sable, qui monte du dallage et respire avec l'heure.
      light({ color: '#ffc46a', intensity: 2.2, distance: 4.2, x: -0.62, y: -0.72, z: 0.55, pulse: 0.26, pulseHz: 0.07 }),
      // La lueur violette de la chambre haute, froide et lente.
      light({ color: '#a98cff', intensity: 1.7, distance: 4.6, x: 0.66, y: 0.74, z: 0.95, pulse: 0.22, pulseHz: 0.05 }),
    ],
    // Les grains remontent : le sablier est retourné, le sable défie la gravité.
    particles: motes({ count: 84, color: '#ffdca4', size: 0.026, opacity: 0.62, vx: 0.03, vy: -0.24, sway: 0.26, swayHz: 0.3, z: 1.1, zSpread: 0.85 }),
    overlay: { kind: 'ombre', color: '#2a1c3c', opacity: 0.16, speed: 0.007, scale: 2.2 },
  }),
  // La Fosse de l'Oubliée : le fond du puits sous la tour, vu de dessus. Aucun
  // objet 3D — la chaîne, la cloche fêlée, les parchemins et la tache d'encre
  // sont peints aux bords, et le dallage du centre reste libre pour les cartes.
  // Deux lumières froides seulement : la blancheur qui tombe du haut du puits
  // et les braises violettes qui couvent dans la tache d'encre, en bas à
  // droite. La brume remonte lentement du sol au lieu de retomber.
  'fosse-de-l-oubliee': theme({
    ambient: '#cfd6ea', ambientIntensity: 0.56, key: '#e6ecff', keyIntensity: 0.46,
    keyDirection: [-0.4, -0.75, 0.85], relief: 1.55, roughness: 0.72,
    lights: [
      // La clarté du puits, très haute, presque immobile.
      light({ color: '#dfe8ff', intensity: 1.9, distance: 4.8, x: 0.05, y: 0.86, z: 1.4, pulse: 0.12, pulseHz: 0.05 }),
      // Les braises violettes de l'encre, en bas à droite : elles respirent.
      light({ color: '#9d6bff', intensity: 1.6, distance: 3.4, x: 0.72, y: -0.74, z: 0.5, flicker: 0.22, pulse: 0.2, pulseHz: 0.11 }),
    ],
    particles: motes({ count: 72, color: '#c9b6ff', size: 0.028, opacity: 0.5, vx: 0.02, vy: -0.14, sway: 0.28, swayHz: 0.22, z: 0.85, zSpread: 0.8 }),
    overlay: { kind: 'ombre', color: '#150f24', opacity: 0.2, speed: 0.006, scale: 2.4 },
  }),
  // Le Cimetière des noms effacés : la même tour, mais dehors. Aucun objet 3D —
  // les tombes, les cyprès, la grille et la lampe sont peints aux bords, et
  // l'aire de terre battue du centre reste libre pour les cartes. La lune
  // éclaire en biais, la lampe à huile vacille en bas à droite, et la brume
  // rampe le long du muret.
  'cimetiere-des-noms-effaces': theme({
    ambient: '#c8d2e8', ambientIntensity: 0.55, key: '#e9eeff', keyIntensity: 0.47,
    keyDirection: [-0.72, 0.5, 0.9], relief: 1.35, roughness: 0.9,
    lights: [
      // La lampe à huile posée contre le muret, qui respire comme une flamme.
      light({ color: '#ffb45e', intensity: 2.1, distance: 3.6, x: 0.42, y: -0.6, z: 0.55, flicker: 0.3 }),
      // La lune, froide et lente, qui prend la moitié haute du cimetière.
      light({ color: '#cfdcff', intensity: 1.7, distance: 5, x: -0.35, y: 0.72, z: 1.25, pulse: 0.14, pulseHz: 0.04 }),
    ],
    particles: motes({ count: 68, color: '#d6dcff', size: 0.026, opacity: 0.46, vx: 0.14, vy: -0.06, sway: 0.24, swayHz: 0.2, z: 0.9, zSpread: 0.75 }),
    overlay: { kind: 'ombre', color: '#121a2c', opacity: 0.17, speed: 0.009, scale: 2.2 },
  }),
  // Le lac gelé de l'île du ciel, vu de dessus : neige, rochers et sapins sont
  // modelés dans le terrain, l'aurore ondule dans la matière de la table.
  'iles-celestes': theme({
    ambient: '#dbe8ff', ambientIntensity: 0.56, key: '#eaf2ff', keyIntensity: 0.6,
    keyDirection: [-0.6, 0.62, 0.8], relief: 0.4, roughness: 0.72, cameraFixe: true,
    terrainModele: { fichier: 'plateau-iles-celestes-relief.png', bas: -0.04, haut: 0.085 },
    lights: [
      // Les deux lanternes de fer.
      light({ color: '#ffa850', intensity: 0.45, distance: 1.1, x: -0.643, y: 0.41, z: 0.3, flicker: 0.24 }),
      light({ color: '#ffa850', intensity: 0.45, distance: 1.1, x: 0.658, y: -0.17, z: 0.3, flicker: 0.24 }),
    ],
    particles: motes({ count: 60, color: '#f4fbff', size: 0.024, opacity: 0.6, additive: true, vx: 0.04, vy: -0.06, sway: 0.2, swayHz: 0.25, z: 1 }),
    overlay: null,
  }),
};

// Chaque plateau reçoit des volumes propres à son biome, posés uniquement sur les bordures.
// La peinture 4K reste intacte et le centre reste libre pour les cartes.
const TABLE_RELIEFS = Object.freeze({
  'galaxie-des-heures': [],
  'table-des-heures': [],
  'erg-du-sahara': [{kind:'dunes-relief',u:0.18,v:0.08,size:0.22,angle:0},{kind:'dunes-relief',u:0.82,v:0.08,size:0.22,angle:0},{kind:'rochers-relief',u:0.5,v:0.93,size:0.14,angle:0}],
  'caravane-de-gourara': [{kind:'dunes-relief',u:0.16,v:0.08,size:0.2,angle:0},{kind:'palmiers-relief',u:0.84,v:0.08,size:0.18,angle:0}],
  'place-du-souk': [],
  'village-viking': [
    // Les bâtiments encadrent la place, sans empiéter sur les cartes.
    {kind:'halle-jarl-3d',u:0.5,v:0.055,size:0.165,angle:90},
    {kind:'maison-longue-viking-3d',u:0.085,v:0.135,size:0.145,angle:90},
    {kind:'maison-longue-viking-3d',u:0.915,v:0.135,size:0.145,angle:90},
    {kind:'maison-longue-viking-3d',u:0.5,v:0.955,size:0.15,angle:270},
    // Deux bosquets au nord et deux plus petits au sud ferment le village.
    {kind:'foret-sapins-3d',u:0.16,v:0.08,size:0.15,angle:0},
    {kind:'foret-sapins-3d',u:0.84,v:0.08,size:0.15,angle:0},
    {kind:'foret-sapins-3d',u:0.13,v:0.87,size:0.105,angle:0},
    {kind:'foret-sapins-3d',u:0.87,v:0.87,size:0.105,angle:0},
    // La crête enneigée ferme l'horizon derrière la halle.
    {kind:'chaine-montagne',u:0.5,v:0.04,size:0.16,angle:0},
    // Rochers isolés sur les flancs, en dehors de la zone de jeu.
    {kind:'rocher',u:0.065,v:0.37,size:0.075,angle:18},
    {kind:'rocher',u:0.935,v:0.37,size:0.085,angle:42},
    {kind:'rocher',u:0.065,v:0.66,size:0.085,angle:72},
    {kind:'rocher',u:0.935,v:0.66,size:0.075,angle:12},
  ],
  'champ-de-bataille-viking': [{kind:'chaine-montagne',u:0.5,v:0.04,size:0.23,angle:0},{kind:'rochers-relief',u:0.16,v:0.08,size:0.15,angle:0},{kind:'rochers-relief',u:0.84,v:0.08,size:0.15,angle:0}],
  // Relief modelé : plus de colonnes grises ni de pavage par-dessus la peinture.
  'ruines-de-tipaza': [],
  // Le relief vient du terrain modelé : plus de dunes ni de colonnes posées
  // par-dessus la peinture (elles flottaient sur les pyramides et dans le Nil).
  'necropole-des-dalles': [],
  'palais-du-pharaon': [],
  // Le relief vient du terrain modelé : plus de blocs posés sur les canons peints.
  'navire-pirate': [],
  'cercle-des-corbeaux': [{kind:'foret-sapins-3d',u:0.16,v:0.08,size:0.19,angle:0},{kind:'foret-sapins-3d',u:0.84,v:0.08,size:0.19,angle:0}],
  'sablier-renverse': [{kind:'cristaux-relief',u:0.14,v:0.08,size:0.16,angle:0},{kind:'cristaux-relief',u:0.86,v:0.08,size:0.16,angle:0}],
  'fosse-de-l-oubliee': [{kind:'rochers-relief',u:0.14,v:0.08,size:0.17,angle:0},{kind:'colonnes-relief',u:0.86,v:0.08,size:0.16,angle:0}],
  'cimetiere-des-noms-effaces': [{kind:'foret-sapins-3d',u:0.16,v:0.08,size:0.17,angle:0},{kind:'foret-sapins-3d',u:0.84,v:0.08,size:0.17,angle:0}],
  'cour-du-fleau': [{kind:'remparts-relief',u:0.14,v:0.08,size:0.18,angle:0},{kind:'remparts-relief',u:0.86,v:0.08,size:0.18,angle:0}],
  'desert-de-verre': [],
  'abysses-phosphorescentes': [],
  'plaines-de-yotei': [],
  'iles-celestes': [],
});
export const RPG_TABLE_SCENE_THEMES = Object.freeze(Object.fromEntries(
  Object.entries(TABLE_SCENE_THEMES).map(([id, value]) => [id, Object.freeze({
    ...value,
    reliefs: Object.freeze(TABLE_RELIEFS[id] ?? value.reliefs ?? []),
  })]),
));


/** Le décor d'un plateau : toujours un thème (celui de la Table des Heures au pire). */
export function tableSceneTheme(plateauId) {
  return RPG_TABLE_SCENE_THEMES[plateauId] ?? RPG_TABLE_SCENE_THEMES['table-des-heures'];
}

/** La peinture qui sert de plan : la plaque « vide » quand le thème pose des objets 3D. */
export function tablePlaqueFile(plateau) {
  return tableSceneTheme(plateau?.id).plaque ?? plateau?.fichier;
}

/** Les plateaux du catalogue sans thème 3D : doit toujours être vide (testé). */
export function plateauxSansDecor3d() {
  return RPG_PLATEAUX.filter((plateau) => !RPG_TABLE_SCENE_THEMES[plateau.id]).map((plateau) => plateau.id);
}

/**
 * Le budget de rendu, borné pour que le décor ne coûte jamais le jeu :
 * peu de pixels (c'est une ambiance, pas une image nette — le fond est flou
 * par nature), 30 images/s, moins de particules sur écran tactile.
 */
export function tableSceneBudget({ width = 1280, height = 720, devicePixelRatio = 1, coarse = false, degraded = 0, ultra = false } = {}) {
  const area = Math.max(1, width * height);
  const targetPixels = ultra ? (coarse ? 1400000 : 3600000) : (coarse ? 520000 : 900000);
  const pixels = targetPixels * (degraded > 0 ? 0.6 : 1);
  const pixelRatio = Math.max(0.5, Math.min(devicePixelRatio, ultra ? (coarse ? 1.35 : 2) : (coarse ? 1.25 : 1.5), Math.sqrt(pixels / area)));
  return {
    pixelRatio,
    fps: degraded > 0 || coarse ? 30 : ultra ? 60 : 36,
    particles: degraded > 1 ? 0 : coarse || degraded > 0 ? 0.55 : 1,
    textureSize: ultra ? (coarse ? 2048 : 4096) : (coarse ? 1536 : 2048),
    reliefSize: ultra ? 1024 : 512,
    // Les détails et les ombres haute résolution sont réservés au profil Viking.
    objects: degraded < 2,
    shadows: degraded < 1,
    shadowSize: ultra ? (coarse ? 1536 : 4096) : (coarse ? 1024 : 2048),
  };
}

/** Un générateur déterministe : un plateau garde le même ciel à chaque ouverture. */
export function seededRandom(seed) {
  let value = seed >>> 0;
  return () => {
    value = (Math.imul(value, 1664525) + 1013904223) >>> 0;
    return value / 4294967296;
  };
}

/**
 * La disposition initiale des particules : `x`/`y` en fraction de la largeur
 * et de la hauteur visibles (0–1), `z` en hauteur de scène, `phase` pour que
 * les oscillations ne soient pas synchrones.
 */
export function particleLayout(particles, scale = 1, seed = 1) {
  const count = Math.max(0, Math.round((particles?.count ?? 0) * scale));
  const random = seededRandom(seed);
  const items = [];
  for (let i = 0; i < count; i += 1) {
    items.push({
      x: random(),
      y: random(),
      z: Math.max(0.15, particles.z + (random() - 0.5) * 2 * particles.zSpread),
      phase: random() * Math.PI * 2,
      speed: 0.7 + random() * 0.6,
    });
  }
  return items;
}

/**
 * La position d'une particule `t` secondes après le départ, repliée dans la
 * table (elle ressort de l'autre côté). Fonction pure : testable, et sans
 * dérive numérique, quelle que soit la durée de la partie.
 * Renvoie `x`/`y` en fraction visible (−0.1 à 1.1 : un peu hors champ).
 */
export function particleAt(particles, item, t) {
  const wrap = (value) => ((value % 1.2) + 1.2) % 1.2 - 0.1;
  const sway = Math.sin(t * particles.swayHz * Math.PI * 2 + item.phase) * particles.sway * 0.1;
  // vx/vy sont en unités de scène par seconde ; la table fait ~5 de haut.
  return {
    x: wrap(item.x + 0.1 + (particles.vx * item.speed * t) / 8 + sway),
    y: wrap(item.y + 0.1 + (particles.vy * item.speed * t) / 5),
  };
}
