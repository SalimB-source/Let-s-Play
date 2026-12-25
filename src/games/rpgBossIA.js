/**
 * Le gardien du dernier étage économise pour poser son boss.
 *
 * Tant que le boss attend dans `camp.reserveBoss`, chaque dépense d'or passe
 * par `depensePermiseAvantBoss` : elle est acceptée si elle ne retarde pas
 * l'arrivée du boss, ou si le gardien risque de mourir avant de l'avoir payé.
 * Ce module ne fait que lire le duel.
 */
import { cardById } from './rpgCards.js';
import { RPG_BOSS_COUT } from './rpgBossTours.js';
import { rpgProchainRevenuOr } from './rpgRevenuOr.js';
import { RPG_STRUCTURE_PRIX, rpgNiveauStructure, rpgOrDuNiveau, structuresEvolutives } from './rpgStructuresNiveaux.js';
import { casesLibresPour, champMax, ligneDePose, lignesActives } from './rpgLignes.js';

/** Au-delà, compter plus loin ne change plus aucune décision. */
const HORIZON = 12;

export const bossEnReserve = (duel, cote = 'sorcier') => cardById(duel?.[cote]?.reserveBoss?.[0]);

/** Le nombre de tours à attendre avant de pouvoir payer le boss, avec la
 * meilleure suite d'améliorations de la Structure (une par tour). */
export function toursAvantBoss(duel, cote = 'sorcier', {
  or = duel[cote].or ?? 0,
  niveau = structuresEvolutives(duel) ? rpgNiveauStructure(duel[cote].structure) : 0,
  peutAmeliorer = !duel[cote].structureAmelioree,
} = {}) {
  // Le revenu prévu compte déjà l'or du niveau actuel de la Structure.
  const base = rpgProchainRevenuOr(duel, cote)
    - (structuresEvolutives(duel) ? rpgOrDuNiveau(rpgNiveauStructure(duel[cote].structure)) : 0);
  let etats = [{ or, niveau, peutAmeliorer }];
  for (let tours = 0; tours <= HORIZON; tours += 1) {
    if (etats.some((etat) => etat.or >= RPG_BOSS_COUT)) return tours;
    const suivants = new Map();
    for (const etat of etats) {
      const prix = etat.niveau && etat.peutAmeliorer ? RPG_STRUCTURE_PRIX[etat.niveau + 1] : null;
      const choix = [etat, ...(prix && etat.or >= prix ? [{ or: etat.or - prix, niveau: etat.niveau + 1 }] : [])];
      for (const { or: reste, niveau: n } of choix) {
        const total = reste + base + rpgOrDuNiveau(n);
        if (!(suivants.get(n)?.or >= total)) suivants.set(n, { or: total, niveau: n, peutAmeliorer: true });
      }
    }
    etats = [...suivants.values()];
  }
  return HORIZON + 1;
}

/** Le gardien mourrait-il avant d'avoir payé son boss ? Lecture du plateau
 * visible seulement : l'attaque adverse que ses propres créatures n'arrêtent pas. */
export function bossMenaceAvantArrivee(duel, cote = 'sorcier', tours = toursAvantBoss(duel, cote)) {
  const adv = cote === 'joueur' ? 'sorcier' : 'joueur';
  const vivantes = (c) => (duel[c].creatures ?? []).filter((e) => e.pv > 0 && cardById(e.carteId)?.kind !== 'site');
  const attaque = vivantes(adv).reduce((total, e) => total + Math.max(0, e.atk ?? 0), 0);
  const garde = vivantes(cote).reduce((total, e) => total + Math.max(0, e.atk ?? 0), 0);
  const vie = (duel[cote].pv ?? 0) + (duel[cote].bouclier ?? 0);
  return Math.max(0, attaque - garde / 2) * (tours + 1) >= vie * 0.6;
}

/** Dépenser `cout` maintenant est-il compatible avec l'arrivée du boss ? */
export function depensePermiseAvantBoss(duel, cote, cout) {
  if (!bossEnReserve(duel, cote) || !(cout > 0)) return true;
  const or = duel[cote].or ?? 0;
  const tours = toursAvantBoss(duel, cote);
  if (toursAvantBoss(duel, cote, { or: or - cout }) <= tours) return true;
  // Le boss est payable tout de suite : rien ne passe avant lui.
  return tours > 0 && bossMenaceAvantArrivee(duel, cote, tours);
}

/** Améliorer la Structure ne doit pas retarder le boss. */
export function ameliorationPermiseAvantBoss(duel, cote, prix) {
  if (!bossEnReserve(duel, cote)) return true;
  const niveau = rpgNiveauStructure(duel[cote].structure);
  return toursAvantBoss(duel, cote, { or: (duel[cote].or ?? 0) - prix, niveau: niveau + 1, peutAmeliorer: false })
    <= toursAvantBoss(duel, cote);
}

/** Cette pose prendrait-elle la dernière case où le boss peut arriver ? */
export function prendPlaceDuBoss(duel, cote, carte) {
  const boss = bossEnReserve(duel, cote);
  if (!boss || carte.id === boss.id || !['creature', 'hero'].includes(carte.kind)) return false;
  if (lignesActives(duel) && ligneDePose(carte) !== ligneDePose(boss)) return false;
  return casesLibresPour(duel[cote], boss, champMax(duel)).length <= 1;
}

/** La créature à sacrifier quand le boss est payé mais que sa ligne est
 * pleine : la moins précieuse de cette ligne, ou `null`. */
export function victimePourPlaceDuBoss(duel, cote = 'sorcier') {
  const boss = bossEnReserve(duel, cote);
  if (!boss || (duel[cote].or ?? 0) < RPG_BOSS_COUT || casesLibresPour(duel[cote], boss, champMax(duel)).length) return null;
  const surSaLigne = (e) => casesLibresPour(duel[cote], boss, champMax(duel), [e.id]).length > 0;
  return duel[cote].creatures.filter((e) => cardById(e.carteId)?.kind !== 'site' && surSaLigne(e))
    .sort((a, b) => (a.atk ?? 0) + (a.pv ?? 0) - (b.atk ?? 0) - (b.pv ?? 0))[0] ?? null;
}
