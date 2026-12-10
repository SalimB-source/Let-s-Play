/** Choix purement visuel : ne modifie ni l'avatar de combat, ni les decks.
 * Les gardiens sans avatar dédié empruntent une peinture du même univers.
 */
export const RPG_ETAGES_MINIATURES_REPLI = Object.freeze({
  'listes-1': 'guetteur-du-beffroi',
  'listes-2': 'scribe-de-la-liste',
  'listes-3': 'veilleur-des-citernes',
  'listes-4': 'feriel',
  'listes-5': 'archonte-du-sablier-noir',
  'souk-3': 'djinn-des-braises-voilees',
  'corsaires-2': 'negociant-des-ranscons',
  'sablier-7': 'archonte-du-sablier-noir',
  'oubliee-1': 'rodeur-des-fosses',
});

export function illustrationEtageTour(etage) {
  return etage?.avatar ?? RPG_ETAGES_MINIATURES_REPLI[etage?.id] ?? 'ifrit-al-ahmar';
}
