/** Géographie de présentation uniquement : jamais une source de déverrouillage.
 * Coordonnées normalisées sur l'illustration de Bab El (1264 × 848).
 * Les identifiants et dépendances restent ceux des sauvegardes des Tours.
 */
export const RPG_CARTE_LARGEUR = 1264;
export const RPG_CARTE_HAUTEUR = 848;
export const RPG_CARTE_ZOOM_MAX = 2;
export const RPG_CONQUETE_LIEUX = Object.freeze({
  'tour-des-listes': { x: 30, y: 59, nom: 'Les Listes', region: 'LA CITÉ DES NOMS', couleur: '#eac891', type: 'cite' },
  // Dans l'enceinte du marché, au milieu des étals côté est.
  'tour-du-souk': { x: 36, y: 71, nom: 'Le Souk', region: 'LES ROUTES MARCHANDES', couleur: '#f3bd70', type: 'souk' },
  'tour-des-sables': { x: 65, y: 77, nom: 'Les Sables', region: 'LA MER DE DUNES', couleur: '#f2c477', type: 'desert' },
  'tour-des-abysses': { x: 22, y: 85, nom: 'Les Abysses', region: 'LES EAUX OUBLIÉES', couleur: '#87dfdd', type: 'abysses' },
  'tour-des-corsaires': { x: 14, y: 52, nom: 'Les Corsaires', region: 'LA CÔTE DES PRISES', couleur: '#84c3cf', type: 'corsaires' },
  'tour-du-fjord': { x: 31, y: 26, nom: 'Le Fjord', region: 'LE SERMENT DES HIVERS', couleur: '#c6e8fb', type: 'fjord' },
  'tour-du-soleil-rouge': { x: 75, y: 42, nom: 'Le Soleil rouge', region: 'LES TERRES ARDENTES', couleur: '#ef967e', type: 'soleil' },
  'tour-de-la-necropole': { x: 87, y: 57, nom: 'La Nécropole', region: 'LE ROYAUME DU SILENCE', couleur: '#d5ba73', type: 'necropole' },
  'tour-du-corbeau': { x: 51, y: 29, nom: 'Le Corbeau', region: 'LES NEUF NUITS', couleur: '#b9c5e1', type: 'corbeau' },
  'tour-du-sablier-renverse': { x: 73, y: 18, nom: 'Le Sablier renversé', region: 'LA FRACTURE DU TEMPS', couleur: '#dac0f3', type: 'sablier' },
  'tour-oubliee': { x: 91, y: 26, nom: 'L’Oubliée', region: 'AU-DELÀ DU REGISTRE', couleur: '#c7aee4', type: 'oubliee' },
  'tour-des-souverains': { x: 56, y: 15, nom: 'Les Souverains', region: 'LE DERNIER SOMMET', couleur: '#ffe0a3', type: 'souverains' },
});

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
