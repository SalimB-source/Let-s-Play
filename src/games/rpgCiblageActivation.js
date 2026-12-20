import { cardById } from './rpgCards.js';
import { casesEmpreinte, largeurEntite } from './rpgEmpreinteBase.js';
import { positionDe, rangeeFacee } from './rpgChamp.js';
import { lignesActives, RPG_LIGNES_CASES } from './rpgLignes.js';
import { porteeDe } from './rpgPortees.js';
import { mobaPartageVoie } from './rpgMoba.js';

/** En classique, les dégâts ciblés atteignent la colonne à portée ainsi que
 * les cases immédiatement voisines, diagonales comprises. En Conquête, les
 * cinq cases physiques restent des colonnes, même si le centre est partagé.
 * Les anciens duels sans cases explicites utilisent l'ordre du camp. */
export function cibleDegatsActivationAccessible(duel, cote, source, campCible, cible, options = null) {
  if (!source || !cible || source.id === cible.id) return false;
  if (duel?.moba) {
    const colSource = source.emplacement;
    const colCible = cible.emplacement;
    const zoneMelee = Boolean(options?.zoneAttaqueSource || options?.porteeMelee);
    const memeColonneMoba = Boolean(options?.colonneMobaSource);
    return cote !== campCible && Number.isInteger(colSource) && Number.isInteger(colCible)
      && (memeColonneMoba ? colSource === colCible
        : zoneMelee ? Math.abs(colSource - colCible) <= 1 : colSource === colCible);
  }
  if (lignesActives(duel)) {
    const a = positionDe(source, cote);
    const b = positionDe(cible, campCible);
    if (!a || !b) return false;
    const porteeMelee = options?.zoneAttaqueSource || options?.porteeMelee
      || cardById(source.carteId)?.activation?.effet?.porteeMelee;
    if (porteeMelee) return b.rangee === rangeeFacee(a, cote) && Math.abs(a.colonne - b.colonne) <= 1;
    const rangees = Math.abs(a.rangee - b.rangee);
    const colonnes = Math.abs(a.colonne - b.colonne);
    // Le Sable étourdissant traverse le front dans sa colonne, sans
    // transformer la Gardienne en tireuse ni étendre les autres activations.
    const atteintFond = options?.atteintFond ?? cardById(source.carteId)?.activation?.effet?.atteintFond;
    const portee = atteintFond ? Math.max(2, porteeDe(source)) : porteeDe(source);
    return (colonnes === 0 && rangees > 0 && rangees <= portee)
      || (colonnes <= 1 && rangees <= 1 && (colonnes > 0 || rangees > 0));
  }
  const colonne = (camp, entite) => Number.isInteger(entite.emplacement)
    ? entite.emplacement : duel[camp]?.creatures?.findIndex(e => e.id === entite.id);
  const a = colonne(cote, source), b = colonne(campCible, cible);
  return Number.isInteger(a) && a >= 0 && Number.isInteger(b) && b >= 0
    && (cote === campCible ? Math.abs(a - b) === 1 : Math.abs(a - b) <= 1);
}

/** Même géométrie qu'une activation ciblée pour les arrivées et les morts.
 * Les alliés voisins en Conquête occupent deux cases distinctes d'une même
 * voie ; l'exception soi est réservée aux cartes qui l'autorisent. */
export function cibleEffetCreatureAccessible(duel, cote, source, campCible, cible, { cibleSoi = false, colonneSource = false } = {}) {
  if (!source || !cible) return false;
  if (source.id && source.id === cible.id) return cibleSoi;
  // Une arrivée explicitement globale vise tout le camp adverse, sans
  // distance, colonne ni voie ; les protections restent vérifiées par l'effet.
  if (cote !== campCible && cardById(source.carteId)?.arrivee?.porteeGlobale) return true;
  if (colonneSource) {
    const colonne = duel?.moba ? source?.emplacement : positionDe(source, cote)?.colonne;
    const colonneCible = duel?.moba ? cible?.emplacement : positionDe(cible, campCible)?.colonne;
    return Number.isInteger(colonne) && Number.isInteger(colonneCible) && colonne === colonneCible;
  }
  if (duel?.moba && cote === campCible) {
    return mobaPartageVoie(duel.moba, source.mobaLane, cible.mobaLane)
      && Number.isInteger(source.emplacement) && Number.isInteger(cible.emplacement)
      && Math.abs(source.emplacement - cible.emplacement) === 1;
  }
  return cibleDegatsActivationAccessible(duel, cote, source, campCible, cible);
}

/** Le Sonneur vise les ennemis devant ou en diagonale dans la première
 * rangée occupée ; une créature protégée fait néanmoins écran. En Conquête,
 * les cinq cases sont des colonnes sans rangée de fond. */
export function ciblesSonneur(duel, cote, source) {
  const adv = cote === 'joueur' ? 'sorcier' : 'joueur';
  const ennemis = (duel?.[adv]?.creatures ?? []).filter(e => e.pv > 0 && cardById(e.carteId)?.kind !== 'site');
  if (duel?.moba) return ennemis.filter(e => Number.isInteger(e.emplacement) && Number.isInteger(source?.emplacement)
    && Math.abs(e.emplacement - source.emplacement) <= 1).map(e => e.id);
  if (!lignesActives(duel)) {
    const colonneSource = Number.isInteger(source?.emplacement) ? source.emplacement : duel[cote].creatures.indexOf(source);
    return ennemis.filter(e => { const colonne = Number.isInteger(e.emplacement) ? e.emplacement : duel[adv].creatures.indexOf(e); return Math.abs(colonne - colonneSource) <= 1; }).map(e => e.id);
  }
  const origine = positionDe(source, cote);
  if (!origine) return [];
  const direction = cote === 'joueur' ? -1 : 1;
  const candidats = ennemis.map(e => ({ e, position: positionDe(e, adv) }))
    .filter(({ e, position }) => position && (position.rangee - origine.rangee) * direction > 0
      && (casesEmpreinte(position.index, largeurEntite(e)) ?? [position.index]).some(index => Math.abs(index % RPG_LIGNES_CASES - origine.colonne) <= 1));
  if (!candidats.length) return [];
  const premiere = Math.min(...candidats.map(({ position }) => (position.rangee - origine.rangee) * direction));
  return candidats.filter(({ position }) => (position.rangee - origine.rangee) * direction === premiere).map(({ e }) => e.id);
}

/** Restrictions imprimées des nouvelles activations, également relues après
 * une réponse ou une redirection. « À distance » n'est pas « Attaque ciblée ». */
export function cibleActivationRespecteRestrictions(cible, effet = {}) {
  if (!cible || cible.pv <= 0) return false;
  if ((effet.exclutSites || effet.distanceSeulement || effet.zoneAttaque || effet.porteeMelee
    || ['retour-main', 'renvoi-main'].includes(effet.type)) && cardById(cible.carteId)?.kind === 'site') return false;
  if (effet.distanceSeulement && !cible.distance) return false;
  return true;
}
