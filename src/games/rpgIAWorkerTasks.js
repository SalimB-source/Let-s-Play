import { rpgAvecCompteurEntitesIsole, rpgSyncCompteurEntites, rpgReglerHasard, rpgSorcierAnnonceSuivante } from './rpgDuel.js';
import { choisirActivationIA } from './rpgAI.js';
import { rngSeme } from './rpgHasard.js';
import { rpgMobaChoisirArmeIA, rpgMobaChoisirActivationIA, rpgMobaChoisirCreatureIA, rpgMobaChoisirMagieIA, rpgMobaChoisirAttaqueIndividuelleIA, rpgMobaChoisirEmbuscadeIA } from './rpgMobaAI.js';

/** Même logique de décision que le plateau, jamais de résolution réelle ici.
 * La graine voyage avec la demande : une reprise après panne ne relance pas
 * les choix aléatoires. Aucun état complet n'est renvoyé ni remplacé en UI.
 */
export function calculerDecisionIA({ type, instantane, graine }) {
  const duel = JSON.parse(instantane);
  const rng = rngSeme(graine);
  return rpgAvecCompteurEntitesIsole(() => {
    rpgSyncCompteurEntites(duel);
    rpgReglerHasard(duel, rng);
    switch (type) {
      case 'classique-annonce': {
        const debut = duel.log.length;
        const annonce = rpgSorcierAnnonceSuivante(duel, rng);
        return { annonce, messages: duel.log.slice(debut) };
      }
      case 'classique-activation':
        return choisirActivationIA(duel, 'sorcier', { ia: duel.sorcier.ia, rng });
      case 'moba-tour': {
        const armeIA = rpgMobaChoisirArmeIA(duel);
        const activationIA = rpgMobaChoisirActivationIA(duel);
        const creature = rpgMobaChoisirCreatureIA(duel);
        const magie = rpgMobaChoisirMagieIA(duel);
        const attaque = !armeIA && !activationIA && !creature && !magie
          ? rpgMobaChoisirAttaqueIndividuelleIA(duel, 'sorcier') : null;
        return { armeIA, activationIA, creature, magie, attaque };
      }
      case 'moba-reponse':
        return { embuscade: rpgMobaChoisirEmbuscadeIA(duel, 'sorcier'), magie: rpgMobaChoisirMagieIA(duel, 'sorcier', true) };
      default: throw new Error(`Décision IA inconnue : ${type}`);
    }
  });
}
