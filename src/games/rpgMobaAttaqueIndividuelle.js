import { estEtourdie } from './rpgEtourdissement.js';
import { rpgAttaquantPourInfiltration } from './rpgInfiltration.js';
import { peutViserEnCombat } from './rpgClairvoyance.js';
import { attaqueDirectePermise, defenseurImposePriorite, cibleAttaquePermiseDefenseur } from './rpgDefenseur.js';
/** Règles de ciblage et bonus propres au combat individuel MOBA. */
import { cardColors, duelCardById } from './rpgCards.js';
import { rpgRedirectionAttaqueEncoreLegale, rpgEstProtegee, rpgSiteEveille } from './rpgDuel.js';
import { mobaVoie, mobaVoiesCombat, mobaPartageVoie, MOBA_SIDES } from './rpgMoba.js';

const autre = (side) => side === 'joueur' ? 'sorcier' : 'joueur';
const creature = (e) => e && duelCardById(e.carteId)?.kind !== 'site';

function cibleAccessible(duel, attaquant, cible, ciblee, voieAttaque) {
  if (!cibleAttaquePermiseDefenseur(attaquant, cible)) return false;
  if (!(creature(cible) || rpgSiteEveille(cible)) || !mobaVoiesCombat(duel.moba, cible.mobaLane).length) return false;
  if (rpgEstProtegee(cible, cardColors(duelCardById(attaquant.carteId)))) return false;
  if (!peutViserEnCombat(attaquant, cible)) return false;
  if (ciblee) return true;
  return mobaPartageVoie(duel.moba, cible.mobaLane, voieAttaque)
    && (attaquant.envol || attaquant.distance || !cible.envol);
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
    return { cibles: [...new Set(choix.flatMap((v) => v.cibles))], directe: choix.some((v) => v.directe) };
  }
  const voie = voieAttaque ?? voies[0];
  if (!voie) return { cibles: [], directe: false };
  const ciblee = Boolean(attaquant.coupRapide);
  const possibles = duel[autre(side)].creatures.filter((e) => cibleAccessible(duel, attaquant, e, ciblee, voie));
  const prioritaires = attaquant.infiltration ? [] : possibles.filter((e) => mobaPartageVoie(duel.moba, e.mobaLane, voie) && defenseurImposePriorite(e, duel[autre(side)].creatures, { duel, cote: autre(side) }));
  const adversairesVoie = duel[autre(side)].creatures.filter((e) => (creature(e) || rpgSiteEveille(e)) && mobaPartageVoie(duel.moba, e.mobaLane, voie));
  return {
    cibles: (prioritaires.length ? prioritaires : possibles).map((e) => e.id),
    // Rien d'atteignable dans cette voie ⇒ le sorcier est à découvert, même
    // derrière une créature volante (règle symétrique du duel classique).
    directe: attaqueDirectePermise(attaquant, adversairesVoie, possibles, { duel, cote: autre(side) }),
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
    const adversaires = duel[autre(side)].creatures.filter((e) => (creature(e) || rpgSiteEveille(e)) && mobaPartageVoie(duel.moba, e.mobaLane, voieAnnoncee));
    const possibles = adversaires.filter((e) => cibleAccessible(duel, source, e, Boolean(cibleeAnnoncee), voieAnnoncee));
    return attaqueDirectePermise(source, adversaires, possibles, { duel, cote: autre(side) });
  }
  const cible = duel[autre(side)]?.creatures.find((e) => e.id === cibleId);
  return cibleAccessible(duel, source, cible, Boolean(cibleeAnnoncee), voieAnnoncee);
}

/** Excédent avant la frappe, à n'utiliser que si les dégâts ont réellement porté. */
export function rpgMobaExcedentOverkill(attaquant, cible, degats) {
  if (!attaquant?.overkill || !cible) return 0;
  return Math.max(0, (Number(degats) || 0) - Math.max(0, Number(cible.def) || 0));
}
