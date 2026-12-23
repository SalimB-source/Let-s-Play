// Couvertures d'articles : quelles images essayer, et dans quel ordre.
//
// Une couverture peut manquer de deux façons :
//   1. le site distant refuse ou a supprimé l'image → le navigateur signale
//      une erreur ;
//   2. YouTube n'a jamais généré la grande miniature → il renvoie quand même
//      une image, un petit pavé gris de 120×90, SANS erreur.
// Dans les deux cas on passe à la source suivante, jusqu'à l'image de secours.

const YOUTUBE_THUMB = /^(https:\/\/i\.ytimg\.com\/vi\/[\w-]+\/)(maxres|sd)default\.jpg$/;

/** Miniatures YouTube plus petites de la même vidéo (existent plus souvent). */
function smallerYouTubeThumbs(url) {
  const match = YOUTUBE_THUMB.exec(url || '');
  if (!match) return [];
  const names = match[2] === 'maxres' ? ['sddefault', 'hqdefault'] : ['hqdefault'];
  return names.map((name) => `${match[1]}${name}.jpg`);
}

/**
 * @param {string} image couverture voulue
 * @param {string} [fallbackImage] image de secours de l'article
 * @returns {string[]} sources à essayer, sans doublon ni valeur vide
 */
export function coverSources(image, fallbackImage) {
  return [...new Set([image, ...smallerYouTubeThumbs(image), fallbackImage].filter(Boolean))];
}

/** Pavé gris de YouTube : chargé « avec succès », mais large de 120 pixels. */
export function isYouTubePlaceholder(src, naturalWidth) {
  return /^https:\/\/i\.ytimg\.com\/vi\/[\w-]+\/\w+default\.jpg$/.test(src || '') && naturalWidth > 0 && naturalWidth <= 120;
}

/** `sddefault` et `hqdefault` sont en 4:3, avec des bandes noires incrustées. */
export function hasBlackBars(src) {
  return /^https:\/\/i\.ytimg\.com\/vi\/[\w-]+\/(?:sd|hq)default\.jpg$/.test(src || '');
}
