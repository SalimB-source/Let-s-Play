import { rpgNouveauDuel as nouveauDuel } from '../../src/games/rpgDuel.js';
import { rpgMobaNouveauDuel as nouveauDuelMoba } from '../../src/games/rpgMobaLocal.js';

/** Un duel dont chaque camp a 1 or de plus : de quoi payer dès le premier tour
 * la carte de coût 2 dont le test a besoin, sans tester l'économie. */
const doter = (creer) => (...options) => {
  const duel = creer(...options);
  duel.joueur.or += 1;
  duel.sorcier.or += 1;
  return duel;
};
export const rpgNouveauDuel = doter(nouveauDuel);
export const rpgMobaNouveauDuel = doter(nouveauDuelMoba);
