/**
 * Quizz en direct — client de l'arbitre (`supabase/quiz-live.sql`).
 * -----------------------------------------------------------------
 * Une seule porte d'entrée, `quiz_live_action`, qui renvoie toujours l'état
 * complet du salon. Le navigateur n'invente rien : ni score, ni bonne réponse,
 * ni changement de phase. Il ne fait qu'afficher le dernier état reçu et caler
 * ses chronos sur l'horloge du serveur (`serverOffset`).
 */
import { supabase } from '../../lib/supabase.js';

export const LIVE_SEATS = { min: 1, max: 20 };
export const LIVE_QUESTION_COUNTS = [5, 10, 15];
export const LIVE_REACTIONS = ['🔥', '😂', '😱', '👏', '💀', '❤️'];
export const LIVE_CODE_LENGTH = 5;

/** Durées affichées (ms) — les mêmes que dans le SQL, qui reste seul juge. */
export const LIVE_DURATIONS = { vote: 15000, theme: 8000, question: 15000, reveal: 7000 };

export function liveEnabled() {
  return Boolean(supabase);
}

/** Code de salon tel qu'on le tape : majuscules, sans I, L, O, 0 ni 1. */
export function cleanLiveCode(value) {
  return String(value || '').toUpperCase().replace(/[^A-HJKMNP-Z2-9]/g, '').slice(0, LIVE_CODE_LENGTH);
}

const KNOWN_ERRORS = ['auth', 'not_found', 'full', 'kicked', 'not_member', 'host_only', 'no_themes', 'invalid'];

/** Erreur du serveur → code court traduisible ; tout le reste est « network ». */
export function liveErrorCode(error) {
  const message = String(error?.message || '');
  return KNOWN_ERRORS.find((code) => message === `quiz_live_${code}`) || 'network';
}

/** Appelle l'arbitre. Rejette avec une `Error` dont `code` est un code court. */
export async function liveAction(action, args = {}) {
  if (!supabase) throw Object.assign(new Error('offline'), { code: 'offline' });
  const params = { p_action: action };
  for (const [key, value] of Object.entries(args)) params[`p_${key}`] = value;
  const { data, error } = await supabase.rpc('quiz_live_action', params);
  if (error) throw Object.assign(new Error(error.message), { code: liveErrorCode(error) });
  return data;
}

/**
 * Décalage horloge du serveur − horloge de l'appareil, estimé au milieu de
 * l'aller-retour. On garde la mesure la plus rapide : c'est la plus fiable.
 */
export function betterOffset(previous, serverNow, sentAt, receivedAt) {
  const roundTrip = receivedAt - sentAt;
  const server = Date.parse(serverNow);
  if (!Number.isFinite(server)) return previous;
  if (previous && previous.roundTrip <= roundTrip) return previous;
  return { roundTrip, offset: server - (sentAt + receivedAt) / 2 };
}

/** Rythme de lecture (ms) selon la phase, raccourci pour tomber pile à la fin. */
export function pollDelay(phase, msLeft) {
  const base = { lobby: 1500, vote: 900, theme: 1500, question: 1000, reveal: 1500, finished: 2500 }[phase] || 1500;
  if (!Number.isFinite(msLeft)) return base;
  return Math.max(120, Math.min(base, msLeft + 60));
}

/** Rang de chaque joueur AVANT les points de la question (pour l'animer). */
export function previousRanks(players) {
  const before = players
    .map((player, index) => ({ id: player.id, score: player.score - (player.gained || 0), index }))
    .sort((a, b) => b.score - a.score || a.index - b.index);
  return Object.fromEntries(before.map((entry, index) => [entry.id, index]));
}

/**
 * XP du direct : un dixième du score, +300 pour la victoire. Rien en solo —
 * et une seule fois par jour, la meilleure partie faisant foi (clé `live:jour`
 * de `quiz_live_played`) : rejouer en boucle ne rapporte rien.
 */
export function liveXp(state) {
  const players = state?.players || [];
  const mine = players.find((player) => player.id === state.me);
  if (!mine || players.length < 2 || mine.score <= 0) return 0;
  return Math.round(mine.score / 10) + (players[0].id === mine.id ? 300 : 0);
}
