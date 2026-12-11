import { duelCardById } from './rpgCards.js';

export const RPG_REVENU_OR_BASE = 2;
export const RPG_BONUS_RECONSTRUCTION_OR = 1;

/** Le plateau du propriétaire fait foi, pas l'aptitude à attaquer ce tour-ci.
 * Défenseurs, jetons, créatures gelées/étourdies comptent ; ni Sites ni
 * Structures, ni morts, ni cartes en main, en cale ou en attente de retour.
 * Lecture seule, identique dans les vues PvP et les anciennes sauvegardes. */
export function rpgBonusReconstructionOr(duel, cote = 'joueur') {
  const combattant = (duel?.[cote]?.creatures ?? []).some((entite) => {
    const carte = duelCardById(entite.carteId);
    // Les fiches brutes de créature n'ont pas toujours de champ `kind`.
    return entite.pv > 0 && !entite.site && !entite.structure
      && carte?.kind !== 'site' && !carte?.structure;
  });
  return combattant ? 0 : RPG_BONUS_RECONSTRUCTION_OR;
}

/** Revenu garanti à cet instant, hors sources et effets de cartes. */
export function rpgRevenuDebutTourOr(duel, cote = 'joueur') {
  return RPG_REVENU_OR_BASE + rpgBonusReconstructionOr(duel, cote);
}

/** Revenu au prochain début de tour, avant le retrait des compteurs d’Heures.
 * Un site qui s’éveillera à ce moment-là ne produit donc pas encore d’or.
 * Lecture seule : aucun compteur de production ni état du duel n’est modifié. */
export function rpgProchainRevenuSiteOr(entite) {
  const config = duelCardById(entite.carteId)?.site;
  if (!entite.siteEveille || entite.pv <= 0 || !config?.orParTour) return 0;
  const prochain = (entite.toursProductionOr ?? 0) + 1;
  return prochain % (config.intervalleOr ?? 1) === 0 ? config.orParTour : 0;
}

/** Prime d’Heures déjà programmée pour le prochain tour (ex. Guetteur).
 * Comme le moteur, les anciennes sauvegardes du Guetteur lisent sa fiche. */
function prochainGainHeuresOr(entite) {
  if (entite.pv <= 0 || !entite.heures || entite.heures.restants > 1) return 0;
  const carte = duelCardById(entite.carteId);
  if (carte?.kind === 'site') return 0;
  const final = carte?.id === 'guetteur-du-beffroi' ? carte.arrivee.effetFinal : entite.heures.effet;
  const effets = Array.isArray(final) ? final : (final ? [final] : []);
  return effets.reduce((total, effet) => total + (effet.type === 'gain-or'
    ? Math.max(0, Math.floor(Number(effet.amount) || 0)) : 0), 0);
}

/** Revenu prévu à plateau inchangé : base, reconstruction, sources actives et primes d’Heures.
 * Les gains conditionnels (combat, sacrifice, mort, activation…) sont exclus. */
export function rpgProchainRevenuOr(duel, cote = 'joueur') {
  return rpgRevenuDebutTourOr(duel, cote) + (duel?.[cote]?.creatures ?? [])
    .reduce((total, entite) => total + rpgProchainRevenuSiteOr(entite) + prochainGainHeuresOr(entite), 0);
}
