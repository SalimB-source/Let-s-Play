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

/** Un duel où l'or ne manque jamais : 100 pièces pour chaque camp. Pour les
 * tests qui posent un plateau et vérifient un effet, pas le prix des cartes. */
const enrichir = (creer) => (...options) => {
  const duel = creer(...options);
  duel.joueur.or = 100;
  duel.sorcier.or = 100;
  return duel;
};
export const rpgNouveauDuelRiche = enrichir(nouveauDuel);
export const rpgMobaNouveauDuelRiche = enrichir(nouveauDuelMoba);

/** Un duel riche et déjà bien entamé (tour 10) : les Sites et les effets
 * activés, refusés au tout début de la partie, y sont permis. */
const avancer = (creer) => (...options) => Object.assign(creer(...options), { premierTour: false, numeroTour: 10 });
export const rpgNouveauDuelAvance = avancer(rpgNouveauDuelRiche);
export const rpgMobaNouveauDuelAvance = avancer(rpgMobaNouveauDuelRiche);
