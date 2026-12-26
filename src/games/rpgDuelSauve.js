/**
 * Le duel en cours, gardé sur l'appareil.
 *
 * Sur téléphone, le système ferme volontiers un onglet laissé en arrière-plan :
 * sans copie, le duel était perdu. Une copie est écrite chaque fois que la table
 * est au repos pendant le tour du joueur ; l'accueil propose alors « Reprendre ».
 *
 * On ne garde jamais un état intermédiaire (choix ouvert, combat déclaré, tour du
 * sorcier) : l'interface qui l'accompagne ne se restaure pas. Une page fermée
 * pendant le tour adverse rouvre donc la fin du dernier tour du joueur.
 */
import { cardById } from './rpgCards.js';
import { rpgNoterCompteurEntites, rpgSyncCompteurEntites, rpgVainqueur } from './rpgDuel.js';
import { etageHistoireParId } from './rpgStoryTours.js';
import { ecrireProgression, effacerProgression, lireProgression } from '../lib/progressionScope.js';

export const RPG_DUEL_SAUVE_STORAGE_KEY = 'letsplay_sablier_duel_v1';
/** À augmenter quand une règle rend les anciens duels injouables. */
export const RPG_DUEL_SAUVE_VERSION = 1;
const DUREE_MAX_MS = 14 * 24 * 60 * 60 * 1000;

const occupe = (valeur) => (Array.isArray(valeur) ? valeur.length > 0 : Boolean(valeur));

/** La table est-elle au repos, au tour du joueur ? */
export function duelSauvegardable(duel) {
  if (!duel || duel.pvp || duel.moba || duel.tour !== 'joueur' || rpgVainqueur(duel)) return false;
  if (duel.phase !== 'principale' && duel.phase !== 'principale2') return false;
  if (duel.annonce || duel.finDeTour || duel.combatDeclare || duel.fenetreReponse || duel.magieGratuite
    || duel.transitionRetours || occupe(duel.renfortsChoixFiles)) return false;
  return !Object.keys(duel).some((cle) => cle.endsWith('EnAttente') && occupe(duel[cle]));
}

/** Toutes les cartes du duel existent-elles encore au catalogue ? */
function cartesConnues(duel) {
  return ['joueur', 'sorcier'].every((cote) => {
    const camp = duel[cote];
    if (!camp || !Number.isFinite(camp.pv)) return false;
    const listes = ['deck', 'main', 'creatures', 'cimetiere'].map((nom) => camp[nom]);
    if (!listes.every(Array.isArray)) return false;
    return [...listes.flat(), ...(camp.structure ? [camp.structure] : [])]
      .every((entree) => Boolean(cardById(typeof entree === 'string' ? entree : entree?.carteId)));
  });
}

/** Écrit le duel s'il est au repos. Rend `false` si rien n'a été écrit. */
export function sauverDuel({ duel, etageId = null, deckId = null, plateauId = null, plateauAdverseId = null }, storage) {
  if (!duelSauvegardable(duel)) return false;
  rpgNoterCompteurEntites(duel);
  return ecrireProgression(RPG_DUEL_SAUVE_STORAGE_KEY, JSON.stringify({
    version: RPG_DUEL_SAUVE_VERSION, le: Date.now(), etageId, deckId, plateauId, plateauAdverseId, duel,
  }), storage);
}

export function effacerDuelSauve(storage) {
  return effacerProgression(RPG_DUEL_SAUVE_STORAGE_KEY, storage);
}

/** Le duel à reprendre, ou `null` s'il n'y en a pas ou s'il n'est plus jouable. */
export function chargerDuelSauve(storage, horloge = Date.now()) {
  const brut = lireProgression(RPG_DUEL_SAUVE_STORAGE_KEY, storage);
  if (!brut) return null;
  try {
    const sauve = JSON.parse(brut);
    const valable = sauve?.version === RPG_DUEL_SAUVE_VERSION
      && horloge - sauve.le < DUREE_MAX_MS
      && (!sauve.etageId || etageHistoireParId(sauve.etageId))
      && cartesConnues(sauve.duel) && duelSauvegardable(sauve.duel);
    return valable ? sauve : null;
  } catch {
    return null;
  }
}

/** À appeler au moment de rejouer : les prochaines entités ne doivent pas
 *  reprendre l'identifiant d'une créature déjà sur la table. */
export function preparerRepriseDuel(sauve) {
  rpgSyncCompteurEntites(sauve.duel);
  return sauve.duel;
}
