/** Géographie de présentation uniquement : jamais une source de déverrouillage.
 * Coordonnées normalisées sur le canevas de Bab El (carte agrandie : place
 * pour les futures tours). La peinture existante occupe la zone RPG_CARTE_PEINTURE.
 */
export const RPG_CARTE_LARGEUR = 1700;
export const RPG_CARTE_HAUTEUR = 1150;
export const RPG_CARTE_ZOOM_MAX = 2;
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

/** Régions visuelles de la carte (présentation, pas de logique de jeu). */
export const RPG_CONQUETE_REGIONS = Object.freeze([
  { id: 'cote', nom: 'CÔTE & CITÉ', x: 8, y: 38, w: 24, h: 40 },
  { id: 'sud', nom: 'MARCHES DU SUD', x: 18, y: 60, w: 40, h: 22 },
  { id: 'nord', nom: 'TERRES DU NORD', x: 20, y: 18, w: 34, h: 24 },
  { id: 'orient', nom: 'ORIENT BRÛLÉ', x: 52, y: 28, w: 24, h: 36 },
]);

/** Zones de brouillard épais cachant les terres futures. */
export const RPG_CONQUETE_BROUILLARD = Object.freeze([
  { id: 'est', x: 78.4, y: 10.8, w: 21.6, h: 73.5, nom: 'Terres inconnues' },
  { id: 'sud', x: 6, y: 84.8, w: 72, h: 15.2, nom: 'Au-delà des dunes' },
]);

export function etatLieuConquete(entree) {
  return entree.terminee ? 'conquise' : !entree.ouverte ? 'verrouillee' : entree.resume.vaincus > 0 ? 'en-cours' : 'disponible';
}
export function prochaineTourCarte(tours) {
  return tours.find(t => t.ouverte && !t.terminee) ?? tours.find(t => t.ouverte) ?? null;
}
export function prerequisTourCarte(tours, id) {
  const index = tours.findIndex(t => t.tour.id === id);
  const requis = tours[index]?.tour.deblocage?.tour;
  return requis ? tours.find(t => t.tour.id === requis)?.tour ?? null : tours[index - 1]?.tour ?? null;
}
export function zoomCarteBorne(zoom, minimum) {
  return Math.min(RPG_CARTE_ZOOM_MAX, Math.max(minimum, Number.isFinite(zoom) ? zoom : minimum));
}
/** Chemin incurvé entre les socles, en coordonnées normalisées du SVG. */
export function cheminCarte(a, b) {
  const x1 = a.x * RPG_CARTE_LARGEUR / 100, y1 = a.y * RPG_CARTE_HAUTEUR / 100;
  const x2 = b.x * RPG_CARTE_LARGEUR / 100, y2 = b.y * RPG_CARTE_HAUTEUR / 100;
  const milieu = (x1 + x2) / 2;
  return `M ${x1} ${y1} C ${milieu} ${y1}, ${milieu} ${y2}, ${x2} ${y2}`;
}
