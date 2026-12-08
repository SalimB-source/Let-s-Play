import { carteEstArme } from './rpgCards.js';

/** Familles exclusives : les Structures et armes magiques ne sont pas des créatures/magies ordinaires. */
export function familleCarteAtelier(carte) {
  if (carte.structure) return 'structure';
  if (carteEstArme(carte)) return 'arme';
  if (['magie', 'instant', 'sorcery'].includes(carte.kind)) return 'magie';
  return carte.kind;
}

/** Recherche française tolérant accents et apostrophes typographiques. */
export function normaliserRechercheAtelier(texte) {
  return String(texte ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[’‘]/g, "'").toLocaleLowerCase('fr').trim();
}
