import { duelCardById } from './rpgCards.js';
import { rpgNumeroTour } from './rpgInvocation.js';

/** Revenu de base selon le tour personnel du camp : 1 or au premier, puis
 * 2 dès le deuxième, 3 dès le quatrième et 4 à partir du septième. */
export const RPG_PALIERS_REVENU_OR = Object.freeze([
  Object.freeze({ tour: 1, or: 1 }),
  Object.freeze({ tour: 2, or: 2 }),
  Object.freeze({ tour: 4, or: 3 }),
  Object.freeze({ tour: 7, or: 4 }),
]);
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

export function rpgRevenuBaseOr(tourPersonnel) {
  const tour = Math.max(1, Math.floor(Number(tourPersonnel) || 1));
  return RPG_PALIERS_REVENU_OR.findLast((palier) => tour >= palier.tour).or;
}

/** Tours personnels déjà commencés par ce camp, tour en cours compris. Les
 * anciennes sauvegardes sans compteur le déduisent du numéro global : le camp
 * actif a toujours commencé autant de tours que l'autre, ou un de plus. */
export function rpgToursRevenuOr(duel, cote = 'joueur') {
  const compteur = duel?.[cote]?.toursRevenuOr;
  if (compteur != null) return Math.max(0, Math.floor(Number(compteur) || 0));
  const numero = rpgNumeroTour(duel ?? {});
  return duel?.tour === cote ? Math.ceil(numero / 2) : Math.floor(numero / 2);
}

/** Revenu garanti au tour personnel indiqué, hors sources et effets de cartes. */
export function rpgRevenuDebutTourOr(duel, cote = 'joueur', tourPersonnel = rpgToursRevenuOr(duel, cote)) {
  return rpgRevenuBaseOr(tourPersonnel) + rpgBonusReconstructionOr(duel, cote);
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

/** Prime d’Heures déjà programmée pour le prochain tour.
 * Les anciens compteurs du Guetteur sont sans effet, comme dans le moteur. */
function prochainGainHeuresOr(entite) {
  if (entite.pv <= 0 || !entite.heures || entite.heures.restants > 1) return 0;
  const carte = duelCardById(entite.carteId);
  if (carte?.kind === 'site') return 0;
  if (carte?.id === 'guetteur-du-beffroi') return 0;
  const final = entite.heures.effet;
  const effets = Array.isArray(final) ? final : (final ? [final] : []);
  return effets.reduce((total, effet) => total + (effet.type === 'gain-or'
    ? Math.max(0, Math.floor(Number(effet.amount) || 0)) : 0), 0);
}

/** Revenu prévu à plateau inchangé : base, reconstruction, sources actives et primes d’Heures.
 * Les gains conditionnels (combat, sacrifice, mort, activation…) sont exclus. */
export function rpgProchainRevenuOr(duel, cote = 'joueur') {
  return rpgRevenuDebutTourOr(duel, cote, rpgToursRevenuOr(duel, cote) + 1) + (duel?.[cote]?.creatures ?? [])
    .reduce((total, entite) => total + rpgProchainRevenuSiteOr(entite) + prochainGainHeuresOr(entite), 0);
}
