import { cardArtId } from './rpgCards.js';
import { alternativeDeCarte } from './rpgCardArtAlternatives.js';
import { ARTS_LARGES_LIVRES } from './rpg-card-art-large.js';

/** Nommées explicitement : le navigateur ne peut pas parcourir le dossier public. */
const LARGEURS = [
  ['landscape', 'cards/landscape'],
  ['alt', 'cards/landscape/alt'],
  ['alt', 'cards/landscape/plein/alt'],
  ['plein', 'cards/landscape/plein'],
];
const ARTS_LARGES = Object.fromEntries([
  'landscape',
  'alt',
  'plein',
  'plein/alt',
].map((nom) => [nom, new Set]));

/**
 * Enregistre uniquement les prolongements des faces écrites. Le résolveur du
 * plateau garde ses propres règles : cartes de table, hologrammes et
 * animations ne changent pas. Les ensembles sont générés à partir des fichiers
 * livrés, sans deviner une correspondance entre des poses différentes.
 */
export function definirArtsLargeEcrite(arts) {
  for (const nom of Object.keys(ARTS_LARGES)) ARTS_LARGES[nom].clear();
  for (const [nom, ids] of Object.entries(arts)) {
    if (!ARTS_LARGES[nom]) throw new Error(`Répertoire d'illustration écrite inconnu : ${nom}`);
    for (const id of ids) ARTS_LARGES[nom].add(id);
  }
}

export function artLargeEcrite(carte, { furie = false } = {}) {
  if (!carte) return null;
  const id = cardArtId(carte);
  const base = import.meta.env?.BASE_URL ?? '/';
  const alternative = alternativeDeCarte(carte);
  for (const [cle, dossier] of LARGEURS) {
    const nom = `${id}${furie ? '-furie' : ''}`;
    if (!ARTS_LARGES[cle].has(nom)) continue;
    const revision = id === 'archonte-du-sablier-noir' ? 'orbe-chaos-v2'
      : dossier.includes('plein/') ? (id === 'tojiro-le-pourfendeur' && alternative ? 4 : 2) : 'landscape-v1';
    return `${base}${dossier}/${nom}.jpg?v=${revision}`;
  }
  return null;
}

/** Sans variante, conserver la peinture choisie plutôt qu'imposer une autre
 * illustration de la même carte. Le module principal gère WebP et révisions. */
export function cardArtEcrite(carte, portrait, options) {
  return artLargeEcrite(carte, options) ?? portrait;
}

definirArtsLargeEcrite(ARTS_LARGES_LIVRES);
