/**
 * Progression de la Conquête (anciennement « mode Histoire »).
 *
 * Les victoires, l’archive de l’ancienne campagne et la nouvelle chronique
 * sont sauvegardées ensemble (v3, migrations v2 et v1). Un étage est
 * débloqué s'il est le premier de sa tour, ou si l'étage
 * précédent de la même tour est déblayé. Chaque duel repart à zéro (deck
 * complet, PV pleins) — rien n'est reporté d'un étage à l'autre.
 *
 * Le stockage suit la convention du dépôt (`cityRushProgress.js`) : accès
 * `localStorage` tolérant (mode privé, iframe : `null`), écriture silencieuse,
 * lecture normalisée — une sauvegarde corrompue ou venue d'un autre catalogue
 * ne casse jamais le menu.
 */

import { etageHistoireParId, etagePrecedent, tourHistoireParId, tourPrecedente, tousLesEtages } from './rpgStoryTours.js';
import {
  ecrireProgression,
  effacerProgression,
  lireProgression,
  stockageProgression,
} from '../lib/progressionScope.js';

import { normaliserRecitHistoire } from './rpgStoryFlow.js';
import {
  conqueteRecitVide,
  fusionnerRecitsConquete,
  normaliserRecitConquete,
  lireSceneConquete,
  choisirDansTour,
  entendreGardien,
} from './rpgConqueteRecit.js';

export const RPG_STORY_LEGACY_STORAGE_KEY = 'letsplay_sablier_histoire_v1';
export const RPG_STORY_PREVIOUS_STORAGE_KEY = 'letsplay_sablier_histoire_v2';
export const RPG_STORY_STORAGE_KEY = 'letsplay_sablier_histoire_v3';
export const RPG_STORY_STORAGE_KEYS = Object.freeze([
  RPG_STORY_STORAGE_KEY,
  RPG_STORY_PREVIOUS_STORAGE_KEY,
  RPG_STORY_LEGACY_STORAGE_KEY,
]);

const ecouteursProgression = new Set();

/** Abonne un écouteur aux écritures locales de progression Histoire. */
export function abonnerProgressionHistoire(ecouteur) {
  if (typeof ecouteur !== 'function') return () => {};
  ecouteursProgression.add(ecouteur);
  return () => {
    ecouteursProgression.delete(ecouteur);
  };
}

function notifierProgressionHistoire(progression) {
  for (const ecouteur of ecouteursProgression) {
    try {
      ecouteur(progression);
    } catch {
      // Un écouteur défaillant ne doit jamais bloquer la sauvegarde.
    }
  }
}

/** État vide : aucun étage conquis, aucune page encore lue. */
export function progressionHistoireVide() {
  return { version: 3, etagesVaincus: [], recit: null, recitConquete: conqueteRecitVide() };
}

/** Ne garde que des identifiants d'étages connus, sans doublon. */
export function normaliserProgressionHistoire(value) {
  const connus = new Set(tousLesEtages().map(({ etage }) => etage.id));
  const vus = new Set();
  const etagesVaincus = [];
  for (const etageId of (Array.isArray(value?.etagesVaincus) ? value.etagesVaincus : [])) {
    if (typeof etageId !== 'string' || !connus.has(etageId) || vus.has(etageId)) continue;
    vus.add(etageId);
    etagesVaincus.push(etageId);
  }
  const base = { etagesVaincus };
  return {
    version: 3,
    etagesVaincus,
    recit: normaliserRecitHistoire(value?.recit, etagesVaincus),
    recitConquete: normaliserRecitConquete(value?.recitConquete, base),
  };
}

/** L'étage est-il déblayé ? */
export function etageEstVaincu(progression, etageId) {
  return (progression?.etagesVaincus ?? []).includes(etageId);
}

/**
 * La tour est-elle ouverte ? L'ascension est séquentielle : seule la première
 * tour est libre, chaque suivante ne s'ouvre qu'en terminant la précédente.
 * Une tour déjà conquise reste accessible (on peut la rejouer). Les tours qui
 * déclarent une condition `deblocage.tour` — la Tour Oubliée, qui n'ouvre
 * qu'une fois les sept maîtres du Sablier renversé vaincus — gardent leur
 * verrou explicite.
 */
