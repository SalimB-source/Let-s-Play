import { estEtourdie } from './rpgEtourdissement.js';
import { rpgAttaquantPourInfiltration } from './rpgInfiltration.js';
import { peutViserEnCombat } from './rpgClairvoyance.js';
import { attaqueDirectePermise, defenseurImposePriorite, cibleAttaquePermiseDefenseur, volanteHorsDePortee } from './rpgDefenseur.js';
/** Règles de ciblage et bonus propres au combat individuel MOBA. */
import { cardColors, duelCardById } from './rpgCards.js';
import { rpgRedirectionAttaqueEncoreLegale, rpgEstProtegee, rpgSiteEveille } from './rpgDuel.js';
import { mobaVoie, mobaVoiesCombat, mobaPartageVoie, MOBA_SIDES } from './rpgMoba.js';

const autre = (side) => side === 'joueur' ? 'sorcier' : 'joueur';
const creature = (e) => e && duelCardById(e.carteId)?.kind !== 'site';

function cibleAccessible(duel, side, attaquant, cible, ciblee, ignorerEcran = false) {
  if (!cibleAttaquePermiseDefenseur(attaquant, cible)) return false;
  if (!(creature(cible) || rpgSiteEveille(cible)) || !mobaVoiesCombat(duel.moba, cible.mobaLane).length) return false;
  if (rpgEstProtegee(cible, cardColors(duelCardById(attaquant.carteId)))) return false;
  if (!peutViserEnCombat(attaquant, cible) || !(ciblee || attaquant.envol || attaquant.distance || !cible.envol)) return false;
  if (ignorerEcran || ciblee || attaquant.envol || !cible.distance) return true;
  const adverse = autre(side);
  return !duel[adverse].creatures.some((devant) => devant.id !== cible.id && creature(devant)
    && devant.pv > 0 && !devant.distance && !volanteHorsDePortee(attaquant, devant)
    && mobaPartageVoie(duel.moba, devant.mobaLane, cible.mobaLane));
}

/** Cibles légales depuis une voie donnée. Pour le centre conquis, sans voie
 * explicite, réunit les choix des deux voies sans les doubler. */
export function rpgMobaCiblesIndividuelles(duel, side, attackerId, voieAttaque = null) {
  if (!MOBA_SIDES.includes(side) || !duel?.moba) return { cibles: [], directe: false };
  const attaquant = duel[side]?.creatures.find((e) => e.id === attackerId);
  if (!creature(attaquant)) return { cibles: [], directe: false };
  const voies = mobaVoiesCombat(duel.moba, attaquant.mobaLane);
  if (voieAttaque && !voies.includes(voieAttaque)) return { cibles: [], directe: false };
  if (!voieAttaque && voies.length > 1) {
    const choix = voies.map((voie) => rpgMobaCiblesIndividuelles(duel, side, attackerId, voie));
    // Une frappe directe centrale doit être légale sur toutes les voies
    // partagées ; une seule voie occupée suffit à fermer la ligne du sorcier.
    return { cibles: [...new Set(choix.flatMap((v) => v.cibles))], directe: choix.every((v) => v.directe) };
  }
  const voie = voieAttaque ?? voies[0];
  if (!voie) return { cibles: [], directe: false };
  const ciblee = Boolean(attaquant.coupRapide);
  const ennemis = duel[autre(side)].creatures;
  const possibles = ennemis.filter((e) => cibleAccessible(duel, side, attaquant, e, ciblee));
  // Les Défenseurs attirent les attaques de toutes les voies ; Infiltration
  // garde son exception, mais Attaque ciblée et Envol ne la contournent plus.
  const prioritaires = attaquant.infiltration ? [] : ennemis.filter((e) =>
    defenseurImposePriorite(e, ennemis, { duel, cote: autre(side) })
      && cibleAccessible(duel, side, attaquant, e, ciblee));
  const ennemisVoie = ennemis.filter(e => (creature(e) || rpgSiteEveille(e)) && mobaPartageVoie(duel.moba, e.mobaLane, voie));
  const atteignablesVoie = ennemisVoie.filter(e => cibleAccessible(duel, side, attaquant, e, ciblee));
  return {
    cibles: (prioritaires.length ? prioritaires : possibles).map((e) => e.id),
    // Une voie vide reste attaquable directement, sauf si un Défenseur attire
    // l’attaque depuis une autre voie.
    directe: !prioritaires.length && attaqueDirectePermise(attaquant, ennemisVoie, atteignablesVoie, { duel, cote: autre(side) }),
  };
}

/** La voie choisie reste fixe ; une frappe directe devenue interdite est annulée. */
export function rpgMobaCibleIndividuelleEncoreLegale(duel, side, attackerId, cibleId, cibleeAnnoncee, voieAnnoncee, infiltrationAnnoncee = false) {
  if (!MOBA_SIDES.includes(side) || !duel?.moba || duel.moba.winner || duel.moba.centerChoice) return false;
  const attaquant = duel[side]?.creatures.find((e) => e.id === attackerId);
  if (!creature(attaquant) || estEtourdie(attaquant) || !mobaVoiesCombat(duel.moba, attaquant.mobaLane).includes(voieAnnoncee) || !mobaVoie(duel.moba, voieAnnoncee)?.active) return false;
  if (cibleeAnnoncee && !attaquant.coupRapide) return false;
  if (duel.combatDeclare?.cibleIndividuelle?.redirigeePar)
    return rpgRedirectionAttaqueEncoreLegale(duel, side, attackerId, cibleId);
  const source = rpgAttaquantPourInfiltration(attaquant, infiltrationAnnoncee);
  if (cibleId === null) {
    const adversaires = duel[autre(side)].creatures;
    const defenseursPrioritaires = !source.infiltration && adversaires.some(e =>
      defenseurImposePriorite(e, adversaires, { duel, cote: autre(side) })
        && cibleAccessible(duel, side, source, e, Boolean(cibleeAnnoncee)));
    const adversairesVoie = adversaires.filter(e => (creature(e) || rpgSiteEveille(e))
      && mobaPartageVoie(duel.moba, e.mobaLane, voieAnnoncee));
    const atteignablesVoie = adversairesVoie.filter(e => cibleAccessible(duel, side, source, e, Boolean(cibleeAnnoncee)));
    return !defenseursPrioritaires
      && attaqueDirectePermise(source, adversairesVoie, atteignablesVoie, { duel, cote: autre(side) });
  }
  const cible = duel[autre(side)]?.creatures.find((e) => e.id === cibleId);
  return cibleAccessible(duel, side, source, cible, Boolean(cibleeAnnoncee));
}

/** Excédent avant la frappe, à n'utiliser que si les dégâts ont réellement porté. */
export function rpgMobaExcedentOverkill(attaquant, cible, degats) {
  if (!attaquant?.overkill || !cible) return 0;
  return Math.max(0, (Number(degats) || 0) - Math.max(0, Number(cible.def) || 0));
}
