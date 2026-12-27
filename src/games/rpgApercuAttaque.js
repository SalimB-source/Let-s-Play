import { rpgAvecCompteurEntitesIsole, rpgReglerHasard, rpgVainqueur } from './rpgDuel.js';
import { rpgCiblesIndividuellesClassique, rpgDeclarerAttaqueIndividuelleClassique, rpgResoudreAttaqueIndividuelleClassique } from './rpgCombatIndividuelClassique.js';

/** Clé de l'adversaire lui-même dans les prévisions. */
export const CIBLE_SORCIER = 'sorcier';

const autre = (cote) => (cote === 'joueur' ? 'sorcier' : 'joueur');

/** Ce que devient une créature : PV perdus, si elle meurt, et ses chiffres. */
function sortDe(avant, camp, campAvant) {
  const apres = camp.creatures.find((e) => e.id === avant.id);
  if (apres) return { perte: Math.max(0, avant.pv - apres.pv), meurt: false, atk: apres.atk, pv: apres.pv };
  // Renvoyée en main, elle n'est pas morte.
  const enMain = (c) => c.main.filter((id) => id === avant.carteId).length;
  const meurt = enMain(camp) <= enMain(campAvant);
  return { perte: avant.pv, meurt, atk: avant.atk, pv: meurt ? 0 : avant.pv };
}

/** Joue l'attaque avec les vraies règles sur une copie du duel. */
function simuler(duel, cote, attaquantId, cibleId, jet) {
  const essai = structuredClone({ ...duel, log: [] });
  rpgReglerHasard(essai, () => jet);
  if (!rpgDeclarerAttaqueIndividuelleClassique(essai, cote, attaquantId, cibleId).ok) return null;
  // Une réponse visible peut suspendre le combat : son issue n'est pas connue.
  if (!rpgResoudreAttaqueIndividuelleClassique(essai, cote).ok) return null;
  const adv = autre(cote);
  const attaquant = duel[cote].creatures.find((e) => e.id === attaquantId);
  const cible = cibleId && duel[adv].creatures.find((e) => e.id === cibleId);
  const frappe = cible ? sortDe(cible, essai[adv], duel[adv]) : { perte: Math.max(0, duel[adv].pv - essai[adv].pv), meurt: false };
  const riposte = sortDe(attaquant, essai[cote], duel[cote]);
  const etat = ({ atk, pv, meurt }) => ({ atk, pv, meurt });
  return { degats: frappe.perte, tue: frappe.meurt, riposte: riposte.perte, meurt: riposte.meurt,
    fatal: rpgVainqueur(essai) === cote,
    // Les deux créatures telles qu'elles sortiront du combat.
    cible: cible ? etat(frappe) : null, attaquant: etat(riposte) };
}

/**
 * L'issue d'une attaque avant de la lancer, ou `null` si elle ne peut pas être
 * annoncée. Les deux jets extrêmes sont joués : `incertain` dit qu'une esquive,
 * un blocage ou un critique peut changer le résultat. Les chiffres sont alors
 * ceux du coup ordinaire, et un coup fatal n'est promis que s'il est certain.
 * La réponse que l'adversaire garde en main n'est jamais lue.
 */
export function prevoirAttaque(duel, cote, attaquantId, cibleId = null) {
  try {
    return rpgAvecCompteurEntitesIsole(() => {
      const issue = simuler(duel, cote, attaquantId, cibleId, 0.99);
      const chance = issue && simuler(duel, cote, attaquantId, cibleId, 0);
      if (!chance) return null;
      return { ...issue, fatal: issue.fatal && chance.fatal, incertain: JSON.stringify(issue) !== JSON.stringify(chance) };
    });
  } catch {
    return null;
  }
}

/** Les issues de toutes les cibles légales, par identifiant. */
export function prevoirAttaques(duel, cote, attaquantId) {
  const { cibles, directe } = rpgCiblesIndividuellesClassique(duel, cote, attaquantId);
  return new Map([...cibles.map((id) => [id, prevoirAttaque(duel, cote, attaquantId, id)]),
    ...(directe ? [[CIBLE_SORCIER, prevoirAttaque(duel, cote, attaquantId)]] : [])]
    .filter(([, issue]) => issue));
}

/** L'issue en toutes lettres, pour les lecteurs d'écran. */
export function decrireIssue(issue) {
  if (!issue) return undefined;
  if (issue.fatal) return 'Coup fatal : cette attaque gagne le duel.';
  const phrases = [issue.tue ? 'La cible meurt.' : issue.degats ? `Inflige ${issue.degats}.` : 'Aucun dégât.'];
  if (issue.meurt) phrases.push('Votre créature meurt.');
  else if (issue.riposte) phrases.push(`Votre créature perd ${issue.riposte}.`);
  if (issue.incertain) phrases.push('Le hasard peut changer ce résultat.');
  return phrases.join(' ');
}