export function tourEstDebloquee(progression, tourId) {
  const tour = tourHistoireParId(tourId);
  if (!tour) return false;
  // Une tour déjà terminée ne se referme jamais : ses étages sont rejouables.
  if (tour.etages.length > 0 && tour.etages.every((etage) => etageEstVaincu(progression, etage.id))) return true;
  // Verrou explicite (la Tour Oubliée après le Sablier renversé).
  const requis = tour.deblocage?.tour;
  if (requis) {
    const tourRequis = tourHistoireParId(requis);
    if (!tourRequis) return false;
    return tourRequis.etages.every((etage) => etageEstVaincu(progression, etage.id));
  }
  // Ascension séquentielle : la première tour est ouverte d'emblée, chaque
  // suivante attend que la précédente soit entièrement déblayée.
  const precedente = tourPrecedente(tourId);
  if (!precedente) return true;
  return precedente.etages.every((etage) => etageEstVaincu(progression, etage.id));
}

/**
 * L'étage est-il jouable ? La tour doit être ouverte ; ensuite, le premier
 * étage de sa tour est toujours accessible, sinon l'étage précédent de la même
 * tour doit être déblayé.
 */
export function etageEstDebloque(progression, etageId) {
  const histoire = etageHistoireParId(etageId);
  if (!histoire) return false;
  if (!tourEstDebloquee(progression, histoire.tour.id)) return false;
  const precedent = etagePrecedent(etageId);
  if (!precedent) return true;
  return etageEstVaincu(progression, precedent.id);
}

/** Nouvelle progression avec l'étage marqué déblayé (sans muter l'ancienne).
 *  Sans changement, la progression d'origine est rendue telle quelle. */
export function marquerEtageVaincu(progression, etageId) {
  const normalisee = normaliserProgressionHistoire(progression);
  if (!etageHistoireParId(etageId)) return normalisee;
  if (etageEstVaincu(normalisee, etageId)) {
    return JSON.stringify(normalisee) === JSON.stringify(progression) ? progression : normalisee;
  }
  return { ...normalisee, etagesVaincus: [...normalisee.etagesVaincus, etageId] };
}

/** Enregistre uniquement le prochain fragment narratif déverrouillé. */
export function marquerSceneConqueteLue(progression, sceneId, choixFin = null) {
  return avancerRecitConquete(progression, (etat) => lireSceneConquete(etat, sceneId, choixFin));
}

/** Enregistre le choix fait au sommet d'une tour conquise. */
export function marquerChoixTour(progression, tourId, optionId) {
  return avancerRecitConquete(progression, (etat) => choisirDansTour(etat, tourId, optionId));
}

/** Le face-à-face de cet étage a été entendu : il ne se rejoue plus. */
export function marquerGardienEntendu(progression, etageId) {
  return avancerRecitConquete(progression, (etat) => entendreGardien(etat, etageId));
}

function avancerRecitConquete(progression, avancer) {
  const normalisee = normaliserProgressionHistoire(progression);
  const recitConquete = avancer(normalisee);
  if (JSON.stringify(recitConquete) === JSON.stringify(normalisee.recitConquete)) {
    return JSON.stringify(normalisee) === JSON.stringify(progression) ? progression : normalisee;
  }
  return { ...normalisee, recitConquete };
}

/** Résumé d'une tour pour l'écran Conquête : { total, vaincus, prochainId }. */
export function resumeTourHistoire(tourId, progression) {
  const tour = tourHistoireParId(tourId);
  if (!tour) return { total: 0, vaincus: 0, prochainId: null };
  const vaincus = tour.etages.filter((etage) => etageEstVaincu(progression, etage.id)).length;
  const prochain = tour.etages.find((etage) => !etageEstVaincu(progression, etage.id) && etageEstDebloque(progression, etage.id));
  return { total: tour.etages.length, vaincus, prochainId: prochain?.id ?? null };
}

/**
 * La tour est terminée : son dernier étage est déblayé. C'est ce que la
 * galerie de la Conquête regarde pour montrer la tour en ruine fumante — une
 * règle, pas une comparaison d'écran.
 */
export function tourEstTerminee(tourId, progression) {
  const resume = resumeTourHistoire(tourId, progression);
  return resume.total > 0 && resume.vaincus >= resume.total;
}

function browserStorage() {
  return stockageProgression();
}

/** Charge la v3, puis migre v2 et v1 sans perdre les victoires d'étage.
 *  Les scènes de l'ancienne campagne restent archivées ; aucune victoire
 *  ancienne n'invente un fragment de la nouvelle chronique. */
