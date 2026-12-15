import { duelCardById } from './rpgCards.js';

/** Rapidité imprimée ou temporaire permet d’attaquer malgré une arrivée récente.
 * Les sauvegardes créées avant le retour du mot-clé n'ont pas ce champ. */
export const rpgSouffreMalInvocation = (entite) => Boolean(entite?.malInvocation
  && !(entite.rapidite ?? (!entite.silence && duelCardById(entite.carteId)?.rapidite)) && !entite.rapiditeAccordee);

/** Une nouvelle présence ne peut activer sa capacité avant le début du
 * prochain tour de son contrôleur, même avec Rapidité. Ce marqueur est aussi
 * conservé dans les sauvegardes et remis à zéro au début du tour du camp. */
export const rpgActivationAttendProchainTour = (entite) => Boolean(entite && !entite.site && entite.kind !== 'site' && entite.malInvocation);
