import { RPG_ASSOCIATIONS_SORTS } from './rpgAssociationsSorts.js';
/** Les sorts ne sont plus jouables ni distribués. Les acquisitions existantes,
 * fiches, identifiants et illustrations restent conservés pour les archives. */
export const RPG_SORTS_TRANSFERES = Object.freeze([
  'frappe-iaijutsu', 'papyrus', 'le-poids', 'haut-fond', 'trait-de-braise', 'brise-lame',
  'rempart-de-dunes', 'parade-du-verre', 'brisure-de-verre', 'ecueil', 'eclair-du-marteau',
  'poigne-de-givre', 'grand-voile-blanc', 'appat-de-la-meute', 'contresort-des-abimes',
  'silence-decume', 'maree-contraire', 'ressac', 'voile-de-la-lune-noire',
  ...Object.keys(RPG_ASSOCIATIONS_SORTS),
]);
const RETIRES = new Set(RPG_SORTS_TRANSFERES);
export const sortTransfere = (id) => RETIRES.has(id);
