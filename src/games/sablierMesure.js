/**
 * La mesure du parcours — src/games/sablierMesure.js
 *
 * Répond à une question : où les nouveaux joueurs s'arrêtent-ils ? Chaque étape
 * est comptée une seule fois par appareil, et chaque plantage une fois par page.
 *
 * Rien n'identifie le joueur : ni compte, ni pseudo, ni numéro d'appareil. C'est
 * l'appareil qui sait ce qu'il a déjà compté ; le serveur ne reçoit que des
 * lignes sans lien entre elles (`supabase/sablier-mesures.sql`).
 *
 * La mesure ne gêne jamais le jeu : sans Supabase, sans table, hors ligne ou
 * sans stockage, elle se tait. Elle respecte aussi « Ne pas me pister ».
 */
import { supabase } from '../lib/supabase.js';

export const MESURE_CLE = 'letsplay_sablier_mesure_v1';
export const MESURE_TABLE = 'sablier_mesures';

/** Les étapes, dans l'ordre du parcours. Le SQL porte la même liste. */
export const MESURE_EVENEMENTS = Object.freeze([
  'accueil_vu', 'jeu_invite',
  'premier_duel_debut', 'premier_duel_gagne', 'premier_duel_perdu',
  'tutoriel_debut', 'tutoriel_fin',
  'inscription_debut', 'compte_rejoint',
  'retour_j1', 'retour_j7', 'semaine_active',
  'plantage',
]);
const DETAIL_MAX = 300;
const PLANTAGES_MAX = 5;
const JOUR_MS = 24 * 60 * 60 * 1000;

const jourDe = (ms) => new Date(ms).toISOString().slice(0, 10);