export function chargerProgressionHistoire() {
  const stockage = browserStorage();
  if (!stockage) return progressionHistoireVide();
  for (const cle of RPG_STORY_STORAGE_KEYS) {
    try {
      // Chaque joueur a sa clé (`:user:<id>`) : sur un même appareil — le PC
      // de la maison, la coque installée — deux comptes ne partagent rien.
      const value = JSON.parse(lireProgression(cle, stockage) ?? 'null');
      if (!value || typeof value !== 'object' || !Array.isArray(value.etagesVaincus)) continue;
      if (cle === RPG_STORY_STORAGE_KEY && value.version !== 3) continue;
      if (cle === RPG_STORY_PREVIOUS_STORAGE_KEY && value.version !== 2) continue;
      return normaliserProgressionHistoire(cle === RPG_STORY_LEGACY_STORAGE_KEY
        ? { etagesVaincus: value.etagesVaincus } : value);
    } catch {
      // JSON corrompu ou stockage refusé : essayer la copie précédente.
    }
  }
  return progressionHistoireVide();
}

function rangCurseurRecit(recit) {
  if (!recit?.curseur) return { vues: -1, sousEtape: 0, replique: 0, resume: 0, choix: 0 };
  const vues = Array.isArray(recit.scenesVues) ? recit.scenesVues.length : 0;
  const { curseur } = recit;
  const sousEtape = curseur.type === 'scene' ? 2 : curseur.type === 'duel' ? 1 : 0;
  const replique = curseur.type === 'scene' ? (curseur.replique ?? 0) : 0;
  const resume = curseur.type === 'scene' && curseur.resume ? 1 : 0;
  const choix = recit.choix && typeof recit.choix === 'object' ? Object.keys(recit.choix).length : 0;
  return { vues, sousEtape, replique, resume, choix };
}

function comparerRecitsHistoire(recitA, recitB) {
  const a = rangCurseurRecit(recitA);
  const b = rangCurseurRecit(recitB);
  if (a.vues !== b.vues) return a.vues - b.vues;
  if (a.sousEtape !== b.sousEtape) return a.sousEtape - b.sousEtape;
  if (a.replique !== b.replique) return a.replique - b.replique;
  if (a.resume !== b.resume) return a.resume - b.resume;
  return a.choix - b.choix;
}

/**
 * Fusion monotone de la progression Histoire locale et distante :
 * - union des `etagesVaincus` ;
 * - conservation du récit le plus avancé, avec union des `scenesVues` et des `choix`.
 */
export function fusionnerProgressionHistoire(local, distant) {
  const localNorm = normaliserProgressionHistoire(local);
  const distantNorm = normaliserProgressionHistoire(distant);
  const etagesVaincus = [...new Set([...distantNorm.etagesVaincus, ...localNorm.etagesVaincus])];

  let recit = null;
  if (localNorm.recit && !distantNorm.recit) {
    recit = normaliserRecitHistoire(localNorm.recit, etagesVaincus);
  } else if (!localNorm.recit && distantNorm.recit) {
    recit = normaliserRecitHistoire(distantNorm.recit, etagesVaincus);
  } else if (localNorm.recit && distantNorm.recit) {
    const localPlusAvance = comparerRecitsHistoire(localNorm.recit, distantNorm.recit) >= 0;
    const principal = localPlusAvance ? localNorm.recit : distantNorm.recit;
    const secondaire = localPlusAvance ? distantNorm.recit : localNorm.recit;
    recit = normaliserRecitHistoire({
      campagneId: principal.campagneId,
      curseur: principal.curseur,
      scenesVues: [...new Set([...(secondaire.scenesVues ?? []), ...(principal.scenesVues ?? [])])],
      choix: { ...(secondaire.choix ?? {}), ...(principal.choix ?? {}) },
    }, etagesVaincus);
  }

  const base = { etagesVaincus };
  const recitConquete = fusionnerRecitsConquete(localNorm.recitConquete, distantNorm.recitConquete, base);
  const progression = normaliserProgressionHistoire({ version: 3, etagesVaincus, recit, recitConquete });
  const modifie = JSON.stringify(progression) !== JSON.stringify(distantNorm);
  return { progression, modifie };
}

/** Enregistre la progression de l'appareil (silencieux si le stockage manque). */
export function sauverProgressionHistoire(progression) {
  const normalisee = normaliserProgressionHistoire(progression);
  const ecrit = ecrireProgression(RPG_STORY_STORAGE_KEY, JSON.stringify(normalisee));
  notifierProgressionHistoire(normalisee);
  return ecrit;
}

/** Efface la progression de l'appareil. */
export function reinitialiserProgressionHistoire() {
  const vide = progressionHistoireVide();
  const stockage = browserStorage();
  for (const cle of RPG_STORY_STORAGE_KEYS) {
    effacerProgression(cle, stockage ?? undefined);
  }
  notifierProgressionHistoire(vide);
  return vide;
}
