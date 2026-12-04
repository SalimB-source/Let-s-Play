/** Magies rapides et contresorts dont l'effet reste porté par une créature.
 * Leurs fiches restent lisibles pour les sauvegardes et les effets différés,
 * mais elles ne sont pas jouables ni collectionnables. Les sorcelleries sont
 * de nouveau dans le catalogue, sans supprimer les capacités des créatures.
 * Le nom historique est conservé pour les filtres et migrations de decks. */
export const RPG_SORTS_TRANSFERES = Object.freeze([
  'frappe-iaijutsu', 'papyrus', 'le-poids', 'haut-fond', 'trait-de-braise', 'brise-lame',
  'rempart-de-dunes', 'parade-du-verre', 'brisure-de-verre', 'ecueil', 'eclair-du-marteau',
  'poigne-de-givre', 'grand-voile-blanc', 'appat-de-la-meute', 'contresort-des-abimes',
  'silence-decume', 'maree-contraire', 'ressac', 'voile-de-la-lune-noire',
]);
const RETIRES = new Set(RPG_SORTS_TRANSFERES);
export const sortTransfere = (id) => RETIRES.has(id);
