// Rubrique ESPORTS (`/news/esports`). Les nouvelles actus esport ont une clé
// préfixée « esports/ » (route /news/esports/<slug>). Les actus esport publiées
// avant la création de la rubrique gardent leur adresse d'origine pour ne pas
// casser les liens : elles sont listées ici, vérifiées le 24.12.2026.
export const ESPORTS_PREFIX = '/news/esports/';

export const legacyEsportsRoutes = new Set([
  // Finale du PUBG Global Championship 2026 à Istanbul (édition du 13.12.2026).
  '/news/pgc-2026-finale-istanbul-13-decembre',
]);

export const isEsportsRoute = (to = '') => to.startsWith(ESPORTS_PREFIX) || legacyEsportsRoutes.has(to);
