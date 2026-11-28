/** Fiches conservées en archive pour les collections, decks et parties déjà sauvegardés.
 * Ces équipements ne sont plus proposés, achetés ou jouables. */
export const RPG_EQUIPEMENTS_RETIRES = Object.freeze([
  'licou-du-chien-de-sable', 'harnais-du-mehari', 'masque-du-guetteur',
]);
const RETIRES = new Set(RPG_EQUIPEMENTS_RETIRES);
export const equipementRetire = (id) => RETIRES.has(id);
