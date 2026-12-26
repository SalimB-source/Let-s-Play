import { useEffect, useMemo, useRef } from 'react';
import { chargerDuelSauve, effacerDuelSauve, sauverDuel } from './rpgDuelSauve.js';
import { proprietaireProgression } from '../lib/progressionScope.js';

/** Écrire le duel coûte une sérialisation : au plus une fois par intervalle. */
const INTERVALLE_MS = 400;

/**
 * Garde le duel solo sur l'appareil et rend celui à reprendre après une
 * fermeture (`null` tant qu'un duel est en mémoire).
 * `suivi` : duel hors tutoriel et hors ligne ; `repos` : aucun choix ouvert à l'écran.
 */
export function useDuelSauve({ duel, suivi, repos, vainqueur, ecran, etageId, deckId, plateauId, plateauAdverseId }) {
  const courantRef = useRef(null);
  courantRef.current = suivi && repos && duel && !vainqueur
    ? { duel, etageId, deckId, plateauId, plateauAdverseId } : null;
  const minuterieRef = useRef(null);

  // Le moteur modifie le duel sur place : chaque rendu peut porter un nouvel état.
  useEffect(() => {
    if (!courantRef.current || minuterieRef.current) return;
    minuterieRef.current = setTimeout(() => {
      minuterieRef.current = null;
      if (courantRef.current) sauverDuel(courantRef.current);
    }, INTERVALLE_MS);
  });
  // Un duel fini ne se reprend pas : sa copie part avant l'écran de fin.
  useEffect(() => {
    if (suivi && duel && vainqueur) effacerDuelSauve();
  }, [suivi, duel, vainqueur]);
  // Dernière occasion avant que le téléphone ne ferme la page.
  useEffect(() => {
    const ecrire = () => { if (courantRef.current) sauverDuel(courantRef.current); };
    const surVisibilite = () => { if (document.visibilityState === 'hidden') ecrire(); };
    window.addEventListener('pagehide', ecrire);
    document.addEventListener('visibilitychange', surVisibilite);
    return () => {
      window.removeEventListener('pagehide', ecrire);
      document.removeEventListener('visibilitychange', surVisibilite);
      if (minuterieRef.current) clearTimeout(minuterieRef.current);
      minuterieRef.current = null;
      ecrire();
    };
  }, []);

  const proprietaire = proprietaireProgression();
  const enMemoire = Boolean(duel);
  return useMemo(
    () => (enMemoire || ecran === 'partie' ? null : chargerDuelSauve()),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [enMemoire, ecran, proprietaire],
  );
}
