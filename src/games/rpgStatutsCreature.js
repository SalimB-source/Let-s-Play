import { duelCardById } from './rpgCards.js';

/** Rapidité imprimée ou temporaire permet d’agir malgré une arrivée récente.
 * Les sauvegardes créées avant le retour du mot-clé n'ont pas ce champ. */
export const rpgSouffreMalInvocation = (entite) => Boolean(entite?.malInvocation
  && !(entite.rapidite ?? (!entite.silence && duelCardById(entite.carteId)?.rapidite)) && !entite.rapiditeAccordee);

/** Une nouvelle présence sans Rapidité ne peut activer sa capacité avant le
 * début du prochain tour de son contrôleur. Avec Rapidité, elle l’utilise dès
 * son arrivée, comme son attaque. */
export const rpgActivationAttendProchainTour = (entite) => Boolean(entite && !entite.site && entite.kind !== 'site' && rpgSouffreMalInvocation(entite));
