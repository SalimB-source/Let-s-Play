import { useEffect, useState } from 'react';
import './rpg-raccourcis-duel.css';

export const DELAI_CONFIRMATION_MS = 4000;

/** À droite du plateau, sous le menu : recommencer le duel, revenir à la tour.
 * Recommencer perd la partie en cours : un second appui le confirme, et la
 * demande s'efface seule. Revenir à la tour garde le duel, à reprendre. */
export default function RpgRaccourcisDuel({ onRecommencer, onRetourTour = null }) {
  const [confirmer, setConfirmer] = useState(false);
  useEffect(() => {
    if (!confirmer) return undefined;
    const timer = window.setTimeout(() => setConfirmer(false), DELAI_CONFIRMATION_MS);
    return () => window.clearTimeout(timer);
  }, [confirmer]);
  const recommencer = (event) => {
    if (!confirmer) { setConfirmer(true); return; }
    if (event.detail > 1) return; // Un double-clic n'est pas une confirmation.
    setConfirmer(false);
    onRecommencer();
  };
  return <div className="rpg-raccourcis-duel" role="group" aria-label="Raccourcis du duel">
    <button type="button" className={`rpg-raccourcis-duel__recommencer${confirmer ? ' is-confirm' : ''}`}
      onClick={recommencer} onBlur={() => setConfirmer(false)}
      title="Recommencer ce duel depuis le début">
      <span aria-hidden="true">↻</span><span aria-live="polite">{confirmer ? 'Confirmer ?' : 'Recommencer'}</span>
    </button>
    {onRetourTour && <button type="button" className="rpg-raccourcis-duel__tour" onClick={onRetourTour}
      title="Revenir aux étages de la tour : le duel reste à reprendre">
      <span aria-hidden="true">←</span><span>Revenir à la tour</span>
    </button>}
  </div>;
}
