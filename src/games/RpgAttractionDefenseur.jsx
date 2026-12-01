import { useLayoutEffect, useRef } from 'react';

/** Un déplacement visuel additif, indépendant des rotations et des effets CSS
 * de la carte. L'élément animé reste le bouton complet, jamais la case du jeu. */
export function RpgAttractionDefenseur({ attraction, pause = false }) {
  const repere = useRef(null);
  const animation = useRef(null);
  const pauseRef = useRef(pause);
  pauseRef.current = pause;
  const angle = attraction?.angle;
  const defenseurId = attraction?.defenseurId;

  useLayoutEffect(() => {
    const carte = repere.current?.parentElement;
    if (!carte || !defenseurId || typeof carte.animate !== 'function') return undefined;
    const radians = angle * Math.PI / 180;
    // Une oscillation visible de huit pixels, sans changer la case de jeu.
    const x = Math.round(Math.cos(radians) * 800) / 100;
    const y = Math.round(Math.sin(radians) * 800) / 100;
    const mouvement = carte.animate([
      { translate: '0px 0px', offset: 0 },
      { translate: `${x}px ${y}px`, offset: 0.5 },
      { translate: '0px 0px', offset: 1 },
    ], { duration: 2600, easing: 'ease-in-out', iterations: Infinity, composite: 'add' });
    animation.current = mouvement;
    const racine = carte.closest('.rpg-battle');
    const media = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    const synchroniser = () => {
      if (media?.matches || racine?.classList.contains('is-reduced')) {
        mouvement.pause();
        mouvement.currentTime = 0;
      } else if (pauseRef.current) mouvement.pause();
      else mouvement.play();
    };
    const observateur = racine && typeof MutationObserver !== 'undefined'
      ? new MutationObserver(synchroniser) : null;
    observateur?.observe(racine, { attributes: true, attributeFilter: ['class'] });
    media?.addEventListener?.('change', synchroniser);
    synchroniser();
    return () => {
      observateur?.disconnect();
      media?.removeEventListener?.('change', synchroniser);
      mouvement.cancel();
      if (animation.current === mouvement) animation.current = null;
    };
  }, [angle, defenseurId]);

  useLayoutEffect(() => {
    const mouvement = animation.current;
    const carte = repere.current?.parentElement;
    if (!mouvement || !carte) return;
    if (carte.closest('.is-reduced') || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      mouvement.pause();
      mouvement.currentTime = 0;
    } else if (pause) mouvement.pause();
    else mouvement.play();
  }, [pause, angle, defenseurId]);

  if (!attraction) return null;
  return <span ref={repere} data-attraction-defenseur={defenseurId} hidden aria-hidden="true" />;
}

export function descriptionAttractionDefenseur(attraction) {
  return attraction ? `Attirée vers ${attraction.nom} : ce Défenseur est prioritaire si cette créature attaque.` : undefined;
}
