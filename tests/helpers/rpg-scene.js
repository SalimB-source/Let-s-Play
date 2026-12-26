import * as classique from '../../src/games/rpgDuel.js';
import * as moba from '../../src/games/rpgMobaLocal.js';
import { cardById } from '../../src/games/rpgCards.js';

/**
 * Mise en place d'un plateau de test.
 *
 * Les règles exigent son propre tour et de l'or pour poser une carte, puis un
 * tour d'attente avant d'attaquer. Un test qui installe une table pour vérifier
 * *un effet* n'a pas à rejouer cette économie : ces poses offrent le coût de la
 * carte et prêtent le tour au camp qui pose. Tout le reste (place, cible,
 * recette, arrivée) passe par le vrai moteur.
 *
 * Les tests de l'or, du tour ou du délai d'attaque utilisent le moteur direct.
 */
const enScene = (poser, { prete = false } = {}) => (duel, cote, carteId, ...suite) => {
  const camp = duel?.[cote];
  if (!camp) return poser(duel, cote, carteId, ...suite);
  const { tour } = duel;
  const or = camp.or ?? 0;
  duel.tour = cote;
  camp.or = or + (cardById(carteId)?.cost ?? 0);
  const resultat = poser(duel, cote, carteId, ...suite);
  duel.tour = tour;
  if (!resultat?.ok) camp.or = or;
  else if (prete && resultat.entite) {
    Object.assign(resultat.entite, { ready: true, malInvocation: false, interditePremierTour: false });
  }
  return resultat;
};

export const rpgJouerCreatureEnScene = enScene(classique.rpgJouerCreature);
export const rpgJouerArmeEnScene = enScene(classique.rpgJouerArme);
export const rpgMobaJouerCreatureEnScene = enScene(moba.rpgMobaJouerCreature);
export const rpgMobaJouerArmeEnScene = enScene(moba.rpgMobaJouerArme);
/** Comme ci-dessus, et la créature peut agir tout de suite. */
export const rpgJouerCreaturePrete = enScene(classique.rpgJouerCreature, { prete: true });
export const rpgMobaJouerCreaturePrete = enScene(moba.rpgMobaJouerCreature, { prete: true });
