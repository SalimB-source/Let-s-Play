import { useEffect, useRef } from 'react';

/** Compteur persistant, indépendant de la réserve : un gain immédiatement
 * dépensé produit lui aussi un son. Le témoin est local à chaque écran. */
export function useSonGainOr(duel, session, actif, jouer) {
  const lu = useRef({ session: null, gains: 0, initialise: false });
  useEffect(() => {
    if (!actif || !duel) return;
    const gains = Math.max(0, Number(duel.gainsOr) || 0);
    if (!lu.current.initialise || lu.current.session !== session) {
      // Une partie neuve commence avec une pièce déjà créditée. Une partie
      // reprise ne rejoue pas tout son historique sonore.
      lu.current = { session, gains: gains === 1 ? 0 : gains, initialise: true };
    }
    for (let i = 0; i < gains - lu.current.gains; i += 1) jouer?.('piece_or', i * 0.18);
    lu.current.gains = gains;
  });
}
