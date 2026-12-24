import { cardById } from './rpgCards.js';
import { rpgNiveauStructure } from './rpgStructuresNiveaux.js';

/** Valeur des revenus futurs, pas de l'or déjà en poche. Lecture publique et
 * sans mutation : utilisable aussi dans les simulations des deux cerveaux. */
export function rpgValeurEconomieIA(duel, cote) {
  const camp = duel[cote];
  const tours = Math.max(0, Number(camp.toursRevenuOr) || 0);
  // Investir surtout aux premiers tours et tant que les grosses cartes ne
  // sont pas encore finançables. Ne pas remplir le plateau de banques.
  const horizon = tours <= 4 ? 14 : tours <= 7 ? 7 : 2;
  const budget = (camp.or ?? 0) >= 6 ? 0.2 : 1;
  const sources = (camp.creatures ?? []).filter((e) => (e.pv > 0 || e.heures?.restants > 0) && cardById(e.carteId)?.site?.orParTour);
  let valeur = 0;
  for (const [index, entite] of sources.entries()) {
    const site = cardById(entite.carteId).site;
    const attente = entite.siteEveille ? 0 : Math.max(0, entite.heures?.restants ?? site.compteurs ?? 0);
    valeur += Math.max(0, horizon - attente * 2) * (site.orParTour + Math.max(0, rpgNiveauStructure(entite) - 1)) / (site.intervalleOr || 1)
      * budget / (1 + index * 2);
  }
  // À faible vie face à une attaque forte, développer l'économie attend.
  if (!duel.moba) {
    const adv = cote === 'joueur' ? 'sorcier' : 'joueur';
    const menace = (duel[adv]?.creatures ?? []).reduce((n, e) => n + Math.max(0, e.atk ?? 0), 0);
    if (menace >= Math.max(1, (camp.pv ?? 0) + (camp.bouclier ?? 0)) * 0.6) valeur *= 0.1;
  }
  return valeur;
}

/** Gain marginal d'une nouvelle source ; les règles de paiement et de pose
 * restent vérifiées par les moteurs, jamais contournées par cette préférence. */
export function rpgBonusSourceOrIA(duel, cote, carte) {
  if (!carte.site?.orParTour) return 0;
  const camp = duel[cote];
  const copie = { ...duel, [cote]: { ...camp, creatures: [...camp.creatures, {
    carteId: carte.id, pv: carte.site.pv || 1, siteEveille: !carte.site.compteurs,
    heures: { restants: carte.site.compteurs || 0 },
  }] } };
  return rpgValeurEconomieIA(copie, cote) - rpgValeurEconomieIA(duel, cote);
}

/** Une menace durable permet de convertir la réserve en pression plutôt que
 * multiplier les petits corps. Ni le prix seul, ni un jeton éphémère ne suffit. */
export function rpgValeurGrosseCreatureIA(entite) {
  const carte = cardById(entite.carteId);
  if (!['creature', 'hero'].includes(carte?.kind) || carte.ephemere || carte.furtif || !(entite.pv > 0)) return 0;
  const force = Math.max(0, entite.atk ?? 0);
  const solidite = Math.min(1, entite.pv / Math.max(1, carte.def ?? 1));
  return Math.max(0, (carte.cost ?? 0) - 3) * Math.min(2, force * 0.4) * solidite;
}
