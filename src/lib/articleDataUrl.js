/** Adresse du fichier d'une actu, identique au build (préchargement) et dans la page. */
export const articleDataUrl = (base, key, buildId) => `${base}article-data/${key}.json?v=${buildId}`;
