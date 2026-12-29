import { estEtourdie } from './rpgEtourdissement.js';
import { rpgAttaquantPourInfiltration } from './rpgInfiltration.js';
import { peutViserEnCombat } from './rpgClairvoyance.js';
import { choixAttaque, estDefenseur, volanteHorsDePortee } from './rpgDefenseur.js';
/** Règles de ciblage et bonus propres au combat individuel MOBA. */
import { cardColors, duelCardById } from './rpgCards.js';
import { rpgRedirectionAttaqueEncoreLegale, rpgEstProtegee, rpgSiteEveille } from './rpgDuel.js';
import { mobaVoie, mobaVoiesCombat, MOBA_SIDES } from './rpgMoba.js';

const autre = (side) => side === 'joueur' ? 'sorcier' : 'joueur';
const creature = (e) => e && duelCardById(e.carteId)?.kind !== 'site';

/** Aucune créature n'en couvre une autre : seuls comptent le vol, Infiltration
 * et les protections. Les Défenseurs sont lus ensuite par `choixAttaque`. */
function cibleAccessible(duel, attaquant, cible, ciblee) {
  if (estDefenseur(attaquant)) return false;
  if (!(creature(cible) || rpgSiteEveille(cible)) || !mobaVoiesCombat(duel.moba, cible.mobaLane).length) return false;
  if (rpgEstProtegee(cible, cardColors(duelCardById(attaquant.carteId)))) return false;
  return peutViserEnCombat(attaquant, cible) && (ciblee || !volanteHorsDePortee(attaquant, cible));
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
    // Un Défenseur protège toutes les voies de son camp.
    return { cibles: [...new Set(choix.flatMap((v) => v.cibles))], directe: choix.every((v) => v.directe) };
  }
  const voie = voieAttaque ?? voies[0];
  if (!voie) return { cibles: [], directe: false };
  const ciblee = Boolean(attaquant.coupRapide);
  const possibles = duel[autre(side)].creatures.filter((e) => cibleAccessible(duel, attaquant, e, ciblee));
  const { cibles, directe } = choixAttaque(attaquant, possibles);
  return { cibles: cibles.map((e) => e.id), directe };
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
    return choixAttaque(source, duel[autre(side)].creatures
      .filter((e) => cibleAccessible(duel, source, e, Boolean(cibleeAnnoncee)))).directe;
  }
  const cible = duel[autre(side)]?.creatures.find((e) => e.id === cibleId);
  return cibleAccessible(duel, source, cible, Boolean(cibleeAnnoncee));
}

/** Excédent avant la frappe, à n'utiliser que si les dégâts ont réellement porté. */
export function rpgMobaExcedentOverkill(attaquant, cible, degats) {
  if (!attaquant?.overkill || !cible) return 0;
  return Math.max(0, (Number(degats) || 0) - Math.max(0, Number(cible.def) || 0));
}
