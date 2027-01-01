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
  // La Cour du Fléau, vue strictement de dessus : colonnes, blocs, murs et
  // marches sont modelés dans le terrain, la lave est en creux, le dallage du
  // centre reste plat pour les cartes. L'éclipse, la lave et les bannières :
  // `rpgFleauVivant.js`.
  'cour-du-fleau': theme({
    ambient: '#ece8ee', ambientIntensity: 0.56, key: '#e8ecff', keyIntensity: 0.6, keyDirection: [-0.6, 0.64, 0.8], relief: 0.4, roughness: 0.84, cameraFixe: true,
    terrainModele: { fichier: 'plateau-cour-du-fleau-relief.png', bas: -0.03, haut: 0.09 },
    lights: [
      // Les deux braseros.
      light({ color: '#ff5a2c', intensity: 0.5, distance: 1.2, x: -0.68, y: 0.35, z: 0.3, flicker: 0.3 }),
      light({ color: '#ff5a2c', intensity: 0.5, distance: 1.2, x: 0.68, y: -0.3, z: 0.3, flicker: 0.3 }),
    ],
    // Les escarbilles montent de la lave.
    particles: motes({ count: 56, color: '#ff8a4c', size: 0.018, opacity: 0.55, additive: true, vx: 0.03, vy: 0.1, sway: 0.16, swayHz: 0.3, z: 0.6, zSpread: 0.5 }),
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
  // Le grand désert, vu strictement de dessus : dunes, tentes, palmiers et
  // colonnes viennent du terrain modelé, les dalles restent plates pour les
  // cartes. Le vent, les feux et le soleil gravé : `rpgErgVivant.js`.
  'erg-du-sahara': theme({
    ambient: '#fff3e0', ambientIntensity: 0.56, key: '#ffe6bd', keyIntensity: 0.6, keyDirection: [-0.6, 0.64, 0.8], relief: 0.4, roughness: 0.88, cameraFixe: true,
    terrainModele: { fichier: 'plateau-erg-du-sahara-relief.png', bas: -0.03, haut: 0.09 },
    lights: [
      light({ color: '#ff9e42', intensity: 0.5, distance: 1.2, x: -0.45, y: -0.40, z: 0.3, flicker: 0.3 }),
      light({ color: '#ff9e42', intensity: 0.5, distance: 1.2, x: 0.44, y: -0.40, z: 0.3, flicker: 0.3 }),
    ],
    particles: motes({ count: 80, color: '#f6d9a0', size: 0.022, opacity: 0.5, vx: 0.32, vy: -0.05, sway: 0.05, swayHz: 0.6, z: 0.5, zSpread: 0.4 }),
    overlay: null,
  }),
  // La halte de Gourara, vue strictement de dessus : maisons de terre, bagages
  // et palmiers sont modelés dans le terrain, les foggaras sont en creux.
  // L'eau, l'aiguille de la boussole et les lanternes : `rpgGouraraVivant.js`.
  'caravane-de-gourara': theme({
    ambient: '#fff0e2', ambientIntensity: 0.56, key: '#ffe2c0', keyIntensity: 0.6, keyDirection: [-0.6, 0.64, 0.8], relief: 0.4, roughness: 0.88, cameraFixe: true,
    terrainModele: { fichier: 'plateau-caravane-de-gourara-relief.png', bas: -0.03, haut: 0.09 },
    lights: [
      light({ color: '#ffa64a', intensity: 0.5, distance: 1.2, x: -0.38, y: 0.74, z: 0.3, flicker: 0.3 }),
      light({ color: '#ffa64a', intensity: 0.5, distance: 1.2, x: 0.46, y: 0.56, z: 0.3, flicker: 0.3 }),
      light({ color: '#ffa64a', intensity: 0.5, distance: 1.2, x: -0.45, y: -0.63, z: 0.3, flicker: 0.3 }),
    ],
    particles: motes({ count: 56, color: '#e8b98a', size: 0.022, opacity: 0.45, vx: 0.24, vy: -0.05, sway: 0.05, swayHz: 0.5, z: 0.5, zSpread: 0.4 }),
    overlay: null,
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
  // Le village viking, vu strictement de dessus : deux maisons longues, leurs
  // tonneaux et leurs braseros viennent du terrain modelé ; la place reste
  // plate pour les cartes. L'eau, les feux, la fumée : `rpgVillageVivant.js`.
  'village-viking': theme({
    ambient: '#eaf2ff', ambientIntensity: 0.56, key: '#fff0d8', keyIntensity: 0.6, keyDirection: [-0.6, 0.64, 0.8], relief: 0.4, roughness: 0.86, cameraFixe: true,
    terrainModele: { fichier: 'plateau-village-viking-relief.png', bas: -0.03, haut: 0.09 },
    lights: [
      light({ color: '#ff9e42', intensity: 0.5, distance: 1.2, x: -0.41, y: 0.70, z: 0.3, flicker: 0.3 }),
      light({ color: '#ff9e42', intensity: 0.5, distance: 1.2, x: -0.41, y: -0.71, z: 0.3, flicker: 0.3 }),
      light({ color: '#ff9e42', intensity: 0.5, distance: 1.2, x: 0.41, y: 0.70, z: 0.3, flicker: 0.3 }),
      light({ color: '#ff9e42', intensity: 0.5, distance: 1.2, x: 0.41, y: -0.71, z: 0.3, flicker: 0.3 }),
    ],
    particles: motes({ count: 125, color: '#ffffff', size: 0.032, opacity: 0.86, vx: 0.055, vy: -0.19, sway: 0.22, swayHz: 0.34, z: 1.25, zSpread: 0.95 }),
    overlay: { kind: 'nuages', color: '#0b1728', opacity: 0.24, speed: 0.06, scale: 1.5 },
  }),
  // La lice des clans, vue strictement de dessus dans le matin froid : sceau,
  // boucliers, armes, pieux et rochers sont modelés dans le terrain. Le vent, les
  // bannières et le Valknut : `rpgLiceVivante.js`. Sans braseros ni flammes ;
  // plumes et étincelles gardent leurs calques 2D, même sans WebGL.
  'champ-de-bataille-viking': theme({
    ambient: '#f0f4fa', ambientIntensity: 0.58, key: '#eef3fa', keyIntensity: 0.6,
    keyDirection: [-0.6, 0.64, 0.8], relief: 0.4, roughness: 0.88, cameraFixe: true,
    terrainModele: { fichier: 'plateau-champ-de-bataille-viking-relief.png', bas: -0.03, haut: 0.09 },
    particles: motes({ count: 38, color: '#e4f1fa', size: 0.018, opacity: 0.36, vx: 0.13, vy: -0.06, sway: 0.18, swayHz: 0.24, z: 0.7, zSpread: 0.6 }),
    overlay: null,
  }),
  // La cour de l'Empereur, la nuit, vue de dessus : cerisiers, pins, rochers et
  // lanternes sont modelés dans le terrain, les dalles restent plates et les
  // ruisseaux sont en creux. L'eau et les carpes : `rpgCourVivante.js`.
  'cour-de-l-empereur': theme({
    ambient: '#eef0ff', ambientIntensity: 0.56, key: '#eef2ff', keyIntensity: 0.6,
    keyDirection: [-0.6, 0.64, 0.8], relief: 0.4, roughness: 0.88, cameraFixe: true,
    terrainModele: { fichier: 'plateau-cour-de-l-empereur-relief.png', bas: -0.03, haut: 0.09 },
    lights: [
      // Une lampe 3D pour quatre des six lanternes peintes.
      light({ color: '#ffb45e', intensity: 0.45, distance: 1.2, x: -0.43, y: 0.66, z: 0.3, flicker: 0.22 }),
      light({ color: '#ffb45e', intensity: 0.45, distance: 1.2, x: 0.43, y: 0.66, z: 0.3, flicker: 0.22 }),
      light({ color: '#ffb45e', intensity: 0.45, distance: 1.2, x: -0.43, y: -0.65, z: 0.3, flicker: 0.22 }),
      light({ color: '#ffb45e', intensity: 0.45, distance: 1.2, x: 0.43, y: -0.65, z: 0.3, flicker: 0.22 }),
    ],
    particles: motes({ count: 64, color: '#f7cfd8', size: 0.055, opacity: 0.8, vx: 0.16, vy: -0.1, sway: 0.24, swayHz: 0.22, z: 1.1, zSpread: 0.7 }),
    overlay: null,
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
  // Le Cercle des corbeaux, vu strictement de dessus sous la lune : pierres
  // levées, souches, arbres et sceau sont modelés dans le terrain, les deux
  // ruisseaux sont en creux, le brasero reste éteint. L'eau, les pierres de
  // lune, les plumes et l'ombre du corbeau : `rpgCorbeauxVivants.js`.
  'cercle-des-corbeaux': theme({
    ambient: '#eef2ff', ambientIntensity: 0.58, key: '#eaf0ff', keyIntensity: 0.6, keyDirection: [-0.6, 0.64, 0.8], relief: 0.4, roughness: 0.82, cameraFixe: true,
    terrainModele: { fichier: 'plateau-cercle-des-corbeaux-relief.png', bas: -0.03, haut: 0.09 },
    lights: [
      // Un reflet de lune sur chaque ruisseau.
      light({ color: '#8fc0ff', intensity: 0.5, distance: 1.2, x: -0.84, y: 0, z: 0.3, pulse: 0.2, pulseHz: 0.08 }),
      light({ color: '#8fc0ff', intensity: 0.5, distance: 1.2, x: 0.84, y: 0, z: 0.3, pulse: 0.2, pulseHz: 0.08 }),
    ],
    // La neige tombe, poussée par le vent.
    particles: motes({ count: 76, color: '#dfe8ff', size: 0.02, opacity: 0.6, vx: 0.07, vy: -0.16, sway: 0.2, swayHz: 0.3, z: 0.7, zSpread: 0.6 }),
    overlay: null,
  }),
  // Le Sablier renversé : les dalles d'ardoise de la tour terminale, entre deux
  // rivières de sable. Aucun objet 3D : colonnes, rochers, lampes et berges
  // viennent du terrain modelé ; `rpgSablierVivant.js` anime le reste.
  'sablier-renverse': theme({
    ambient: '#efe6dc', key: '#ffe2b4', keyIntensity: 0.6, ambientIntensity: 0.56,
    keyDirection: [-0.6, 0.64, 0.8], relief: 0.4, roughness: 0.86, cameraFixe: true,
    terrainModele: { fichier: 'plateau-sablier-renverse-relief.png', bas: -0.03, haut: 0.09 },
    lights: [
      light({ color: '#ffb35a', intensity: 0.5, distance: 1.2, x: -0.49, y: 0.63, z: 0.3, flicker: 0.3 }),
      light({ color: '#ffb35a', intensity: 0.5, distance: 1.2, x: -0.49, y: -0.64, z: 0.3, flicker: 0.3 }),
      light({ color: '#ffb35a', intensity: 0.5, distance: 1.2, x: 0.49, y: 0.63, z: 0.3, flicker: 0.3 }),
      light({ color: '#ffb35a', intensity: 0.5, distance: 1.2, x: 0.49, y: -0.64, z: 0.3, flicker: 0.3 }),
    ],
    // Les grains remontent : le sablier est retourné, le sable défie la gravité.
    particles: motes({ count: 60, color: '#ffdca4', size: 0.02, opacity: 0.55, vx: 0.02, vy: 0.14, sway: 0.2, swayHz: 0.25, z: 0.9, zSpread: 0.7 }),
    overlay: null,
  }),
  // La Fosse de l'Oubliée : le fond du puits, vu strictement de dessus. Le mur
  // rond, les colonnes, la cloche et la cage sont modelés dans le terrain, le
  // dallage du centre reste plat pour les cartes. L'œil du sceau, la chaîne,
  // l'eau noire et la brume : `rpgFosseVivante.js`.
  'fosse-de-l-oubliee': theme({
    ambient: '#e6eaf8', ambientIntensity: 0.56, key: '#e6ecff', keyIntensity: 0.6, keyDirection: [-0.6, 0.64, 0.8], relief: 0.4, roughness: 0.8, cameraFixe: true,
    terrainModele: { fichier: 'plateau-fosse-de-l-oubliee-relief.png', bas: -0.03, haut: 0.09 },
    lights: [
      // La clarté qui tombe du haut du puits, presque immobile.
      light({ color: '#dfe8ff', intensity: 0.5, distance: 1.6, x: -0.5, y: 0.8, z: 0.5, pulse: 0.12, pulseHz: 0.05 }),
      // Les trois bougies à flamme violette.
      light({ color: '#c58bff', intensity: 0.5, distance: 1.2, x: -0.31, y: -0.44, z: 0.3, flicker: 0.3 }),
    ],
    particles: motes({ count: 60, color: '#c9b6ff', size: 0.02, opacity: 0.45, vx: 0.02, vy: 0.08, sway: 0.2, swayHz: 0.22, z: 0.6, zSpread: 0.5 }),
    overlay: null,
  }),
  // Le Cimetière des noms effacés : la même tour, mais dehors, vu strictement
  // de dessus. Coupoles, stèles, murets et cyprès sont modelés dans le terrain,
  // les fossés sont en creux, le centre reste plat pour les cartes. La lune
  // gravée, la brume et les feux follets : `rpgCimetiereVivant.js`.
  'cimetiere-des-noms-effaces': theme({
    ambient: '#e4eaf8', ambientIntensity: 0.56, key: '#e9eeff', keyIntensity: 0.6, keyDirection: [-0.6, 0.64, 0.8], relief: 0.4, roughness: 0.88, cameraFixe: true,
    terrainModele: { fichier: 'plateau-cimetiere-des-noms-effaces-relief.png', bas: -0.03, haut: 0.09 },
    lights: [
      // Les quatre lampes à huile.
      light({ color: '#ffb45e', intensity: 0.5, distance: 1.2, x: -0.47, y: 0.46, z: 0.3, flicker: 0.3 }),
      light({ color: '#ffb45e', intensity: 0.5, distance: 1.2, x: 0.46, y: 0.48, z: 0.3, flicker: 0.3 }),
      light({ color: '#ffb45e', intensity: 0.5, distance: 1.2, x: -0.43, y: -0.64, z: 0.3, flicker: 0.3 }),
      light({ color: '#ffb45e', intensity: 0.5, distance: 1.2, x: 0.47, y: -0.55, z: 0.3, flicker: 0.3 }),
    ],
    particles: motes({ count: 56, color: '#d6dcff', size: 0.02, opacity: 0.4, vx: 0.1, vy: -0.04, sway: 0.24, swayHz: 0.2, z: 0.6, zSpread: 0.5 }),
    overlay: null,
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
  // Les trois terrains du Monde sauvage, vus strictement de dessus : arbres,
  // rochers et ossements sont modelés dans le terrain, l'eau et la lave sont en
  // creux. Le reste vit dans `rpgSauvageVivant.js`.
  'sylve-des-anciens': theme({
    ambient: '#e9f6ee', ambientIntensity: 0.6, key: '#e6f4ff', keyIntensity: 0.62,
    keyDirection: [-0.6, 0.64, 0.8], relief: 0.4, roughness: 0.88, cameraFixe: true,
    terrainModele: { fichier: 'plateau-sylve-des-anciens-relief.png', bas: -0.03, haut: 0.09 },
    lights: [
      // Une lueur de jade par cercle de champignons.
      light({ color: '#6dffc0', intensity: 0.4, distance: 1, x: -0.765, y: 0.19, z: 0.28, pulse: 0.3, pulseHz: 0.2 }),
      light({ color: '#6dffc0', intensity: 0.4, distance: 1, x: 0.813, y: -0.305, z: 0.28, pulse: 0.3, pulseHz: 0.2 }),
    ],
    // Le pollen descend des cimes.
    particles: motes({ count: 52, color: '#d8ed91', size: 0.02, opacity: 0.5, vx: 0.06, vy: -0.05, sway: 0.3, swayHz: 0.2, z: 0.8, zSpread: 0.6 }),
    overlay: null,
  }),
  'predateurs-de-la-canopee': theme({
    ambient: '#f4ebe8', ambientIntensity: 0.6, key: '#e8ecff', keyIntensity: 0.62,
    keyDirection: [-0.6, 0.64, 0.8], relief: 0.4, roughness: 0.86, cameraFixe: true,
    terrainModele: { fichier: 'plateau-predateurs-de-la-canopee-relief.png', bas: -0.03, haut: 0.09 },
    lights: [
      // Deux lampes de braise le long de chaque coulée.
      light({ color: '#ff6a24', intensity: 0.7, distance: 1.3, x: -0.95, y: 0.5, z: 0.26, flicker: 0.16 }),
      light({ color: '#ff6a24', intensity: 0.7, distance: 1.3, x: -0.95, y: -0.5, z: 0.26, flicker: 0.16 }),
      light({ color: '#ff6a24', intensity: 0.7, distance: 1.3, x: 0.95, y: 0.5, z: 0.26, flicker: 0.16 }),
      light({ color: '#ff6a24', intensity: 0.7, distance: 1.3, x: 0.95, y: -0.5, z: 0.26, flicker: 0.16 }),
    ],
    // Les escarbilles montent de la lave.
    particles: motes({ count: 58, color: '#ff8a3c', size: 0.022, opacity: 0.75, additive: true, vx: 0.05, vy: 0.17, sway: 0.3, swayHz: 0.35, z: 0.9, zSpread: 0.7 }),
    overlay: null,
  }),
  'colosses-du-sous-bois': theme({
    ambient: '#eaf3f2', ambientIntensity: 0.58, key: '#fff3dc', keyIntensity: 0.62,
    keyDirection: [-0.6, 0.64, 0.8], relief: 0.4, roughness: 0.86, cameraFixe: true,
    terrainModele: { fichier: 'plateau-colosses-du-sous-bois-relief.png', bas: -0.03, haut: 0.09 },
    // Graines de roseaux dans la brume.
    particles: motes({ count: 44, color: '#f1e7c4', size: 0.022, opacity: 0.5, vx: 0.09, vy: 0.02, sway: 0.26, swayHz: 0.18, z: 0.8, zSpread: 0.6 }),
    overlay: null,
  }),
};

// Chaque plateau reçoit des volumes propres à son biome, posés uniquement sur les bordures.
// La peinture 4K reste intacte et le centre reste libre pour les cartes.
const TABLE_RELIEFS = Object.freeze({
  'galaxie-des-heures': [],
  'table-des-heures': [],
  'erg-du-sahara': [],
  'caravane-de-gourara': [],
  'place-du-souk': [],
  'village-viking': [],
  'champ-de-bataille-viking': [],
  // Relief modelé : plus de colonnes grises ni de pavage par-dessus la peinture.
  'ruines-de-tipaza': [],
  // Le relief vient du terrain modelé : plus de dunes ni de colonnes posées
  // par-dessus la peinture (elles flottaient sur les pyramides et dans le Nil).
  'necropole-des-dalles': [],
  'palais-du-pharaon': [],
  // Le relief vient du terrain modelé : plus de blocs posés sur les canons peints.
  'navire-pirate': [],
  'cercle-des-corbeaux': [],
  'sablier-renverse': [],
  'fosse-de-l-oubliee': [],
  'cimetiere-des-noms-effaces': [],
  'cour-du-fleau': [],
  'desert-de-verre': [],
  'abysses-phosphorescentes': [],
  'plaines-de-yotei': [],
  'iles-celestes': [],
  'sylve-des-anciens': [],
  'predateurs-de-la-canopee': [],
  'colosses-du-sous-bois': [],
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
 * `allegement` vient du mode fluide (`rpgFluidite.js`) : il espace et réduit
 * les images sans toucher au relief ni aux ombres. Au palier 3 la scène est
 * figée : son unique image garde donc toute sa définition.
 */
export function tableSceneBudget({ width = 1280, height = 720, devicePixelRatio = 1, coarse = false, degraded = 0, allegement = 0, ultra = false } = {}) {
  const area = Math.max(1, width * height);
  const targetPixels = ultra ? (coarse ? 1400000 : 3600000) : (coarse ? 520000 : 900000);
  const pixels = targetPixels * (degraded > 0 ? 0.6 : 1) * ([1, 0.75, 0.55][allegement] ?? 1);
  const pixelRatio = Math.max(0.5, Math.min(devicePixelRatio, ultra ? (coarse ? 1.35 : 2) : (coarse ? 1.25 : 1.5), Math.sqrt(pixels / area)));
  return {
    pixelRatio,
    fps: [0, 24, 14][allegement] || (degraded > 0 || coarse ? 30 : ultra ? 60 : 36),
    particles: degraded > 1 ? 0 : coarse || degraded > 0 ? 0.55 : 1,
    textureSize: ultra ? (coarse ? 2048 : 4096) : (coarse ? 1536 : 2048),
    reliefSize: ultra ? 1024 : 512,
    // Les détails et les ombres haute résolution sont réservés au profil Viking.
    objects: degraded < 2,
    shadows: degraded < 1,
    shadowSize: ultra ? (coarse ? 1536 : 4096) : (coarse ? 1024 : 2048),
    // Les ombres bougent à peine : allégées, elles ne sont recalculées que par moments.
    shadowEvery: allegement === 1 || allegement === 2 ? 1 : 0,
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
