import { createContext, useContext } from 'react';

/**
 * Jouer sans compte — src/games/inviteSablier.js
 *
 * `RpgConnexionRequise` fournit ce contexte aux seuls visiteurs sans session,
 * sur la route solo. Il vaut `null` pour un joueur connecté et en duel en ligne.
 *
 *   - `premierDuel` : lancer directement le premier duel d'un nouveau venu ;
 *   - `entreeDirecte` : passer l'écran « Windows, Android ou navigateur » ;
 *   - `ouvrirConnexion(mode)` : montrer le formulaire (`signup` ou `signin`).
 */
export const InviteSablierContext = createContext(null);

export function useInviteSablier() {
  return useContext(InviteSablierContext);
}

/** Présente dès qu'un visiteur a joué sans compte sur cet appareil. */
export const INVITE_SABLIER_CLE = 'letsplay_sablier_invite_v1';

export function inviteDejaVenu() {
  try { return window.localStorage.getItem(INVITE_SABLIER_CLE) === '1'; } catch { return false; }
}

export function noterInvite() {
  try { window.localStorage.setItem(INVITE_SABLIER_CLE, '1'); } catch { /* navigation privée */ }
}

export function oublierInvite() {
  try { window.localStorage.removeItem(INVITE_SABLIER_CLE); } catch { /* navigation privée */ }
}
