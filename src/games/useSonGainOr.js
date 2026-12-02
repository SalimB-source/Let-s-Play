import { useEffect, useRef } from 'react';
import { rpgNumeroTour } from './rpgInvocation.js';

/** Un seul tintement pour le revenu de début de tour, jamais pour les autres
 * gains d'or. Le numéro global survit aux snapshots PvP et aux sauvegardes. */
export function useSonGainOr(duel, session, actif, jouer) {
  const lu = useRef({ session: null, tour: 0, initialise: false });
  useEffect(() => {
    if (!duel) return;
    const tour = rpgNumeroTour(duel);
    if (!actif) {
      // Un écran déjà ouvert ne doit pas rejouer des tours écoulés en arrière-plan.
      if (lu.current.initialise && lu.current.session === session) lu.current.tour = tour;
      return;
    }
    if (!lu.current.initialise || lu.current.session !== session) {
      // Le premier revenu est déjà crédité lors de la création du duel ; une
      // partie reprise plus tard ne rejoue pas les revenus de son historique.
      lu.current = { session, tour, initialise: true };
      if (tour === 1) jouer?.('piece_or', 0);
      return;
    }
    if (tour > lu.current.tour) jouer?.('piece_or', 0);
    lu.current.tour = tour;
  });
}