/** La semaine ISO d'une date, par exemple `2026-W53`. */
export function semaineIso(ms) {
  const date = new Date(`${jourDe(ms)}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + 4 - (date.getUTCDay() || 7));
  const annee = date.getUTCFullYear();
  const semaine = Math.ceil(((date - Date.UTC(annee, 0, 1)) / JOUR_MS + 1) / 7);
  return `${annee}-W${String(semaine).padStart(2, '0')}`;
}

/** Retire d'un message d'erreur ce qui pourrait désigner quelqu'un. */
export function nettoyerDetail(texte) {
  return String(texte ?? '')
    .replace(/[\w.+-]+@[\w-]+\.[\w.-]+/g, '[adresse]')
    .replace(/(https?:\/\/[^\s?#)]+)[?#][^\s)]*/g, '$1')
    .replace(/\b[A-Za-z]:\\(?:[^\\:\n]+\\)+|\/(?:home|Users)\/[^/\n]+\//g, '')
    .replace(/\b[0-9a-f]{8}-[0-9a-f-]{27,}\b/gi, '[id]')
    .replace(/\b[\w-]{40,}(?:\.[\w-]+)*/g, '[jeton]')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, DETAIL_MAX);
}

/** Message et première ligne de code en cause : assez pour retrouver le bogue. */
export function detailPlantage(erreur, origine = 'page') {
  const message = erreur?.message ?? erreur;
  const ligne = String(erreur?.stack ?? '').split('\n').find((l) => /:\d+:\d+/.test(l)) ?? '';
  return nettoyerDetail(`${origine} · ${message ?? 'erreur inconnue'} ${ligne.trim()}`);
}

export function creerMesure({ envoyer, stockage, maintenant = Date.now, contexte = {}, refusee = () => false }) {
  const lire = () => {
    try {
      const valeur = JSON.parse(stockage()?.getItem(MESURE_CLE) ?? 'null');
      return { premiere: valeur?.premiere ?? null, semaine: valeur?.semaine ?? null, faits: Array.isArray(valeur?.faits) ? valeur.faits : [] };
    } catch { return null; }
  };
  const ecrire = (etat) => {
    try { const s = stockage(); if (!s) return false; s.setItem(MESURE_CLE, JSON.stringify(etat)); return true; } catch { return false; }
  };
  const partir = (evenement, detail = null) => {
    try { Promise.resolve(envoyer({ evenement, ...contexte, detail })).catch(() => {}); } catch { /* la mesure se tait */ }
  };
  /** Compte une étape une fois. Sans mémoire, on ne compte pas : on compterait à chaque page. */
  const uneFois = (evenement, detail) => {
    const etat = lire();
    if (!etat || etat.faits.includes(evenement)) return false;
    if (!ecrire({ ...etat, premiere: etat.premiere ?? jourDe(maintenant()), faits: [...etat.faits, evenement] })) return false;
    partir(evenement, detail);
    return true;
  };

  function mesurer(evenement) {
    if (refusee()) return false;
    if (evenement === 'retour') {
      const premiere = lire()?.premiere;
      if (!premiere) return false;
      const jours = Math.round((Date.parse(jourDe(maintenant())) - Date.parse(premiere)) / JOUR_MS);
      if (jours === 1) return uneFois('retour_j1');
      if (jours >= 7 && jours <= 13) return uneFois('retour_j7');
      return false;
    }
    if (evenement === 'duel_fini') {
      const etat = lire();
      const semaine = semaineIso(maintenant());
      if (!etat || etat.semaine === semaine) return false;
      if (!ecrire({ ...etat, premiere: etat.premiere ?? jourDe(maintenant()), semaine })) return false;
      partir('semaine_active', semaine);
      return true;
    }
    if (evenement === 'plantage' || !MESURE_EVENEMENTS.includes(evenement)) return false;
    return uneFois(evenement);
  }

  const vus = new Set();
  function mesurerPlantage(erreur, origine) {
    if (refusee()) return false;
    const detail = detailPlantage(erreur, origine);
    if (vus.has(detail) || vus.size >= PLANTAGES_MAX) return false;
    vus.add(detail);
    partir('plantage', detail);
    return true;
  }
  return { mesurer, mesurerPlantage };
}

function contexteDuJeu() {
  const fenetre = typeof window === 'undefined' ? null : window;
  // eslint-disable-next-line no-undef
  const version = typeof __BUILD_ID__ === 'string' ? __BUILD_ID__ : 'dev';
  let source = null;
  try {
    const brute = new URLSearchParams(fenetre?.location?.search ?? '').get('utm_source');
    source = brute ? brute.toLowerCase().replace(/[^a-z0-9_-]/g, '').slice(0, 40) || null : null;
  } catch { /* adresse illisible */ }
  return {
    plateforme: fenetre?.letsPlayDesktop ? 'windows' : fenetre?.LetsPlayAndroid ? 'android' : 'web',
    version: version.slice(0, 40),
    source,
  };
}

const mesure = creerMesure({
  envoyer: (ligne) => (import.meta.env?.PROD && supabase ? supabase.from(MESURE_TABLE).insert(ligne) : null),
  stockage: () => (typeof window === 'undefined' ? null : window.localStorage),
  contexte: contexteDuJeu(),
  refusee: () => typeof navigator !== 'undefined' && (navigator.doNotTrack === '1' || navigator.globalPrivacyControl === true),
});
export const { mesurer, mesurerPlantage } = mesure;

/** Écoute les erreurs non rattrapées tant que le Sablier est ouvert. */
export function ecouterPlantages(cible = typeof window === 'undefined' ? null : window, signaler = mesurerPlantage) {
  if (!cible) return undefined;
  // Sans objet d'erreur, c'est une image manquante ou un script d'extension.
  const surErreur = (e) => { if (e.error) signaler(e.error, 'page'); };
  const surRejet = (e) => { if (e.reason instanceof Error) signaler(e.reason, 'promesse'); };
  cible.addEventListener('error', surErreur);
  cible.addEventListener('unhandledrejection', surRejet);
  return () => {
    cible.removeEventListener('error', surErreur);
    cible.removeEventListener('unhandledrejection', surRejet);
  };
}
