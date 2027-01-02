import { useEffect, useRef, useState } from 'react';
import { creditsLisible } from './rpgCredits.js';

/** Un gain qui défile de zéro au montant, en ralentissant.
 *
 * Avec `attendre`, il part quand l'animation CSS posée sur lui commence : une
 * fiche encore cachée ne compte donc pas dans le vide. Sans animation (mouvement
 * réduit, navigateur sans feuille), le montant s'affiche tout de suite. */
export default function RpgCompteur({ montant, immediat = false, attendre = false, duree = 900 }) {
  const ref = useRef(null);
  const [parti, setParti] = useState(!attendre);
  const [valeur, setValeur] = useState(immediat ? montant : 0);
  useEffect(() => {
    if (!attendre || parti) return;
    const nom = window.getComputedStyle(ref.current).animationName;
    if (!nom || nom === 'none') { setValeur(montant); setParti(true); }
  }, [attendre, parti, montant]);
  useEffect(() => {
    if (!parti) return undefined;
    if (immediat || typeof requestAnimationFrame !== 'function') { setValeur(montant); return undefined; }
    const depart = performance.now();
    let trame = 0;
    const avancer = () => {
      const t = Math.min(1, (performance.now() - depart) / duree);
      setValeur(Math.round(montant * (1 - (1 - t) ** 3)));
      if (t < 1) trame = window.requestAnimationFrame(avancer);
    };
    trame = window.requestAnimationFrame(avancer);
    return () => window.cancelAnimationFrame(trame);
  }, [parti, montant, immediat, duree]);
  if (!attendre) return creditsLisible(valeur);
  return <span ref={ref} className="rpg-compteur" onAnimationStart={() => setParti(true)}>{creditsLisible(valeur)}</span>;
}
