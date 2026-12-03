import { useLayoutEffect, useRef } from 'react';
import { instantaneGainsOr, nouveauxGainsOr } from './rpgGainsOr.js';

/** Le même événement déclenche le saut et son tintement, une seule fois,
 * même lorsque l'or est immédiatement dépensé ou qu'une vue PvP est clonée. */
export function useSonGainOr(duel, session, actif, jouer, onGains) {
  const lu = useRef(null);
  useLayoutEffect(() => {
    if (!duel) { lu.current = null; return; }
    const instantane = instantaneGainsOr(duel);
    const avant = lu.current;
    lu.current = { session, actif, initialise: actif || (avant?.session === session && avant.initialise), ...instantane };
    if (!actif) return;
    const nouvelleSession = !avant?.initialise || avant.session !== session;
    let evenements = [];
    if (nouvelleSession) {
      // Seule la pièce initiale d'une nouvelle partie est montrée. Une reprise
      // ou reconnexion ne doit pas rejouer les gains de l'historique.
      if (instantane.tour === 1 && instantane.compteur <= 1) {
        const cote = duel.tour ?? 'joueur';
        evenements = [duel.animationsOr?.find(event => event.id === 1) ?? {
          id: 'initial', cote, montant: 1, cause: 'tour', origine: { type: 'coffre', cote },
        }];
      }
    } else if (avant.actif) evenements = nouveauxGainsOr(duel, avant);
    if (!evenements.length) return;
    // Limiter les couches sonores des destructions de masse ; toutes les
    // victimes gardent leur pièce, avec un tintement commun au même instant.
    // Quand l'or vient d'une créature tuée, on attend l'impact/mort (~550 ms)
    // pour que le tintement ne sonne pas avant la mort de la créature.
    const estDestruction = evenements.some((e) => e.cause !== 'tour');
    jouer?.('piece_or', estDestruction ? 0.55 : 0);
    onGains?.(evenements);
  });
}
