import { rpgAvecCompteurEntitesIsole, rpgReglerHasard, rpgVainqueur } from './rpgDuel.js';
import { rpgAfflictionsVisuelles } from './rpgAfflictionsVisuelles.js';
import { rpgCiblesIndividuellesClassique, rpgDeclarerAttaqueIndividuelleClassique, rpgResoudreAttaqueIndividuelleClassique } from './rpgCombatIndividuelClassique.js';

/** Clé de l'adversaire lui-même dans les prévisions. */
export const CIBLE_SORCIER = 'sorcier';

const autre = (cote) => (cote === 'joueur' ? 'sorcier' : 'joueur');

const NOMS_ETATS = {
  gel: 'Gel', poison: 'Poison', degradation: 'Dégradation', brulure: 'Brûlure', etourdissement: 'Étourdie', silence: 'Silence',
  'entrave-attaque': 'Attaque entravée', 'entrave-blocage': 'Blocage entravé',
};
const etatsDe = (entite) => [entite.gelToursRestants > 0 && 'gel', ...rpgAfflictionsVisuelles(entite)].filter(Boolean);

/** Les états en toutes lettres, sur la carte comme au lecteur d'écran. */
export const nommerEtats = (etats) => etats.map((etat) => NOMS_ETATS[etat]);

/** Ce que devient une créature : PV perdus, si elle meurt, et ses chiffres. */
function sortDe(avant, camp, campAvant) {
  const apres = camp.creatures.find((e) => e.id === avant.id);
  if (apres) return { perte: Math.max(0, avant.pv - apres.pv), meurt: false, atk: apres.atk, pv: apres.pv,
    gagnes: etatsDe(apres).filter((etat) => !etatsDe(avant).includes(etat)), entite: apres };
  // Renvoyée en main, elle n'est pas morte.
  const enMain = (c) => c.main.filter((id) => id === avant.carteId).length;
  const meurt = enMain(camp) <= enMain(campAvant);
  return { perte: avant.pv, meurt, atk: avant.atk, pv: meurt ? 0 : avant.pv, gagnes: [], entite: null };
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
  const etat = ({ atk, pv, meurt, gagnes, entite }) => ({ atk, pv, meurt, gagnes, entite });
  return { degats: frappe.perte, tue: frappe.meurt, riposte: riposte.perte, meurt: riposte.meurt,
    fatal: rpgVainqueur(essai) === cote,
    // Les deux créatures telles qu'elles sortiront du combat.
    cible: cible ? etat(frappe) : null, attaquant: etat(riposte) };
}

/** L'issue sans les entités, pour savoir si le hasard y change quelque chose. */
const resume = (issue) => JSON.stringify(issue, (cle, valeur) => (cle === 'entite' ? valeur?.bouclier ?? 0 : valeur));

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
      const incertain = resume(issue) !== resume(chance);
      // Un état qui n'arrive qu'avec de la chance (gel à 16 %) est dit possible.
      const avecChance = (cle) => issue[cle] && { ...issue[cle],
        possibles: issue[cle].meurt ? [] : chance[cle].gagnes.filter((etat) => !issue[cle].gagnes.includes(etat)) };
      return { ...issue, fatal: issue.fatal && chance.fatal, incertain,
        cible: avecChance('cible'), attaquant: avecChance('attaquant') };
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
  if (issue.cible?.gagnes.length) phrases.push(`Cible : ${nommerEtats(issue.cible.gagnes).join(', ')}.`);
  if (issue.cible?.possibles.length) phrases.push(`Cible, peut-être : ${nommerEtats(issue.cible.possibles).join(', ')}.`);
  if (issue.attaquant?.gagnes.length) phrases.push(`Votre créature : ${nommerEtats(issue.attaquant.gagnes).join(', ')}.`);
  if (issue.attaquant?.possibles.length) phrases.push(`Votre créature, peut-être : ${nommerEtats(issue.attaquant.possibles).join(', ')}.`);
  if (issue.incertain) phrases.push('Le hasard peut changer ce résultat.');
  return phrases.join(' ');
}
