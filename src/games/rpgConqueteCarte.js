import { objetDeTour } from './rpgObjetsTours.js';

/** Géographie de présentation uniquement : jamais une source de déverrouillage.
 * Coordonnées normalisées sur le canevas de Bab El (carte agrandie : place
 * pour les futures tours). La peinture existante occupe la zone RPG_CARTE_PEINTURE.
 */
export const RPG_CARTE_LARGEUR = 1700;
export const RPG_CARTE_HAUTEUR = 1150;
export const RPG_CARTE_ZOOM_MAX = 2;
/** À partir de ce zoom, chaque tour affiche son nom ; en dessous, seulement la tour choisie. */
export const RPG_CARTE_ZOOM_NOMS = .8;
/** Très grands écrans : la vue d'ensemble ne dépasse pas la netteté de la peinture 4K. */
export const RPG_CARTE_ZOOM_ENSEMBLE_MAX = 3;
/** Zone de la peinture existante dans la carte agrandie. */
export const RPG_CARTE_PEINTURE = Object.freeze({ x: 60, y: 120, largeur: 1264, hauteur: 848 });
export const RPG_CONQUETE_LIEUX = Object.freeze({
  'tour-des-listes': { x: 25.84, y: 53.94, nom: 'Les Listes', region: 'LA CITÉ DES NOMS', couleur: '#eac891', type: 'cite' },
  // Dans l'enceinte du marché, au milieu des étals côté est.
  'tour-du-souk': { x: 30.30, y: 62.79, nom: 'Le Souk', region: 'LES ROUTES MARCHANDES', couleur: '#f3bd70', type: 'souk' },
  'tour-des-sables': { x: 51.86, y: 67.21, nom: 'Les Sables', region: 'LA MER DE DUNES', couleur: '#f2c477', type: 'desert' },
  'tour-des-abysses': { x: 19.89, y: 73.11, nom: 'Les Abysses', region: 'LES EAUX OUBLIÉES', couleur: '#87dfdd', type: 'abysses' },
  'tour-des-corsaires': { x: 13.94, y: 48.78, nom: 'Les Corsaires', region: 'LA CÔTE DES PRISES', couleur: '#84c3cf', type: 'corsaires' },
  'tour-du-fjord': { x: 26.58, y: 29.61, nom: 'Le Fjord', region: 'LE SERMENT DES HIVERS', couleur: '#c6e8fb', type: 'fjord' },
  'tour-du-soleil-rouge': { x: 59.29, y: 41.41, nom: 'Le Soleil rouge', region: 'LES TERRES ARDENTES', couleur: '#ef967e', type: 'soleil' },
  'tour-de-la-necropole': { x: 68.22, y: 52.47, nom: 'La Nécropole', region: 'LE ROYAUME DU SILENCE', couleur: '#d5ba73', type: 'necropole' },
  'tour-du-corbeau': { x: 41.45, y: 31.82, nom: 'Le Corbeau', region: 'LES NEUF NUITS', couleur: '#b9c5e1', type: 'corbeau' },
  'tour-du-sablier-renverse': { x: 57.81, y: 23.71, nom: 'Le Sablier renversé', region: 'LA FRACTURE DU TEMPS', couleur: '#dac0f3', type: 'sablier' },
  'tour-oubliee': { x: 71.19, y: 29.61, nom: 'L’Oubliée', region: 'AU-DELÀ DU REGISTRE', couleur: '#c7aee4', type: 'oubliee' },
  'tour-des-souverains': { x: 45.17, y: 21.50, nom: 'Les Souverains', region: 'LE DERNIER SOMMET', couleur: '#ffe0a3', type: 'souverains' },
});
/** La Tour de la semaine campe toujours au même endroit, dans les dunes libres
 * à l'est. Hors des lieux de Conquête : ni chemin, ni prérequis. */
export const RPG_LIEU_SEMAINE = Object.freeze({ x: 60, y: 60, nom: 'Tour de la semaine', couleur: '#8fd6ff' });

export function etatLieuConquete(entree) {
  return entree.terminee ? 'conquise' : !entree.ouverte ? 'verrouillee' : entree.resume.vaincus > 0 ? 'en-cours' : 'disponible';
}
export function prochaineTourCarte(tours) {
  return tours.find(t => t.ouverte && !t.terminee) ?? tours.find(t => t.ouverte) ?? null;
}
/** Le tour précédent explicite d'une expédition, sans influer sur les objets de Bab El. */
export function prerequisTourCarte(tours, id) {
  const index = tours.findIndex((entree) => entree.tour.id === id);
  const requis = tours[index]?.tour.deblocage?.tour;
  return requis ? tours.find((entree) => entree.tour.id === requis)?.tour ?? null : tours[index - 1]?.tour ?? null;
}
/** Les tours dont l'objet ouvre celle-ci : une route de la carte par objet. */
export function prerequisToursCarte(tours, id) {
  return (objetDeTour(id)?.requiert ?? []).map(requis => tours.find(t => t.tour.id === requis)).filter(Boolean);
}
export function zoomCarteBorne(zoom, minimum, maximum = RPG_CARTE_ZOOM_MAX) {
  return Math.min(maximum, Math.max(minimum, Number.isFinite(zoom) ? zoom : minimum));
}

const enPixels = ({ x, y }) => ({ x: x * RPG_CARTE_LARGEUR / 100, y: y * RPG_CARTE_HAUTEUR / 100 });

/** Largeur d'une tour à l'écran (px) : elle grandit avec le zoom, dans des bornes lisibles. */
export function largeurTourCarte(zoom) {
  return Math.round(Math.min(112, Math.max(30, 76 * zoom)));
}

/** Vue du monde entier : le plus grand zoom qui montre les douze tours, avec
 * leur nom et leur barre d'étages, et le point du canevas à centrer. */
export function vueEnsembleCarte(largeur, hauteur) {
  const points = Object.values(RPG_CONQUETE_LIEUX).map(enPixels);
  const xs = points.map(p => p.x), ys = points.map(p => p.y);
  const gauche = Math.min(...xs), droite = Math.max(...xs), haut = Math.min(...ys), bas = Math.max(...ys);
  // La place prise par les tours dépend elle-même du zoom : on affine quelques fois.
  let zoom = 1, marges = null;
  for (let i = 0; i < 6; i++) {
    const tour = largeurTourCarte(zoom), noms = zoom >= RPG_CARTE_ZOOM_NOMS;
    marges = { cote: noms ? 66 : tour / 2 + 8, haut: tour * 1.2 + 6, bas: noms ? 46 : 28 };
    zoom = Math.max(.1, Math.min(
      (largeur - marges.cote * 2) / (droite - gauche),
      (hauteur - marges.haut - marges.bas) / (bas - haut),
      RPG_CARTE_ZOOM_ENSEMBLE_MAX,
    ));
  }
  return { zoom, x: (gauche + droite) / 2, y: (haut + bas) / 2 + (marges.bas - marges.haut) / 2 / zoom };
}

/** Chemin légèrement cintré entre les socles, en coordonnées du SVG. */
export function cheminCarte(a, b) {
  const { x: x1, y: y1 } = enPixels(a), { x: x2, y: y2 } = enPixels(b);
  const dx = x2 - x1, dy = y2 - y1;
  const point = (t) => `${x1 + dx * t - dy * .1} ${y1 + dy * t + dx * .1}`;
  return `M ${x1} ${y1} C ${point(1 / 3)}, ${point(2 / 3)}, ${x2} ${y2}`;
}
