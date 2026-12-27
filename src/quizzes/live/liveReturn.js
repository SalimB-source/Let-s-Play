/**
 * Retour au salon après connexion : un invité ouvre le lien d'une room, crée
 * son compte, et doit retomber dans la room — pas sur sa page de profil. Le
 * code est gardé pour l'onglet seulement, et oublié au bout d'une demi-heure.
 */
const KEY = 'letsplay_quiz_live_return';
const MAX_AGE = 30 * 60 * 1000;

export function rememberLiveRoom(code) {
  try { window.sessionStorage.setItem(KEY, JSON.stringify({ code: code || '', at: Date.now() })); } catch { /* stockage refusé */ }
}

/** Chemin à rouvrir, une seule fois ; `null` s'il n'y en a pas. */
export function takeLiveReturn() {
  try {
    const saved = JSON.parse(window.sessionStorage.getItem(KEY) || 'null');
    window.sessionStorage.removeItem(KEY);
    if (!saved || Date.now() - saved.at > MAX_AGE) return null;
    return saved.code ? `/quizz/direct/${encodeURIComponent(saved.code)}` : '/quizz/direct';
  } catch {
    return null;
  }
}
